import { useCallback, useEffect, useRef, useState } from 'react'
import { gifts, mocha, background, fireplace, plum, careStory, frame, wrapped } from './lib/gifts'
import { call } from './lib/supabaseClient'
import './App.css'

const lookup = value => gifts.find(g => g.id === value?.toLowerCase() || g.code === value?.toUpperCase())
const linkFor = gift => `${window.location.origin}${window.location.pathname}?gift=${gift.id}`
const initialGift = () => lookup(new URLSearchParams(window.location.search).get('gift'))
const initialPreview = () => new URLSearchParams(window.location.search).get('preview') === '1'
const newId = () => crypto.randomUUID()
const progressFor = gift => {
 if (!gift || initialPreview()) return null
 try {
  const saved = JSON.parse(sessionStorage.getItem(`mocha-progress-${gift.id}`) || 'null')
  return saved && saved.participation === sessionStorage.getItem(`mocha-${gift.id}`) && ['meet','action','celebrate'].includes(saved.screen) ? saved : null
 } catch { return null }
}

function App() {
 const petCount = useRef(0)
 const swipe = useRef(null)
 const revealTimer = useRef(null)
 const [gift, setGift] = useState(initialGift)
 const [screen, setScreen] = useState(() => initialGift() ? (progressFor(initialGift())?.screen || 'meet') : 'board')
 const [preview, setPreview] = useState(initialPreview)
 const [pets, setPets] = useState(0)
 const [code, setCode] = useState('')
 const [notice, setNotice] = useState('')
 const [error, setError] = useState('')
 const [busy, setBusy] = useState(false)
 const [reaction, setReaction] = useState(() => progressFor(initialGift())?.reaction || '')
 const [board, setBoard] = useState(null)
 const [boardError, setBoardError] = useState(false)
 const [participation, setParticipation] = useState(() => initialGift() ? (sessionStorage.getItem(`mocha-${initialGift().id}`) || newId()) : newId())

 const refresh = useCallback(async () => {
  try { const data = await call('christmas_board'); setBoard(data); setBoardError(false) }
  catch { setBoardError(true) }
 }, [])
 useEffect(() => { refresh(); const timer = setInterval(refresh, 15000); return () => clearInterval(timer) }, [refresh])
 useEffect(() => {
  if (gift && !preview && ['meet','action','celebrate'].includes(screen)) {
   sessionStorage.setItem(`mocha-${gift.id}`, participation)
   sessionStorage.setItem(`mocha-progress-${gift.id}`, JSON.stringify({ participation, screen, reaction }))
  }
 }, [gift, screen, participation, preview, reaction])
 useEffect(() => { const onPop = () => { const g = initialGift(); clearTimeout(revealTimer.current); petCount.current = 0; setGift(g); setPreview(initialPreview()); setScreen(g ? (progressFor(g)?.screen || 'meet') : 'board'); setPets(0); setReaction(progressFor(g)?.reaction || ''); setError(''); setNotice(''); if (g) { const id = initialPreview() ? newId() : (sessionStorage.getItem(`mocha-${g.id}`) || newId()); if (!initialPreview()) sessionStorage.setItem(`mocha-${g.id}`, id); setParticipation(id) } }; window.addEventListener('popstate', onPop); return () => { window.removeEventListener('popstate', onPop); clearTimeout(revealTimer.current) } }, [])
 const goHome = () => { clearTimeout(revealTimer.current); petCount.current = 0; history.pushState({}, '', window.location.pathname); setGift(null); setPreview(false); setScreen('board'); setNotice(''); setError(''); setPets(0); refresh(); window.scrollTo(0,0) }
 const goTogether = () => { if (screen === 'board') document.getElementById('together')?.scrollIntoView({behavior:'smooth'}); else { goHome(); requestAnimationFrame(()=>document.getElementById('together')?.scrollIntoView()) } }
 const pick = g => { setGift(g); setScreen('pick'); setNotice(''); setError(''); window.scrollTo(0,0) }
 const play = (g, isPreview = false) => { const id = newId(); setPreview(isPreview); petCount.current = 0; if (!isPreview) { sessionStorage.setItem(`mocha-${g.id}`, id); sessionStorage.removeItem(`mocha-progress-${g.id}`) } setParticipation(id); setGift(g); setPets(0); setReaction(''); setError(''); setScreen('meet'); history.pushState({}, '', `?gift=${g.id}${isPreview ? '&preview=1' : ''}`); window.scrollTo(0,0) }
 const pet = () => { if (petCount.current >= 3) return; const n = ++petCount.current; setPets(n); if (n === 3) revealTimer.current = setTimeout(() => setScreen('action'), 650) }
 const pointerDown = e => { swipe.current = {x:e.clientX, y:e.clientY, moved:false}; e.currentTarget.setPointerCapture(e.pointerId) }
 const pointerMove = e => { if (!swipe.current) return; const dx=e.clientX-swipe.current.x, dy=e.clientY-swipe.current.y; if (Math.hypot(dx,dy) >= 65) { swipe.current={x:e.clientX,y:e.clientY,moved:true}; pet() } }
 const pointerUp = () => { if (swipe.current?.moved) swipe.current = {moved:true}; else swipe.current = null }
 const clickPet = () => { if (swipe.current?.moved) { swipe.current = null; return } pet() }
 const join = event => { event.preventDefault(); const found = lookup(code.trim()); if (!found) { setNotice('That code doesn’t look quite right. Try HOPE, JOY, LOVE, STAR or PAWS.'); return } play(found) }
 const copy = async () => { try { await navigator.clipboard.writeText(linkFor(gift)); setNotice('Link copied. Ready to share a little magic!') } catch { setNotice(`Copy this link: ${linkFor(gift)}`) } }
 const share = async () => { if (!navigator.share) return copy(); try { await navigator.share({title:'A little Christmas gift from Mocha', text:'A little gift. A little play. A little care.', url:linkFor(gift)}) } catch (e) { if (e.name !== 'AbortError') await copy() } }
 const done = async () => { if (preview) { setError(''); setScreen('celebrate'); return } sessionStorage.setItem(`mocha-${gift.id}`, participation); setBusy(true); setError(''); try { await call('christmas_complete',{p_gift:gift.id,p_participation:participation}); sessionStorage.setItem(`mocha-progress-${gift.id}`, JSON.stringify({participation, screen:'celebrate', reaction:''})); setScreen('celebrate'); refresh() } catch { setError('Your moment could not be saved yet. Please check your connection and try again.') } finally { setBusy(false) } }
 const react = async value => { if (preview) { setReaction(value); return } setBusy(true); setError(''); try { await call('christmas_react',{p_participation:participation,p_reaction:value}); sessionStorage.setItem(`mocha-progress-${gift.id}`, JSON.stringify({participation, screen:'celebrate', reaction:value})); setReaction(value); refresh() } catch { setError('Your reaction could not be saved yet. Please try again.') } finally { setBusy(false) } }
 return <main className={`scene-${screen}`} style={{'--winter':`url("${background}")`, '--plum':`url("${plum}")`, '--fireplace':`url("${fireplace}")`, '--card-frame':`url("${frame}")`}}>
  <header className="header"><button className="brand" onClick={goHome} aria-label="Mocha Gift Christmas home"><span>✦</span> MOCHA GIFT <small>CHRISTMAS</small></button><button className="header-link" onClick={goTogether}>Our shared moments <span>↗</span></button></header>
  {screen === 'board' ? <>
   <section className="hero wrap"><div className="hero-copy"><p className="eyebrow">A LITTLE CHRISTMAS MAGIC <span>✦</span></p><h1>A little gift.<br/>A little play.<br/><em>A little care.</em></h1><p>Share a little gift with someone. Each caring moment becomes part of a Christmas we create together.</p><div className="hero-actions"><a className="button primary" href="#story-heading">See how it works <span>↓</span></a></div><div className="hero-note">✧ &nbsp; One gift. Many moments. Shared joy.</div></div><div className="hero-art"><div className="hero-halo"/><img src={mocha} alt="Mocha in her Santa hat"/><span className="art-sparkle one">✦</span><span className="art-sparkle two">✧</span></div></section>
   <section className="story wrap" aria-labelledby="story-heading"><h2 id="story-heading" className="story-title">One little gift. <em>So much joy.</em></h2><div className="story-visual"><img className="story-art" src={careStory} alt="Mocha shows how to pick a little gift, play through a caring moment and pass the joy to someone else."/><p className="story-caption"><span><strong>Pick</strong> a little gift</span><span><strong>Play</strong> with Mocha</span><span><strong>Pass</strong> the joy on</span></p></div><p className="story-explanation">Choose a feeling, enjoy a caring moment with Mocha, and share the magic with someone you love.</p><a className="button primary story-next" href="#together">See our shared moments ↓</a></section>
   <section className="community wrap" id="together" aria-labelledby="together-heading"><div className="community-heading"><p className="eyebrow">ONE GIFT. MANY MOMENTS. SHARED JOY.</p><h2 id="together-heading">A little care,<br/><em>shared together.</em></h2><p>When someone opens a gift and completes their little caring action, their moment joins this shared Christmas board. A heart or star adds a little more joy for everyone to see.</p><a className="button secondary" href="#gifts">Add your little moment ↗</a></div><div className="community-card"><div className="feed-title">OUR SHARED MOMENTS <span>✦</span></div>{boardError ? <div className="feed-empty"><strong>Our shared moments are taking a little rest.</strong><p>We couldn’t reach the board right now. Please try again in a moment.</p><button className="text-button" onClick={refresh}>Try again</button></div> : !board ? <p className="feed-empty">Gathering our shared moments…</p> : !board.activity?.length ? <div className="feed-empty"><strong>Every shared Christmas starts with one little moment.</strong><p>Choose a gift, enjoy its caring action, and yours can be the first to appear here. ✨</p></div> : <ul className="feed">{board.activity.map((a,i)=>{const item=lookup(a.gift_id);return <li key={`${a.completed_at}-${i}`}><img className="feed-gift" src={item?.art} alt=""/><span className="feed-text">{item?.activity || 'Someone shared a little care.'}</span>{a.reaction && <span className="feed-reaction" aria-label={a.reaction === 'heart' ? 'A heart was returned' : 'A star was returned'}>{a.reaction === 'heart' ? '♥' : '✦'}</span>}</li>})}</ul>}{board && !boardError && <div className="stats"><div><strong>{board.moments}</strong><span>moments of care</span></div><div><strong>♥ {board.hearts}</strong><span>hearts shared</span></div><div><strong>✦ {board.stars}</strong><span>stars shared</span></div></div>}</div></section>
   <section className="gift-section wrap" id="gifts"><div className="section-top"><div><p className="eyebrow">PICK A LITTLE MAGIC</p><h2>What will you share?</h2><p>Five little feelings, each with a little surprise inside.</p></div><span className="section-doodle">✧</span></div><div className="gift-grid">{gifts.map(g=><button className={`gift-card gift-${g.id}`} key={g.id} onClick={()=>pick(g)}><span className="gift-card-frame"><img src={g.art} alt=""/><strong>{g.name}</strong></span><span className="card-invite">Discover {g.name} <span>↗</span></span></button>)}</div></section>
   <section className="join wrap" id="join"><div><p className="eyebrow">OPEN A GIFT SOMEONE SHARED</p><h2>Did someone send you a gift code?</h2><p>If a friend sent you a word like HOPE or JOY, enter it here to open their gift. You don’t need a code to choose a gift yourself.</p></div><form onSubmit={join}><label htmlFor="code" className="sr-only">Gift code</label><input id="code" autoCapitalize="characters" placeholder="e.g. HOPE" value={code} onChange={e=>{setCode(e.target.value);setNotice('')}} maxLength={20}/><button className="button primary" type="submit">Open gift ↗</button></form>{notice && <p className="notice" role="status">{notice}</p>}</section>
   <footer>Made for little moments of care. <span>✦</span> MOCHA GIFT CHRISTMAS</footer>
  </> : <section className="journey wrap"><button className="back" onClick={goHome}>← Back to the Christmas board</button>
   {screen === 'pick' && <div className="journey-panel pick-panel"><div className="panel-art framed-art"><img src={gift.art} alt={`${gift.name} gift`}/><strong>{gift.name}</strong></div><div className="panel-copy"><p className="eyebrow">A LITTLE GIFT OF</p><h1>{gift.name}<span className="gold">.</span></h1><p>A little surprise is waiting inside. Send it to someone who could use a little magic.</p><div className="code-badge">GIFT CODE <strong>{gift.code}</strong></div><div className="gift-share-actions"><div className="actions"><button className="button primary" onClick={share}>Share this gift ↗</button><button className="button secondary" onClick={copy}>Copy link</button></div><div className="gift-explore-actions"><button className="text-button" onClick={()=>play(gift, true)}>Preview this gift →</button><button className="text-button" onClick={()=>play(gift)}>Play this gift →</button></div></div>{notice && <p className="notice" role="status">{notice}</p>}</div></div>}
   {screen === 'meet' && <div className="center-panel">{preview && <p className="preview-label">Preview · Your play won’t appear on the shared board</p>}<p className="eyebrow">A LITTLE GIFT IS WAITING</p><img className="wrapped-gift" src={wrapped} alt=""/><h1>Meet Mocha<span className="gold">.</span></h1><p>Give Mocha a little pet to reveal your surprise.</p><button className="pet-target" onClick={clickPet} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{swipe.current=null}} aria-label="Pet Mocha"><img key={pets} className={pets ? "pet-response" : ""} src={mocha} alt=""/><span className="pet-sparkle" key={`spark-${pets}`}>✦</span></button><div className="pet-dots" aria-label={`${Math.min(pets,3)} of 3 pets`}>{[0,1,2].map(i=><span key={i} className={pets>i?'filled':''}/>)}</div><button className="text-button" onClick={pet}>Tap to pet Mocha ♥</button></div>}
   {screen === 'action' && <div className="journey-panel"><div className="panel-art action-art framed-art"><img src={gift.actionArt} alt={`Mocha invites you to ${gift.action.toLowerCase()}`}/></div><div className="panel-copy">{preview && <p className="preview-label">Preview · This moment won’t be saved</p>}<p className="eyebrow">A LITTLE GIFT OF {gift.name.toUpperCase()}</p><h1>{gift.action}</h1><p>{gift.meaning}</p><p className="little-note">Take your time. Mocha is right here with you. ✨</p><button className="button primary" onClick={done} disabled={busy}>{busy ? 'Saving your moment…' : 'Done ✨'}</button>{error && <p className="error" role="alert">{error}</p>}</div></div>}
   {screen === 'celebrate' && <div className={`center-panel celebration celebrate-${gift.id}`}>{preview && <p className="preview-label">Preview · Your reaction won’t be saved</p>}<p className="eyebrow">YOU BROUGHT THE MAGIC TO LIFE</p><h1>{gift.name}<span className="gold"> ✨</span></h1><div className="magic-art"><img src={gift.art} alt={`${gift.name} comes alive`}/><span>✦</span></div><h2>{gift.magic}</h2><p>{gift.meaning}</p><div className="reaction-area">{reaction ? <p className="thanks">{preview ? `Your ${reaction} looks lovely! This is just a preview.` : `Your ${reaction} is part of our shared Christmas. Thank you! ✨`}</p> : <><p>Return a little joy</p><div className="reaction-buttons"><button disabled={busy} onClick={()=>react('heart')} aria-label="Send a heart">♥ <span>Heart</span></button><button disabled={busy} onClick={()=>react('star')} aria-label="Send a star">✦ <span>Star</span></button></div></>}{error && <p className="error" role="alert">{error}</p>}</div><div className="actions center"><button className="button primary" onClick={share}>Pass this gift on ↗</button><button className="button secondary" onClick={goTogether}>See our shared moments</button></div>{notice && <p className="notice" role="status">{notice}</p>}</div>}
  </section>}
 </main>
}
export default App
