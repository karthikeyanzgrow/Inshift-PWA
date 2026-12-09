import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const OTP_CODE = process.env.OTP_CODE || '123456';
const SESSION_COOKIE = 'inshift_session';

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

const nowIso = () => new Date().toISOString();
const id = (p) => `${p}${crypto.randomBytes(10).toString('hex')}`;
const hash = (v) => crypto.createHash('sha256').update(String(v)).digest('hex');

function passwordHash(pw, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(pw, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(pw, salt, 64);
  const buf = Buffer.from(key, 'hex');
  return buf.length === derived.length && crypto.timingSafeEqual(buf, derived);
}

function parseCookies(req) {
  return Object.fromEntries(
    String(req.headers.cookie || '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((p) => {
        const i = p.indexOf('=');
        return i < 0 ? [p, ''] : [p.slice(0, i), decodeURIComponent(p.slice(i + 1))];
      })
  );
}

function publicUser(row) {
  return {
    id: row.id,
    name: row.full_name,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    emirate: row.emirate || '',
    verified: !!(row.email_verified && row.mobile_verified),
    emailVerified: !!row.email_verified,
    mobileVerified: !!row.mobile_verified,
    lang: row.preferred_language || 'EN',
  };
}

async function getSessionUser(supabase, req) {
  const sid = parseCookies(req)[SESSION_COOKIE];
  if (!sid) return null;
  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sid)
    .gt('expires_at', nowIso())
    .maybeSingle();
  if (!session) return null;
  const { data: user } = await supabase.from('users').select('*').eq('id', session.user_id).maybeSingle();
  return user || null;
}

async function getUserData(supabase, userId) {
  const tables = ['policies', 'claims', 'documents', 'payments', 'notifications'];
  const out = {};
  for (const t of tables) {
    const { data } = await supabase
      .from(t)
      .select('data_json')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    out[t] = (data || []).map((r) => JSON.parse(r.data_json));
  }
  return out;
}

export default async function handler(req, res) {
  try {
    const supabase = getSupabase();
    const url = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
    const path = url.pathname;
    const b = req.body && typeof req.body === 'object' ? req.body : {};

    if (req.method === 'GET' && path === '/api/health') {
      return res.status(200).json({ ok: true, backend: 'supabase' });
    }

    if (req.method === 'GET' && path === '/api/auth/session') {
      const user = await getSessionUser(supabase, req);
      if (!user) return res.status(200).json({ authenticated: false });
      const data = await getUserData(supabase, user.id);
      return res.status(200).json({ authenticated: true, user: publicUser(user), data });
    }

    if (req.method === 'POST' && path === '/api/auth/logout') {
      const sid = parseCookies(req)[SESSION_COOKIE];
      if (sid) await supabase.from('sessions').delete().eq('id', sid);
      res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST' && path === '/api/auth/register') {
      const name = String(b.fullName || '').trim();
      const email = String(b.email || '').trim().toLowerCase();
      const mobile = String(b.mobile || '').replace(/[^\d+]/g, '');
      const password = String(b.password || '');
      if (name.length < 2) return res.status(400).json({ error: 'Enter your full name.' });
      if (b.acceptedTerms !== true) return res.status(400).json({ error: 'Please accept the Terms of Use and Privacy Notice.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
      if (!/^\+9715\d{8}$/.test(mobile)) return res.status(400).json({ error: 'Enter a valid UAE mobile number in +9715XXXXXXXX format.' });
      if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return res.status(400).json({ error: 'Use at least 10 characters with letters and numbers.' });
      }
      const { data: exists } = await supabase.from('users').select('id').or(`email.eq.${email},mobile.eq.${mobile}`).maybeSingle();
      if (exists) return res.status(409).json({ error: 'An account with this email or mobile number already exists. Sign in instead.' });

      const challengeId = id('otp_');
      await supabase.from('otp_challenges').insert({
        id: challengeId,
        purpose: 'register',
        payload_json: JSON.stringify({
          fullName: name,
          email,
          mobile,
          passwordHash: passwordHash(password),
          termsAcceptedAt: nowIso(),
          privacyNoticeVersion: 'draft-1.0',
        }),
        code_hash: hash(OTP_CODE),
        attempts: 0,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        created_at: nowIso(),
      });
      return res.status(200).json({ otpRequired: true, challengeId, message: 'Verification required.' });
    }

    if (req.method === 'POST' && path === '/api/auth/login') {
      const identifier = String(b.identifier || '').trim();
      const digits = identifier.replace(/\D/g, '');
      const normalizedMobile = digits.startsWith('971')
        ? `+${digits}`
        : digits.startsWith('05')
        ? `+971${digits.slice(1)}`
        : digits.startsWith('5') && digits.length === 9
        ? `+971${digits}`
        : identifier;
      const password = String(b.password || '');
      const { data: row } = await supabase
        .from('users')
        .select('*')
        .or(`email.ilike.${identifier},mobile.eq.${identifier},mobile.eq.${normalizedMobile}`)
        .maybeSingle();
      if (!row || !verifyPassword(password, row.password_hash)) {
        return res.status(401).json({ error: 'The email/mobile number or password is incorrect.' });
      }
      const challengeId = id('otp_');
      await supabase.from('otp_challenges').insert({
        id: challengeId,
        purpose: 'login',
        payload_json: JSON.stringify({ userId: row.id }),
        code_hash: hash(OTP_CODE),
        attempts: 0,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        created_at: nowIso(),
      });
      return res.status(200).json({ otpRequired: true, challengeId, message: 'Additional verification required.' });
    }

    if (req.method === 'POST' && path === '/api/auth/verify-otp') {
      const { data: challenge } = await supabase
        .from('otp_challenges')
        .select('*')
        .eq('id', String(b.challengeId || ''))
        .maybeSingle();
      if (!challenge || challenge.expires_at < nowIso()) {
        return res.status(400).json({ error: 'This verification code has expired. Please start again.' });
      }
      if (challenge.attempts >= 5) return res.status(429).json({ error: 'Too many attempts. Please start again.' });
      if (hash(String(b.code || '')) !== challenge.code_hash) {
        await supabase.from('otp_challenges').update({ attempts: challenge.attempts + 1 }).eq('id', challenge.id);
        return res.status(400).json({ error: 'The verification code is incorrect.' });
      }
      const payload = JSON.parse(challenge.payload_json);
      let user;
      if (challenge.purpose === 'register') {
        const created = nowIso();
        const userId = id('usr_');
        const { data: inserted } = await supabase
          .from('users')
          .insert({
            id: userId,
            full_name: payload.fullName,
            email: payload.email,
            mobile: payload.mobile,
            password_hash: payload.passwordHash,
            email_verified: 1,
            mobile_verified: 1,
            terms_accepted_at: payload.termsAcceptedAt,
            privacy_notice_version: payload.privacyNoticeVersion,
            created_at: created,
            updated_at: created,
          })
          .select('*')
          .single();
        user = inserted;
      } else {
        const { data: found } = await supabase.from('users').select('*').eq('id', payload.userId).single();
        user = found;
      }
      await supabase.from('otp_challenges').delete().eq('id', challenge.id);
      const sid = id('ses_');
      const exp = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
      await supabase.from('sessions').insert({ id: sid, user_id: user.id, expires_at: exp, created_at: nowIso() });
      res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(sid)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${7 * 24 * 3600}`);
      const data = await getUserData(supabase, user.id);
      return res.status(200).json({ authenticated: true, user: publicUser(user), data });
    }

    if (req.method === 'PUT' && path === '/api/state') {
      const user = await getSessionUser(supabase, req);
      if (!user) return res.status(401).json({ error: 'Not authenticated.' });
      const tables = ['policies', 'claims', 'documents', 'payments', 'notifications'];
      for (const t of tables) {
        if (Array.isArray(b[t])) {
          await supabase.from(t).delete().eq('user_id', user.id);
          if (b[t].length) {
            await supabase.from(t).insert(
              b[t].map((item) => ({
                id: String(item.id || id(`${t}_`)),
                user_id: user.id,
                data_json: JSON.stringify(item),
                updated_at: nowIso(),
              }))
            );
          }
        }
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
