import React, { useState, useEffect } from 'react'
import ServiceImage from './ServiceImage'

const LANGUAGES = [
  ['en','English','en-IN'],['hi','हिन्दी','hi-IN'],['as','অসমীয়া','as-IN'],['bn','বাংলা','bn-IN'],['brx','बड़ो','brx-IN'],['doi','डोगरी','doi-IN'],['gu','ગુજરાતી','gu-IN'],['kn','ಕನ್ನಡ','kn-IN'],['ks','कॉशुर','ks-IN'],['kok','कोंकणी','kok-IN'],['mai','मैथिली','mai-IN'],['ml','മലയാളം','ml-IN'],['mni','মৈতৈলোন্','mni-IN'],['mr','मराठी','mr-IN'],['ne','नेपाली','ne-IN'],['or','ଓଡ଼ିଆ','or-IN'],['pa','ਪੰਜਾਬੀ','pa-IN'],['sa','संस्कृतम्','sa-IN'],['sat','संथाली','sat-IN'],['sd','سنڌي','sd-IN'],['ta','தமிழ்','ta-IN'],['te','తెలుగు','te-IN'],['ur','اردو','ur-IN'],
]
const GOV = [
  ['Indian Railways','https://indianrailways.gov.in/'],['Railway enquiry / NTES','https://enquiry.indianrail.gov.in/'],['IRCTC e-ticketing','https://www.irctc.co.in/'],['IRCTC eCatering / Food on Track','https://ecatering.irctc.co.in/'],['RailMadad complaints','https://railmadad.indianrailways.gov.in/'],['Railway Protection Force','https://rpf.indianrailways.gov.in/'],['Freight Operations Information System (FOIS)','https://fois.indianrail.gov.in/'],['Railway freight services','https://www.fois.indianrail.gov.in/foisweb/'],
]
const linkStyle = 'block rounded-xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-3 text-sm font-semibold hover:border-amber-500/50'
const ServiceVisual = ({ image, alt, text }) => <div className="rs-passenger-service-image"><ServiceImage name={image} alt={alt} compact/><p>{text}</p></div>
const readStoredFlag = key => { try { return localStorage.getItem(key) === '1' } catch { return false } }
const SPEECH_LOCALES = {en:'en-IN',hi:'hi-IN',as:'as-IN',bn:'bn-IN',brx:'brx-IN',doi:'doi-IN',gu:'gu-IN',kn:'kn-IN',ks:'ks-IN',kok:'kok-IN',mai:'mai-IN',ml:'ml-IN',mni:'mni-IN',mr:'mr-IN',ne:'ne-IN',or:'or-IN',pa:'pa-IN',sa:'sa-IN',sat:'sat-IN',sd:'sd-IN',ta:'ta-IN',te:'te-IN',ur:'ur-IN'}
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/i, '')
const API = API_ORIGIN ? `${API_ORIGIN}/api` : '/api'

export default function PassengerTools({ lang = 'en', onLanguageChange = () => {}, onFoodChoice = () => {} }) {
  const [category, setCategory] = useState('Medical emergency')
  const [description, setDescription] = useState('')
  const [train, setTrain] = useState('')
  const [station, setStation] = useState('')
  const [contact, setContact] = useState('')
  const [consent, setConsent] = useState(false)
  const [reportResult, setReportResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackConsent, setFeedbackConsent] = useState(false)
  const [feedbackResult, setFeedbackResult] = useState('')
  const [feedbackBusy, setFeedbackBusy] = useState(false)
  const [largeText, setLargeText] = useState(() => readStoredFlag('railsaathi_large_text'))
  const [contrast, setContrast] = useState(() => readStoredFlag('railsaathi_high_contrast'))
  const [industryInfo, setIndustryInfo] = useState(null)
  useEffect(() => { const controller = new AbortController(); fetch(`${API}/passenger/industry/availability`, { signal: controller.signal }).then(r => r.ok ? r.json() : null).then(setIndustryInfo).catch(err => { if (err.name !== 'AbortError') setIndustryInfo(null) }); return () => controller.abort() }, [])

  const submitReport = async (e) => {
    e.preventDefault(); setReportResult('')
    if (!consent) { setReportResult('Please tick the consent box to save this report. For urgent help, call 112 or 139 now.'); return }
    if (description.trim().length < 5) { setReportResult('Please describe the issue in at least 5 characters.'); return }
    setBusy(true)
    try {
      const res = await fetch(`${API}/passenger/reports`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({category,description,train_number:train || null,station:station || null,contact:contact || null,consent_to_store:consent}) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.detail || `Could not save report (HTTP ${res.status})`)
      setReportResult(`${data.message} Reference: ${data.report_id}`); setDescription('')
    } catch (err) { setReportResult(err.message || 'Report service unavailable. Use RailMadad / emergency helpline below.') }
    finally { setBusy(false) }
  }
  const submitFeedback = async (e) => {
    e.preventDefault(); setFeedbackResult(''); if (feedbackBusy) return
    if (!feedbackConsent) { setFeedbackResult('Please opt in before sending product feedback.'); return }
    if (feedback.trim().length < 2) { setFeedbackResult('Please enter a short suggestion.'); return }
    setFeedbackBusy(true)
    try {
      const res = await fetch(`${API}/passenger/learning-feedback`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({feedback,consent:feedbackConsent})})
      const data = await res.json().catch(() => ({})); if(!res.ok) throw new Error(data.detail || `Unable to send feedback (HTTP ${res.status})`)
      setFeedbackResult(data.message); setFeedback('')
    } catch(err) { setFeedbackResult(err.message || 'Feedback service unavailable.') } finally { setFeedbackBusy(false) }
  }
  useEffect(() => { document.documentElement.classList.toggle('rs-large-text', largeText); try { localStorage.setItem('railsaathi_large_text', largeText ? '1' : '0') } catch {} }, [largeText])
  useEffect(() => { document.documentElement.classList.toggle('rs-high-contrast', contrast); try { localStorage.setItem('railsaathi_high_contrast', contrast ? '1' : '0') } catch {} }, [contrast])
  const toggleText = (next) => setLargeText(next)
  const toggleContrast = (next) => setContrast(next)

  return <div className="max-w-6xl mx-auto px-4 py-6 space-y-6" aria-label="Passenger tools">
    <header><p className="text-xs font-mono uppercase tracking-widest text-amber-500">Passenger support · Add-on tools</p><h1 className="text-3xl font-black text-[var(--c-text-main)] mt-1">Accessibility, help & official services</h1><p className="text-sm text-[var(--c-text-muted)] mt-2">These additions sit alongside the existing RailSaathi journey features.</p></header>

    <section className="rounded-2xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-5 space-y-4">
      <ServiceVisual image="accessibility" alt="Accessible passenger using mobility support" text="Language, voice, text size and contrast settings help make RailSaathi easier to use. Actual speech voices depend on the browser and operating system."/>
      <h2 className="text-xl font-bold">Indian language voice support</h2><p className="text-sm text-[var(--c-text-muted)]">Choose one of the 22 scheduled languages plus English. Voice availability depends on your browser/device; the AI reply language can be selected for supported requests.</p>
      <label className="block text-sm font-semibold">Language<select value={lang} onChange={e=>onLanguageChange(e.target.value)} className="input mt-2 w-full">{LANGUAGES.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
      <div className="flex flex-wrap gap-3"><button type="button" className="rounded-lg border border-[var(--c-slate-border)] px-3 py-2 text-sm font-semibold" onClick={()=>{ if(!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance("For immediate danger, call 112 or Railway helpline 139. Alert railway staff or Railway Protection Force. Use RailMadad for official complaints. Reports saved in RailSaathi are not sent to authorities."); u.lang=SPEECH_LOCALES[lang] || "en-IN"; window.speechSynthesis.speak(u) }}>Read emergency instructions aloud</button><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={largeText} onChange={e=>toggleText(e.target.checked)}/> Larger text</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={contrast} onChange={e=>toggleContrast(e.target.checked)}/> High contrast</label><span className="text-xs text-[var(--c-text-muted)]">Keyboard-accessible controls and screen-reader labels are included in this panel.</span></div>
    </section>

    <section className="rounded-2xl border border-red-500/30 bg-[var(--c-slate-dark)] p-5 space-y-4">
      <ServiceVisual image="medical" alt="Medical cross and emergency support illustration" text="For immediate danger or urgent medical need, use the emergency phone links first. Saving a report in RailSaathi does not alert responders."/>
      <h2 className="text-xl font-bold text-red-400">Medical emergency & quick report</h2><div className="rounded-xl bg-red-500/10 border border-red-500/25 p-3 text-sm"><strong>Immediate danger:</strong> Call 112 (India emergency) or Railway helpline 139, alert railway staff/RPF and use the station medical assistance. Do not wait for an app report.</div>
      <div className="flex flex-wrap gap-2"><a className="rounded-lg bg-red-600 px-4 py-2 text-white font-bold" href="tel:112">Call 112</a><a className="rounded-lg bg-amber-500 px-4 py-2 text-slate-950 font-bold" href="tel:139">Call Railway 139</a><a className="rounded-lg border border-[var(--c-slate-border)] px-4 py-2 font-bold" target="_blank" rel="noreferrer" href="https://railmadad.indianrailways.gov.in/">Open RailMadad</a></div>
      <form onSubmit={submitReport} className="grid gap-3 md:grid-cols-2"><label className="text-sm">Report type<select className="input mt-1 w-full" value={category} onChange={e=>setCategory(e.target.value)}>{['Medical emergency','Accessibility assistance','Safety concern','Cleanliness','Food complaint','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label className="text-sm">Train number (optional)<input className="input mt-1 w-full" value={train} onChange={e=>setTrain(e.target.value)} maxLength={10}/></label><label className="text-sm">Station / location<input className="input mt-1 w-full" value={station} onChange={e=>setStation(e.target.value)} maxLength={100}/></label><label className="text-sm">Contact (optional)<input className="input mt-1 w-full" value={contact} onChange={e=>setContact(e.target.value)} maxLength={120}/></label><label className="text-sm md:col-span-2">What happened?<textarea required minLength={5} maxLength={1200} className="input mt-1 w-full min-h-24" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Avoid sharing sensitive medical details here."/></label><label className="md:col-span-2 flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to save this report in RailSaathi's database.</label><button disabled={busy || !consent || description.trim().length < 5} className="rounded-xl bg-amber-500 px-4 py-3 font-bold text-slate-950 disabled:opacity-50">{busy?'Saving…':consent?'Save report':'Consent required to save'}</button></form>{reportResult&&<p role="status" className="text-sm rounded-xl border border-[var(--c-slate-border)] p-3">{reportResult}</p>}<p className="text-xs text-[var(--c-text-muted)]">Saving here does not send a report to government systems. Official external reporting is via RailMadad or the phone helplines above.</p>
    </section>

    <section className="rounded-2xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-5 space-y-3"><ServiceVisual image="food" alt="Meal tray illustration for railway catering" text="Choose the railway-approved eCatering option for train-specific delivery, or open a provider directly. RailSaathi does not place orders."/><h2 className="text-xl font-bold">AI catering · choose your provider</h2><p className="text-sm text-[var(--c-text-muted)]">Pick a service to open its official ordering/search page. RailSaathi cannot place or track vendor orders unless the vendor provides an approved integration.</p><div className="grid sm:grid-cols-3 gap-3"><button className={linkStyle} onClick={()=>{onFoodChoice('IRCTC eCatering');window.open('https://ecatering.irctc.co.in/','_blank','noopener,noreferrer')}}>IRCTC Food on Track ↗</button><button className={linkStyle} onClick={()=>{onFoodChoice('Swiggy');window.open('https://www.swiggy.com/','_blank','noopener,noreferrer')}}>Swiggy ↗</button><button className={linkStyle} onClick={()=>{onFoodChoice('Zomato');window.open('https://www.zomato.com/','_blank','noopener,noreferrer')}}>Zomato ↗</button></div><p className="text-xs text-[var(--c-text-muted)]">Railway station delivery and onboard delivery are not guaranteed by Swiggy/Zomato; the official railway eCatering service is the train-specific option.</p></section>

    <section className="rounded-2xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-5 space-y-3"><ServiceVisual image="railway" alt="Railway station building illustration" text="These links open official railway and government services. RailSaathi does not impersonate or submit forms to those websites."/><h2 className="text-xl font-bold">Official railway & government links</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{GOV.map(([name,url])=><a key={name} className={linkStyle} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}<a className={linkStyle} href="https://www.india.gov.in/" target="_blank" rel="noopener noreferrer">National Portal of India ↗</a><a className={linkStyle} href="https://www.mohfw.gov.in/" target="_blank" rel="noopener noreferrer">Ministry of Health ↗</a></div></section>

    <section className="rounded-2xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-5 space-y-3"><ServiceVisual image="freight" alt="Freight locomotive and cargo wagons illustration" text="Industry resources are shown with verified source links. Live train-by-train cargo and consignor details require authorised freight data."/><h2 className="text-xl font-bold">Industry / freight mode</h2><p className="text-sm text-[var(--c-text-muted)]">Rail freight details (commodity, quantity, consignor/company and consist) require authorised freight data. This project dataset currently does not verify those live fields, so it will not invent cargo or company names.</p>{industryInfo && <p className="text-xs rounded-lg border border-[var(--c-slate-border)] p-3" role="status">Dataset check: {industryInfo.available ? `${industryInfo.records} freight records detected.` : industryInfo.message}</p>}<a className={`${linkStyle} text-amber-500`} href="https://fois.indianrail.gov.in/" target="_blank" rel="noopener noreferrer">Open official Freight Operations Information System (FOIS) ↗</a><a className={linkStyle} href="https://www.indianrailways.gov.in/" target="_blank" rel="noopener noreferrer">Railway freight and industry information ↗</a></section>

    <section className="rounded-2xl border border-[var(--c-slate-border)] bg-[var(--c-slate-dark)] p-5 space-y-3"><ServiceVisual image="feedback" alt="Passenger feedback chat bubble illustration" text="Share voluntary product feedback only. This form does not train an AI model or share your chat history."/><h2 className="text-xl font-bold">Help improve RailSaathi (optional)</h2><p className="text-sm text-[var(--c-text-muted)]">This is opt-in product feedback, not global model training. No user chat or ticket is pooled for training here.</p><form onSubmit={submitFeedback} className="space-y-3"><textarea className="input w-full min-h-20" maxLength={500} value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder="Share a suggestion" required/><label className="flex gap-2 text-xs"><input type="checkbox" checked={feedbackConsent} onChange={e=>setFeedbackConsent(e.target.checked)}/> I consent to send this feedback for product review.</label><button disabled={!feedbackConsent || !feedback.trim() || feedbackBusy} className="rounded-xl bg-amber-500 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">{feedbackBusy?'Sending…':'Send feedback'}</button></form>{feedbackResult&&<p role="status" className="text-sm">{feedbackResult}</p>}</section>
  </div>
}
