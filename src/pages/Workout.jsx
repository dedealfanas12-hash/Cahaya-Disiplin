import {useState,useEffect,useRef} from 'react'
import {DAYS,WORKOUT,PROGRAM,TIPS,iso,dayIdx} from '../lib'
import {MOVES,skel,skelF,pose} from '../figure'
import {Bar,Check} from './ui'
const num=s=>{const m=/(\d+)\s*(menit|detik)/.exec(s);return m?+m[1]*(m[2]==='menit'?60:1):0}
const ld=(k,x)=>{try{return JSON.parse(localStorage.getItem(k))??x}catch{return x}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const beep=()=>{try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.2);navigator.vibrate&&navigator.vibrate(150)}catch{}}
const mmss=s=>String(Math.floor(Math.max(s,0)/60)).padStart(2,'0')+':'+String(Math.max(s,0)%60).padStart(2,'0')
function Fig({name,view}){
 const m=MOVES[name.toLowerCase()],fv=view==='f'&&m&&m.f,src=fv?m.f:m,[v,setV]=useState(null)
 useEffect(()=>{setV(null);if(!src||src.fr.length<2)return;let id;const t0=performance.now(),loop=t=>{setV(pose(src.fr,src.ms,t-t0));id=requestAnimationFrame(loop)};id=requestAnimationFrame(loop);return()=>cancelAnimationFrame(id)},[name,view])
 if(!m)return <div className="flex h-36 items-center justify-center rounded-xl bg-[#070c1a] text-xs text-slate-500">Tidak ada peragaan</div>
 const cur=v||src.fr[0],mk=T=>(a,c)=><polyline points={a.map(T).map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' ')} fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
 const gr=<line x1="0" y1="130" x2="200" y2="130" stroke="#1e3a8a"/>
 if(fv){const s=skelF(cur),dy=128-Math.max(...s.legs.map(l=>l[2][1]))-s.lift,T=p=>[p[0]+100,p[1]+dy],pl=mk(T),[hx,hy]=T(s.Hd)
  return <svg viewBox="0 0 200 140" className="w-full rounded-xl bg-[#070c1a]">{gr}{pl(s.legs[1],'#6aa3e0')}{pl(s.legs[0],'#93c5fd')}{pl([s.legs[1][0],s.legs[0][0]],'#93c5fd')}{pl([s.H,s.S],'#93c5fd')}{pl([s.arms[1][0],s.arms[0][0]],'#93c5fd')}{pl(s.arms[1],'#6aa3e0')}{pl(s.arms[0],'#93c5fd')}
   <circle cx={hx} cy={hy} r="8" fill="#0b1224" stroke="#93c5fd" strokeWidth="2.5"/></svg>}
 const s=skel(cur),pts=[s.H,s.S,...s.arms.flat(),...s.legs.flat(),[s.Hd[0],s.Hd[1]+7]],dy=128-Math.max(...pts.map(p=>p[1])),dx=90-s.legs[0][1][0],T=p=>[p[0]+dx,p[1]+dy],pl=mk(T)
 const [hx,hy]=T(s.Hd),[sx,sy]=T(s.S),[ox,oy]=T(s.H),n=[s.u[1],-s.u[0]],cp=[(ox+sx)/2+n[0]*s.sb,(oy+sy)/2+n[1]*s.sb],wr=s.arms.map(a=>T(a[1]))
 return <svg viewBox="0 0 200 140" className="w-full rounded-xl bg-[#070c1a]">{gr}
  {m.b&&<rect x={wr[0][0]-16} y={wr[0][1]} width="32" height={130-wr[0][1]} fill="#1e3a8a"/>}
  {pl(s.legs[1],'#3b6ea8')}{pl(s.arms[1],'#3b6ea8')}
  <path d={`M${ox},${oy} Q${cp[0]},${cp[1]} ${sx},${sy}`} fill="none" stroke="#93c5fd" strokeWidth="3.5" strokeLinecap="round"/>
  <circle cx={hx} cy={hy} r="7" fill="#0b1224" stroke="#93c5fd" strokeWidth="2.5"/>{pl(s.legs[0],'#93c5fd')}{pl(s.arms[0],'#93c5fd')}
  {m.w&&wr.map((p,i)=><rect key={i} x={p[0]-4} y={p[1]-3} width="8" height="6" rx="1" fill="#fbbf24"/>)}</svg>
}
function Guide({d,items,cur,setCur,toggle,date,today,done}){
 const [ph,setPh]=useState('idle'),[run,setRun]=useState(false),[left,setLeft]=useState(0),[rest,setRest]=useState(()=>ld('wk_rest',30)),[dur,setDur]=useState(()=>ld('wk_dur',{})),adv=useRef(false),[vw,setVw]=useState(null)
 const n=items.length,c=Math.min(cur,n-1),D=i=>dur[`${d}_${i}`]||num(items[i][1])||40,name=items[c][0],shown=ph==='rest'?Math.min(c+1,n-1):c
 useEffect(()=>setVw(null),[shown])
 useEffect(()=>{if(adv.current){adv.current=false;return}setPh('idle');setRun(false)},[cur])
 useEffect(()=>{if(ph==='idle'||!run)return;const id=setInterval(()=>setLeft(l=>l-1),1000);return()=>clearInterval(id)},[ph,run])
 const go=i=>{adv.current=true;setCur(i);setPh('work');setLeft(D(i));setRun(true)}
 useEffect(()=>{if(ph==='idle'||left>0)return;beep()
  if(ph==='work'){if(today&&!done.has(`w${d}_${c}`))toggle(date,`w${d}_${c}`,`${DAYS[d]}: ${name}`,'Kesehatan')
   if(c>=n-1){setPh('idle');setRun(false)}else if(rest>0){setPh('rest');setLeft(rest)}else go(c+1)}else go(c+1)},[left,ph])
 const main=()=>{if(ph==='idle'){setPh('work');setLeft(D(c));setRun(true)}else setRun(!run)}
 const mm=MOVES[items[shown][0].toLowerCase()],view=vw||(mm&&mm.df?'f':'s'),yt='https://www.youtube.com/results?search_query='+encodeURIComponent(items[shown][0]+' cara melakukan gerakan olahraga')
 return <section className="card"><div className="flex flex-wrap items-start gap-4"><div className="w-full max-w-[15rem]"><Fig name={items[shown][0]} view={view}/><p className="mt-1 text-center text-xs text-slate-400">{(view==='f'&&mm?.f?mm.f:mm)?.fr.length===1?'Gerakan ditahan (diam)':'Peragaan gerakan'}{mm?.f?(view==='f'?' · tampak depan':' · tampak samping'):''}</p>{mm?.f&&<button className="tab mt-1 w-full" onClick={()=>setVw(view==='f'?'s':'f')}>🔄 {view==='f'?'Tampak samping':'Tampak depan'}</button>}</div>
  <div className="min-w-[13rem] flex-1"><p className="text-xs text-slate-400">{ph==='rest'?'Jeda · berikutnya':'Gerakan'} {shown+1}/{n}</p><h3 className="text-lg font-bold text-blue-300">{items[shown][0]}</h3><p className="text-sm">{items[shown][1]}</p>
   <p className={'my-2 text-5xl font-bold tabular-nums '+(ph==='rest'?'text-amber-300':'text-blue-400')}>{mmss(ph==='idle'?D(c):left)}</p>
   <div className="flex flex-wrap gap-2"><button className="btn" onClick={main}>{ph==='idle'?'▶ Mulai':run?'⏸ Jeda':'▶ Lanjut'}</button><button className="tab" onClick={()=>c<n-1&&go(c+1)}>⏭ Lewati</button><button className="tab" onClick={()=>{setPh('idle');setRun(false)}}>↺ Ulang</button></div>
   <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-400"><label>Durasi gerakan (detik)<input type="number" min="5" className="inp mt-1" value={D(c)} onChange={e=>{const x={...dur,[`${d}_${c}`]:Math.max(0,+e.target.value||0)};setDur(x);sv('wk_dur',x)}}/></label>
    <label>Jeda setelah gerakan (detik)<input type="number" min="0" className="inp mt-1" value={rest} onChange={e=>{const x=Math.max(0,+e.target.value||0);setRest(x);sv('wk_rest',x)}}/></label></div>
   <a className="tab mt-2 inline-block" target="_blank" rel="noreferrer" href={yt}>🔎 Cari video di YouTube</a></div></div></section>
}
function Extra({db,date,toggle}){
 const [t,setT]=useState(''),xo=db.checks.find(c=>c.date===date&&c.item==='xo')
 return <div className="mt-3 border-t border-slate-800 pt-3 text-sm"><p className="mb-2 text-xs text-slate-400">Selesaikan semua latihan di atas, atau isi olahraga lain: kegiatan "Olahraga" di jadwal otomatis tercentang.</p>
  {xo?<p>✓ {xo.title} <button className="tab" onClick={()=>toggle(date,'xo','','Kesehatan')}>Batalkan</button></p>
  :<div className="flex gap-2"><input className="inp" placeholder="Olahraga lain (mis. Badminton 45 menit)" value={t} onChange={e=>setT(e.target.value)}/><button className="btn" disabled={!t.trim()} onClick={()=>toggle(date,'xo','Olahraga lain: '+t.trim(),'Kesehatan')}>Selesai</button></div>}</div>
}
export default function Workout({db,toggle}){
 const now=new Date(),t=dayIdx(now),date=iso(now),[d,setD]=useState(t),[cur,setCur]=useState(0),w=WORKOUT[d]
 const done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item)),key=i=>`w${d}_${i}`,pic=i=>d===6?null:<img src={`${import.meta.env.BASE_URL}ex/${d}_${i}.webp`} alt={w.items[i][0]} loading="lazy" className="h-28 w-auto shrink-0 rounded-lg"/>
 return <div className="space-y-3">
  <section className="card"><div className="flex flex-wrap gap-2">{DAYS.map((x,i)=><button key={x} onClick={()=>{setD(i);setCur(0)}} className={i===d?'btn':'tab'}>{x}{i===t?' •':''}</button>)}</div>
   <h2 className="mt-3 text-lg font-bold text-blue-300">{DAYS[d]} – {w.title}</h2>
   <p className="text-xs text-slate-400">±45 menit (05.30–06.15) · {w.note}</p>{d===6&&<img src={`${import.meta.env.BASE_URL}ex/6_b.webp`} alt="Istirahat" className="mt-3 w-full max-w-xs rounded-xl"/>}</section>
  <Guide key={d} d={d} items={w.items} cur={cur} setCur={setCur} toggle={toggle} date={date} today={d===t} done={done}/>
  <section className="card">{d===t&&<Bar label="Latihan hari ini" n={w.items.filter((_,i)=>done.has(key(i))).length} of={w.items.length}/>}
   {w.items.map(([n,dose],i)=>{const body=<span className="flex items-center gap-3">{pic(i)}<span><b>{i+1}. {n}</b> — {dose}</span></span>
    return <div key={i} className="flex items-center"><div className="min-w-0 flex-1">{d===t?<Check on={done.has(key(i))} onClick={()=>toggle(date,key(i),`${DAYS[d]}: ${n}`,'Kesehatan')}>{body}</Check>:<div className="border-b border-slate-800 py-2 text-sm">{body}</div>}</div>
     <button className={'tab !px-2 '+(i===cur?'!text-blue-300':'')} title="Pilih untuk dipandu" onClick={()=>setCur(i)}>▶</button></div>})}
   {d!==t&&<p className="mt-2 text-xs text-slate-500">Centang tersedia saat Anda membuka hari ini ({DAYS[t]}).</p>}{d===t&&<Extra db={db} date={date} toggle={toggle}/>}</section>
  <section className="grid gap-3 md:grid-cols-2"><div className="card"><h3 className="mb-2 font-bold">Program progresif 30 hari</h3>{PROGRAM.map(([a,b])=><p key={a} className="flex justify-between gap-3 border-b border-slate-800 py-1 text-sm"><b className="text-blue-300">{a}</b><span className="text-right">{b}</span></p>)}</div>
   <div className="card"><h3 className="mb-2 font-bold">Tips penting</h3>{TIPS.map(x=><p key={x} className="py-1 text-sm">✔ {x}</p>)}</div></section></div>
}
