import React, { useEffect, useRef, useState } from 'react'
import { useRailSaathiAccount } from '../context/AccountContext'

const LANGS = [['en','English'],['hi','हिन्दी'],['as','অসমীয়া'],['bn','বাংলা'],['brx','बड़ो'],['doi','डोगरी'],['gu','ગુજરાતી'],['kn','ಕನ್ನಡ'],['ks','कॉशुर'],['kok','कोंकणी'],['mai','मैथिली'],['ml','മലയാളം'],['mni','মৈতৈലোন্'],['mr','मराठी'],['ne','नेपाली'],['or','ଓଡ଼ିଆ'],['pa','ਪੰਜਾਬੀ'],['sa','संस्कृतम्'],['sat','संथाली'],['sd','سنڌي'],['ta','தமிழ்'],['te','తెలుగు'],['ur','اردو']]
const KEY = 'railsaathi_first_run_v3'
export function readWelcomeSettings(){ try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null} }
export function saveWelcomeSettings(value){ try{localStorage.setItem(KEY,JSON.stringify(value))}catch{} }
export default function WelcomeFlow({lang,setLang,onComplete}){
  const {account,promptSignIn,accountError}=useRailSaathiAccount()
  const [step,setStep]=useState('login'); const [email,setEmail]=useState(''); const [voice,setVoice]=useState(true); const [localIdentity,setLocalIdentity]=useState(null); const googleButtonRef=useRef(null); const [googleButtonReady,setGoogleButtonReady]=useState(false)
  useEffect(()=>{if(account&&step==='login')setStep('preferences')},[account,step])
  useEffect(()=>{let tries=0;const timer=setInterval(()=>{tries++;const api=window.google?.accounts?.id;if(api&&googleButtonRef.current&&!googleButtonReady){try{api.renderButton(googleButtonRef.current,{theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:Math.min(440,googleButtonRef.current.clientWidth||440)});setGoogleButtonReady(true)}catch{}}if(googleButtonReady||tries>60)clearInterval(timer)},250);return()=>clearInterval(timer)},[googleButtonReady])
  const guest=()=>{const id=`Guest-${Math.random().toString(36).slice(2,8).toUpperCase()}`;setLocalIdentity({type:'guest',id});setStep('preferences')}
  const emailContinue=(e)=>{e.preventDefault();const clean=email.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(clean))return;setLocalIdentity({type:'email-local',email:clean});setStep('preferences')}
  const finish=()=>{const data={complete:true,language:lang,readAloud:voice,identity:account?{type:'google',email:account.email,name:account.name}:localIdentity};saveWelcomeSettings(data);onComplete(data)}
  const say=(text)=>{if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=({en:'en-IN',hi:'hi-IN',bn:'bn-IN',ta:'ta-IN',te:'te-IN',mr:'mr-IN',gu:'gu-IN',pa:'pa-IN',ur:'ur-IN'})[lang]||'en-IN';window.speechSynthesis.speak(u)}
  return <div className="rs-welcome" role="dialog" aria-modal="true" aria-labelledby="rs-welcome-title"><div className="rs-welcome-card">
    <div className="rs-welcome-brand"><span className="rs-welcome-mark">R</span><div><div className="rs-welcome-kicker">INDIA, CONNECTED BY RAIL</div><h1 id="rs-welcome-title">Welcome to RailSaathi</h1></div></div>
    {step==='login'?<><p className="rs-welcome-sub">Choose how you want to start. You can use RailSaathi as a guest without creating an account.</p>
      {account&&<button className="rs-welcome-option" onClick={()=>setStep('preferences')}><strong>Continue as {account.name||account.email}</strong><small>Google account already connected</small></button>}
      <div className="rs-google-box"><div ref={googleButtonRef} className="rs-google-render" aria-label="Google sign-in button"/><button className="rs-welcome-option rs-google-fallback" onClick={()=>promptSignIn()}><strong>Continue with Google</strong><small>Use Google sign-in if the button above is unavailable</small></button></div>
      <form className="rs-email-form" onSubmit={emailContinue}><label htmlFor="rs-email">Continue with email</label><div className="rs-email-row"><input id="rs-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button type="submit">Continue</button></div><small>Email-only mode saves a local profile on this device; it is not verified account authentication.</small></form>
      <button className="rs-welcome-guest" onClick={guest}>Continue as guest · create a Guest ID</button>
      {accountError&&<p className="rs-welcome-error" role="alert">{accountError}</p>}
    </>:<><p className="rs-welcome-sub">Set up how RailSaathi should communicate with you.</p>{localIdentity?.type==='guest'&&<p className="rs-welcome-guest-id" role="status">Your Guest ID: <strong>{localIdentity.id}</strong> · saved on this device</p>}{localIdentity?.type==='email-local'&&<p className="rs-welcome-guest-id" role="status">Local email profile: <strong>{localIdentity.email}</strong> · not verified</p>}<label className="rs-welcome-label" htmlFor="rs-lang">Choose your language</label><select id="rs-lang" className="rs-welcome-select" value={lang} onChange={e=>setLang(e.target.value)}>{LANGS.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>
      <label className="rs-welcome-voice"><input type="checkbox" checked={voice} onChange={e=>setVoice(e.target.checked)}/><span><strong>Read interface and answers aloud</strong><small>Useful for blind and low-vision passengers. Browser voice support varies by device.</small></span></label>
      <div className="rs-welcome-actions"><button className="rs-welcome-test" onClick={()=>say('Welcome to RailSaathi. Your language and voice settings are ready.')}>Test voice</button><button className="rs-welcome-start" onClick={finish}>Open RailSaathi</button></div>
      <button className="rs-welcome-back" onClick={()=>setStep('login')}>Back to sign-in choices</button>
    </>}
    <p className="rs-welcome-foot">For emergencies in India, call 112. RailSaathi does not replace railway staff or emergency services.</p>
  </div></div>
}
