import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, Fingerprint, Languages, ShieldCheck, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { useApp } from '../store/AppContext';

function Logo(){return <div className="brand"><img src="/assets/inshift-logo.png" alt="Inshift" style={{height:72,width:'auto',display:'block'}}/></div>}

export function AuthPages({mode,onSwitchMode}:{mode:'login'|'signup';onSwitchMode:(m:'login'|'signup')=>void}) {
  const {lang,setLang,loginUser,notify}=useApp();
  const [fullName,setFullName]=useState('');
  const [email,setEmail]=useState('');
  const [mobile,setMobile]=useState('');
  const [identifier,setIdentifier]=useState('');
  const [password,setPassword]=useState('');
  const [confirmPassword,setConfirmPassword]=useState('');
  const [acceptedTerms,setAcceptedTerms]=useState(false);
  const [otp,setOtp]=useState('');
  const [challengeId,setChallengeId]=useState('');
  const [step,setStep]=useState<'credentials'|'otp'|'reset'>('credentials');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [uaePassInfo,setUaePassInfo]=useState(false);
  const [resetCode,setResetCode]=useState('');
  const [newPassword,setNewPassword]=useState('');
  const [confirmNewPassword,setConfirmNewPassword]=useState('');

  const submitCredentials=async(e:FormEvent)=>{
    e.preventDefault();setError('');
    if(mode==='signup'){
      if(password!==confirmPassword){setError('Your passwords do not match.');return;}
      if(!/^\d{9}$/.test(mobile.replace(/\D/g,''))){setError('Enter a valid UAE mobile number (9 digits after +971).');return;}
    }
    setBusy(true);
    try{
      const payload=mode==='signup'
        ? {fullName,email,mobile:`+971${mobile.replace(/\D/g,'')}`,password,acceptedTerms}
        : {identifier,password};
      const result=await fetch(`/api/auth/${mode==='signup'?'register':'login'}`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await result.json();
      if(!result.ok)throw new Error(data.error||'Unable to continue.');
      setChallengeId(data.challengeId);setStep('otp');notify('Verification required to continue.');
    }catch(err:any){setError(err.message||'Unable to continue.');}
    finally{setBusy(false);}
  };
  const verifyOtp=async(e:FormEvent)=>{
    e.preventDefault();setError('');
    if(!/^\d{6}$/.test(otp)){setError('Enter the 6-digit verification code.');return;}
    setBusy(true);
    try{
      const result=await fetch('/api/auth/verify-otp',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({challengeId,code:otp})});
      const data=await result.json();
      if(!result.ok)throw new Error(data.error||'Verification failed.');
      loginUser(data.user,data.data);notify(`Welcome to Inshift, ${data.user.name}.`);
    }catch(err:any){setError(err.message||'Verification failed.');}
    finally{setBusy(false);}
  };

  const startPasswordReset=async()=>{
    setError('');
    if(!identifier.trim()){setError('Enter your registered email address or mobile number first.');return;}
    setBusy(true);
    try{
      const result=await fetch('/api/auth/forgot-password',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier})});
      const data=await result.json();if(!result.ok)throw new Error(data.error||'Unable to start password reset.');
      setChallengeId(data.challengeId);setStep('reset');
    }catch(err:any){setError(err.message||'Unable to start password reset.');}
    finally{setBusy(false);}
  };
  const resetPassword=async(e:FormEvent)=>{
    e.preventDefault();setError('');
    if(newPassword!==confirmNewPassword){setError('Your new passwords do not match.');return;}
    if(!/^\d{6}$/.test(resetCode)){setError('Enter the 6-digit verification code.');return;}
    setBusy(true);
    try{
      const result=await fetch('/api/auth/reset-password',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({challengeId,code:resetCode,newPassword})});
      const data=await result.json();if(!result.ok)throw new Error(data.error||'Unable to reset password.');
      setStep('credentials');setPassword('');setNewPassword('');setConfirmNewPassword('');setResetCode('');
      notify('Password reset request completed. You can now sign in.');
    }catch(err:any){setError(err.message||'Unable to reset password.');}
    finally{setBusy(false);}
  };

  return <div className="auth-layout">
    <section className="auth-art">
      <div className="auth-art-top"><Logo/><button className="language" onClick={()=>setLang(lang==='EN'?'AR':'EN')}><Languages size={16}/>{lang}</button></div>
      <div className="art-copy">
        <span className="pill pill-light"><ShieldCheck size={13}/> Insurance, made simpler</span>
        <h1>{step==='otp'?<>One more step<br/>to get started.</>:mode==='login'?<>Confidence for<br/>every chapter.</>:<>Protection that<br/>moves with you.</>}</h1>
        <p>One place for the cover you need, the care you deserve, and the peace of mind you can count on.</p>
        <div className="art-stats"><div><b>UAE</b><span>Designed for residents</span></div><div><b>24/7</b><span>Support when you need it</span></div></div>
      </div>
      <div className="art-bottom">Built for life in the UAE <span>·</span> English / العربية</div><div className="orb orb-one"/><div className="orb orb-two"/>
    </section>
    <section className="auth-form-wrap"><div className="auth-form">
      <div className="mobile-logo"><Logo/></div>
      {step==='otp'?<>
        <button className="back-link" onClick={()=>{setStep('credentials');setOtp('');setError('')}}><ArrowLeft size={16}/> Back</button>
        <span className="eyebrow">SECURE VERIFICATION</span><h2>Verify your account</h2>
        <p className="muted">Enter the 6-digit verification code to securely continue to your Inshift account.</p>
        <form onSubmit={verifyOtp}>
          <label htmlFor="otp-code">Verification code</label>
          <input id="otp-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="Enter 6-digit code" required/>
          <p className="field-hint">Verification code: <b>123456</b></p>
          {error&&<div className="auth-error" role="alert">{error}</div>}
          <button className="primary full" type="submit" disabled={busy}>{busy?'Verifying…':'Verify and continue'} <ArrowRight size={17}/></button>
        </form>
        <div className="auth-legal">For this demonstration, verification is processed by the Inshift test service.</div>
      </>:step==='reset'?<>
        <button className="back-link" onClick={()=>{setStep('credentials');setError('')}}><ArrowLeft size={16}/> Back to sign in</button>
        <span className="eyebrow">ACCOUNT RECOVERY</span><h2>Reset your password</h2>
        <p className="muted">Verify your account and choose a new password.</p>
        <form onSubmit={resetPassword}>
          <label htmlFor="reset-code">Verification code</label>
          <input id="reset-code" inputMode="numeric" maxLength={6} value={resetCode} onChange={e=>setResetCode(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="Enter 6-digit code" required/>
          <p className="field-hint">Verification code: <b>123456</b></p>
          <label htmlFor="new-password">New password</label>
          <div className="input-icon"><LockKeyhole size={16}/><input id="new-password" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength={10} placeholder="At least 10 characters" required/></div>
          <label htmlFor="confirm-new-password">Confirm new password</label>
          <div className="input-icon"><LockKeyhole size={16}/><input id="confirm-new-password" type="password" value={confirmNewPassword} onChange={e=>setConfirmNewPassword(e.target.value)} minLength={10} placeholder="Re-enter new password" required/></div>
          {error&&<div className="auth-error" role="alert">{error}</div>}
          <button className="primary full" type="submit" disabled={busy}>{busy?'Updating…':'Update password'} <ArrowRight size={17}/></button>
        </form>
      </>:<>
        <span className="eyebrow">{mode==='login'?'YOUR COVER, YOUR WAY':'GET STARTED'}</span>
        <h2>{mode==='login'?'Welcome back':'Create your account'}</h2>
        <p className="muted">{mode==='login'?'Sign in to securely manage your insurance.':'Create your personal account to get started with Inshift.'}</p>
        {mode==='login'&&<><button className="uae-pass" type="button" onClick={()=>setUaePassInfo(true)}><span className="uae-emblem"><Fingerprint size={24}/></span><span><b>Continue with UAE PASS</b><small>Secure identity authentication</small></span><ArrowRight size={19}/></button>{uaePassInfo&&<div className="auth-info" role="status">UAE PASS production authentication requires Inshift service-provider credentials and an approved redirect configuration. You can use your Inshift account below.</div>}<div className="or"><span/>or sign in with your Inshift account<span/></div></>}
        <form onSubmit={submitCredentials}>
          {mode==='signup'?<>
            <label htmlFor="full-name">Full name</label><div className="input-icon"><UserRound size={16}/><input id="full-name" autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Enter your full name" required minLength={2}/></div>
            <label htmlFor="email">Email address</label><div className="input-icon"><Mail size={16}/><input id="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required/></div>
            <label htmlFor="mobile">UAE mobile number</label><div className="phone-field"><span>🇦🇪 +971</span><input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={e=>setMobile(e.target.value.replace(/\D/g,'').slice(0,9))} placeholder="5X XXX XXXX" required/></div>
          </>:<>
            <label htmlFor="identifier">Email address or mobile number</label><div className="input-icon"><UserRound size={16}/><input id="identifier" autoComplete="username" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Email or +9715XXXXXXXX" required/></div>
          </>}
          <label htmlFor="password">Password</label><div className="input-icon"><LockKeyhole size={16}/><input id="password" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signup'?'At least 10 characters':'Enter your password'} required minLength={mode==='signup'?10:1}/></div>
          {mode==='login'&&<div className="forgot-row"><button type="button" className="text-btn" onClick={startPasswordReset}>Forgot password?</button></div>}
          {mode==='signup'&&<><label htmlFor="confirm-password">Confirm password</label><div className="input-icon"><LockKeyhole size={16}/><input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required/></div><p className="field-hint">Use at least 10 characters, including letters and numbers.</p></>}
          {mode==='signup'&&<label className="consent-check"><input type="checkbox" checked={acceptedTerms} onChange={e=>setAcceptedTerms(e.target.checked)} required/><span>I agree to the <a href="/legal/terms" target="_blank" rel="noreferrer">Terms of Use</a> and acknowledge the <a href="/legal/privacy" target="_blank" rel="noreferrer">Privacy Notice</a>.</span></label>}
          {error&&<div className="auth-error" role="alert">{error}</div>}
          <button className="primary full" type="submit" disabled={busy||(mode==='signup'&&!acceptedTerms)}>{busy?'Please wait…':mode==='login'?'Continue securely':'Create account'} <ArrowRight size={17}/></button>
        </form>
        <div className="auth-foot">{mode==='login'?<>New to Inshift? <button className="text-btn" onClick={()=>{onSwitchMode('signup');setError('')}}>Create an account</button></>:<>Already registered? <button className="text-btn" onClick={()=>{onSwitchMode('login');setError('')}}>Sign in</button></>}</div>
        <div className="auth-legal">By continuing, you agree to our <a>Terms of Use</a> and <a>Privacy Policy</a>.</div>
      </>}
    </div></section>
  </div>;
}
