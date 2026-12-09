import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(path.join(__dirname, 'inshift.db'));
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  mobile TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email_verified INTEGER NOT NULL DEFAULT 0,
  mobile_verified INTEGER NOT NULL DEFAULT 0,
  emirate TEXT,
  terms_accepted_at TEXT,
  privacy_notice_version TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'EN',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
CREATE TABLE IF NOT EXISTS otp_challenges (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);
`);

const PORT = Number(process.env.API_PORT || 3001);
const OTP_CODE = process.env.DEMO_OTP_CODE || '123456';
const SESSION_DAYS = 14;
const nowIso = () => new Date().toISOString();
const id = (prefix='') => prefix + randomBytes(16).toString('hex');
const hash = (s) => createHash('sha256').update(String(s)).digest('hex');
const passwordHash = (password) => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
};
const verifyPassword = (password, stored) => {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(key, 'hex');
  return expected.length === derived.length && timingSafeEqual(expected, derived);
};
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 12 * 1024 * 1024) { reject(new Error('Request is too large.')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { reject(new Error('Invalid JSON request.')); }
    });
    req.on('error', reject);
  });
}
function send(res, status, body, extra={}) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra });
  res.end(JSON.stringify(body));
}
function cookies(req) {
  return Object.fromEntries(String(req.headers.cookie || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const i=x.indexOf('='); return [x.slice(0,i), decodeURIComponent(x.slice(i+1))];
  }));
}
function cookieHeader(token, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `inshift_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
function currentUser(req) {
  const token = cookies(req).inshift_session;
  if (!token) return null;
  const row = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?`).get(hash(token), nowIso());
  return row || null;
}
function createSession(userId, res) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS*86400000).toISOString();
  db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)').run(hash(token), userId, expires, nowIso());
  res.setHeader('Set-Cookie', cookieHeader(token, SESSION_DAYS*86400));
}
function publicUser(row) {
  return { id:row.id, name:row.full_name, fullName:row.full_name, email:row.email, mobile:row.mobile, emirate:row.emirate || '', verified:!!(row.email_verified && row.mobile_verified), emailVerified:!!row.email_verified, mobileVerified:!!row.mobile_verified, lang:row.preferred_language || 'EN' };
}
function makeOtpChallenge(purpose, payload) {
  const challengeId=id('otp_');
  db.prepare('INSERT INTO otp_challenges(id,purpose,payload_json,code_hash,expires_at,created_at) VALUES(?,?,?,?,?,?)')
    .run(challengeId,purpose,JSON.stringify(payload),hash(OTP_CODE),new Date(Date.now()+10*60*1000).toISOString(),nowIso());
  return challengeId;
}
function audit(userId, type, detail='') {
  db.prepare('INSERT INTO audit_events(id,user_id,event_type,detail,created_at) VALUES(?,?,?,?,?)').run(id('evt_'),userId,type,detail,nowIso());
}
const recordTables = {
  policies:'policies',
  claims:'claims',
  documents:'documents',
  payments:'payments',
  notifications:'notifications',
  quotes:'quotes',
  supportTickets:'support_tickets',
  renewals:'renewals'
};
for (const table of Object.values(recordTables)) {
  db.exec(`CREATE TABLE IF NOT EXISTS ${table} (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY(user_id,id)
  )`);
  db.exec(`CREATE INDEX IF NOT EXISTS ${table}_owner_idx ON ${table}(user_id,created_at)`);
}
function getCustomerData(userId) {
  const data = {};
  for (const [section,table] of Object.entries(recordTables)) {
    data[section] = [];
    const rows=db.prepare(`SELECT payload_json FROM ${table} WHERE user_id=? ORDER BY created_at DESC`).all(userId);
    for (const row of rows) { try { data[section].push(JSON.parse(row.payload_json)); } catch {} }
  }
  return data;
}
function saveCustomerData(userId, body) {
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const [section,table] of Object.entries(recordTables)) {
      if (!Array.isArray(body[section])) continue;
      db.prepare(`DELETE FROM ${table} WHERE user_id=?`).run(userId);
      const insert=db.prepare(`INSERT INTO ${table}(id,user_id,payload_json,created_at,updated_at) VALUES(?,?,?,?,?)`);
      for (const item of body[section]) {
        if (!item || typeof item !== 'object') continue;
        const recordId=String(item.id || id('rec_'));
        insert.run(recordId,userId,JSON.stringify(item),nowIso(),nowIso());
      }
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
const server=http.createServer(async (req,res) => {
  const url=new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (req.method==='GET' && url.pathname==='/api/health') return send(res,200,{ok:true,service:'Inshift API',database:'SQLite'});
  if (req.method==='POST' && url.pathname==='/api/auth/register') {
    try {
      const b=await readBody(req);
      const name=String(b.fullName||'').trim();
      const email=String(b.email||'').trim().toLowerCase();
      const mobile=String(b.mobile||'').replace(/[^\d+]/g,'');
      const password=String(b.password||'');
      if (name.length<2) return send(res,400,{error:'Enter your full name.'});
      if (b.acceptedTerms !== true) return send(res,400,{error:'Please accept the Terms of Use and Privacy Notice to create your account.'});
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res,400,{error:'Enter a valid email address.'});
      if (!/^\+9715\d{8}$/.test(mobile)) return send(res,400,{error:'Enter a valid UAE mobile number in +9715XXXXXXXX format.'});
      if (password.length<10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return send(res,400,{error:'Use at least 10 characters with letters and numbers.'});
      const exists=db.prepare('SELECT id FROM users WHERE email=? OR mobile=?').get(email,mobile);
      if (exists) return send(res,409,{error:'An account with this email or mobile number already exists. Sign in instead.'});
      const challengeId=makeOtpChallenge('register',{fullName:name,email,mobile,passwordHash:passwordHash(password),termsAcceptedAt:nowIso(),privacyNoticeVersion:'draft-1.0'});
      return send(res,200,{otpRequired:true,challengeId,message:'Verification required.'});
    } catch(e) { return send(res,400,{error:e.message || 'Unable to start registration.'}); }
  }
  if (req.method==='POST' && url.pathname==='/api/auth/login') {
    try {
      const b=await readBody(req);
      const identifier=String(b.identifier||'').trim();
      const digits=identifier.replace(/\D/g,'');
      const normalizedMobile=digits.startsWith('971') ? `+${digits}` : digits.startsWith('05') ? `+971${digits.slice(1)}` : digits.startsWith('5') && digits.length===9 ? `+971${digits}` : identifier;
      const password=String(b.password||'');
      const row=db.prepare('SELECT * FROM users WHERE email=? COLLATE NOCASE OR mobile=? OR mobile=?').get(identifier,identifier,normalizedMobile);
      if (!row || !verifyPassword(password,row.password_hash)) return send(res,401,{error:'The email/mobile number or password is incorrect.'});
      const challengeId=makeOtpChallenge('login',{userId:row.id});
      return send(res,200,{otpRequired:true,challengeId,message:'Additional verification required.'});
    } catch(e) { return send(res,400,{error:e.message || 'Unable to sign in.'}); }
  }
  if (req.method==='POST' && url.pathname==='/api/auth/forgot-password') {
    try {
      const b=await readBody(req);
      const identifier=String(b.identifier||'').trim();
      const row=db.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE OR mobile=?').get(identifier,identifier);
      const challengeId=makeOtpChallenge('password-reset',{userId:row?.id || null});
      return send(res,200,{otpRequired:true,challengeId,message:'If the account exists, password reset verification is ready.'});
    } catch(e) { return send(res,400,{error:e.message || 'Unable to start password reset.'}); }
  }
  if (req.method==='POST' && url.pathname==='/api/auth/reset-password') {
    try {
      const b=await readBody(req);
      const challenge=db.prepare('SELECT * FROM otp_challenges WHERE id=?').get(String(b.challengeId||''));
      if (!challenge || challenge.purpose!=='password-reset' || challenge.expires_at<nowIso()) return send(res,400,{error:'This reset request has expired. Please start again.'});
      if (challenge.attempts>=5) return send(res,429,{error:'Too many attempts. Please start again.'});
      if (hash(String(b.code||''))!==challenge.code_hash) {
        db.prepare('UPDATE otp_challenges SET attempts=attempts+1 WHERE id=?').run(challenge.id);
        return send(res,400,{error:'The verification code is incorrect.'});
      }
      const password=String(b.newPassword||'');
      if (password.length<10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return send(res,400,{error:'Use at least 10 characters with letters and numbers.'});
      const payload=JSON.parse(challenge.payload_json);
      if (payload.userId) db.prepare('UPDATE users SET password_hash=?,updated_at=? WHERE id=?').run(passwordHash(password),nowIso(),payload.userId);
      db.prepare('DELETE FROM otp_challenges WHERE id=?').run(challenge.id);
      return send(res,200,{ok:true,message:'If the account exists, its password has been updated. You can now sign in.'});
    } catch(e) { return send(res,400,{error:e.message || 'Unable to reset password.'}); }
  }
  if (req.method==='POST' && url.pathname==='/api/auth/verify-otp') {
    try {
      const b=await readBody(req);
      const challenge=db.prepare('SELECT * FROM otp_challenges WHERE id=?').get(String(b.challengeId||''));
      if (!challenge || challenge.expires_at<nowIso()) return send(res,400,{error:'This verification code has expired. Please start again.'});
      if (challenge.attempts>=5) return send(res,429,{error:'Too many attempts. Please start again.'});
      if (hash(String(b.code||''))!==challenge.code_hash) {
        db.prepare('UPDATE otp_challenges SET attempts=attempts+1 WHERE id=?').run(challenge.id);
        return send(res,400,{error:'The verification code is incorrect.'});
      }
      const payload=JSON.parse(challenge.payload_json);
      let user;
      if (challenge.purpose==='register') {
        const created=nowIso();
        const userId=id('usr_');
        db.prepare(`INSERT INTO users(id,full_name,email,mobile,password_hash,email_verified,mobile_verified,terms_accepted_at,privacy_notice_version,created_at,updated_at)
          VALUES(?,?,?,?,?,1,1,?,?,?,?)`).run(userId,payload.fullName,payload.email,payload.mobile,payload.passwordHash,payload.termsAcceptedAt,payload.privacyNoticeVersion,created,created);
        user=db.prepare('SELECT * FROM users WHERE id=?').get(userId);
        audit(userId,'account.registered');
      } else {
        user=db.prepare('SELECT * FROM users WHERE id=?').get(payload.userId);
        if (!user) return send(res,404,{error:'Account not found.'});
        audit(user.id,'account.login');
      }
      db.prepare('DELETE FROM otp_challenges WHERE id=?').run(challenge.id);
      createSession(user.id,res);
      return send(res,200,{ok:true,user:publicUser(user),data:getCustomerData(user.id)});
    } catch(e) { return send(res,400,{error:e.message || 'Verification failed.'}); }
  }
  if (req.method==='GET' && url.pathname==='/api/auth/me') {
    const user=currentUser(req);
    if (!user) return send(res,200,{authenticated:false});
    return send(res,200,{authenticated:true,user:publicUser(user),data:getCustomerData(user.id)});
  }
  if (req.method==='POST' && url.pathname==='/api/auth/logout') {
    const token=cookies(req).inshift_session;
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(token));
    return send(res,200,{ok:true},{'Set-Cookie':cookieHeader('',0)});
  }
  if (url.pathname==='/api/data' && (req.method==='GET'||req.method==='PUT')) {
    const user=currentUser(req);
    if (!user) return send(res,401,{error:'Please sign in to continue.'});
    if (req.method==='GET') return send(res,200,{data:getCustomerData(user.id)});
    try {
      const b=await readBody(req);
      saveCustomerData(user.id,b);
      return send(res,200,{ok:true});
    } catch(e) { return send(res,400,{error:e.message || 'Unable to save account data.'}); }
  }
  if (req.method==='PATCH' && url.pathname==='/api/profile') {
    const user=currentUser(req);
    if (!user) return send(res,401,{error:'Please sign in to continue.'});
    try {
      const b=await readBody(req);
      const fullName=String(b.fullName||'').trim();
      const emirate=String(b.emirate||'').trim();
      if (fullName.length<2) return send(res,400,{error:'Enter a valid full name.'});
      db.prepare('UPDATE users SET full_name=?,emirate=?,updated_at=? WHERE id=?').run(fullName,emirate,nowIso(),user.id);
      return send(res,200,{user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(user.id))});
    } catch(e) { return send(res,400,{error:e.message}); }
  }
  if (req.method === 'GET') {
    const distRoot = path.resolve(__dirname, '..', 'dist');
    const requested = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const candidate = path.resolve(distRoot, `.${requested}`);
    if (candidate.startsWith(distRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json','.ico':'image/x-icon'};
      res.writeHead(200, {'Content-Type':types[ext] || 'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':ext==='.html'?'no-cache':'public, max-age=31536000, immutable'});
      fs.createReadStream(candidate).pipe(res);
      return;
    }
    const indexFile=path.join(distRoot,'index.html');
    if (fs.existsSync(indexFile)) {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
      fs.createReadStream(indexFile).pipe(res);
      return;
    }
  }
  return send(res,404,{error:'Not found.'});
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Inshift API listening on http://localhost:${PORT}`));
