import {useState,useEffect,useRef} from 'react'
import {DAYS,WORKOUT,TIPS,PHASES,progInfo,add,iso,dayIdx} from '../lib'
import {MOVES,skel,skelF,pose} from '../figure'
import {INFO} from '../penjelasan'
import {putFile,getFile,delFile} from '../media'
import {Bar,Check} from './ui'
const num=s=>{const m=/(\d+)\s*(menit|detik)/.exec(s);return m?+m[1]*(m[2]==='menit'?60:1):0}
const beep=()=>{try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.2);navigator.vibrate&&navigator.vibrate(150)}catch{}}
const mmss=s=>String(Math.floor(Math.max(s,0)/60)).padStart(2,'0')+':'+String(Math.max(s,0)%60).padStart(2,'0')
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'_'),ytId=u=>{const m=/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(u||'');return m?m[1]:/^[\w-]{11}$/.test((u||'').trim())?u.trim():null}
const SK='#f2c9a0',SH='#3b82f6',SO='#1e3a8a',SE='#e5e7eb',sg=(a,b,c,w)=><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round"/>
function Fig({name,view}){
 const m=MOVES[name.toLowerCase()],fv=view==='f'&&m&&m.f,src=fv?m.f:m,[v,setV]=useState(null)
 useEffect(()=>{setV(null);if(!src||src.fr.length<2)return;let id;const t0=performance.now(),loop=t=>{setV(pose(src.fr,src.ms,t-t0));id=requestAnimationFrame(loop)};id=requestAnimationFrame(loop);return()=>cancelAnimationFrame(id)},[name,view])
 if(!m)return <div className="flex h-36 items-center justify-center rounded-xl bg-[#070c1a] text-xs text-slate-500">Tidak ada peragaan</div>
 const cur=v||src.fr[0],gr=<line x1="0" y1="130" x2="200" y2="130" stroke="#1e3a8a"/>,bg="w-full rounded-xl bg-[#070c1a]"
 if(fv){const s=skelF(cur),dy=128-Math.max(...s.legs.map(l=>l[2][1]))-s.lift,T=p=>[p[0]+100,p[1]+dy],[hx,hy]=T(s.Hd)
  const leg=(l,o)=><g opacity={o}>{sg(T(l[0]),T(l[1]),SO,10)}{sg(T(l[1]),T(l[2]),SK,6.5)}</g>,arm=(a,o)=><g opacity={o}>{sg(T(a[0]),T(a[1]),SH,7)}{sg(T(a[1]),T(a[2]),SK,5.5)}</g>
  return <svg viewBox="0 0 200 140" className={bg}>{gr}{leg(s.legs[1],.8)}{leg(s.legs[0],1)}{sg(T(s.legs[1][0]),T(s.legs[0][0]),SO,9)}{sg(T(s.H),T(s.S),SH,17)}{sg(T(s.arms[1][0]),T(s.arms[0][0]),SH,8)}{arm(s.arms[1],.8)}{arm(s.arms[0],1)}
   <circle cx={hx} cy={hy} r="8.5" fill={SK}/><circle cx={hx-3} cy={hy-1} r="1.2" fill="#0b1224"/><circle cx={hx+3} cy={hy-1} r="1.2" fill="#0b1224"/></svg>}
 const s=skel(cur),pts=[s.H,s.S,...s.arms.flat(),...s.legs.flat(),[s.Hd[0],s.Hd[1]+8]],dy=128-Math.max(...pts.map(p=>p[1])),dx=90-s.legs[0][1][0],T=p=>[p[0]+dx,p[1]+dy]
 const [hx,hy]=T(s.Hd),[sx,sy]=T(s.S),[ox,oy]=T(s.H),n=[s.u[1],-s.u[0]],cp=[(ox+sx)/2+n[0]*s.sb,(oy+sy)/2+n[1]*s.sb],wr=s.arms.map(a=>T(a[1])),eye=s.u[0]<-.3?-3.5:3.5
 const leg=(l,o)=><g opacity={o}>{sg(T(s.H),T(l[0]),SO,10.5)}{sg(T(l[0]),T(l[1]),SK,6.5)}{sg(T(l[1]),T(l[2]),SE,6)}</g>,arm=(a,o)=><g opacity={o}>{sg(T(s.S),T(a[0]),SH,7.5)}{sg(T(a[0]),T(a[1]),SK,5.5)}</g>
 return <svg viewBox="0 0 200 140" className={bg}>{gr}{m.b&&<rect x={wr[0][0]-16} y={wr[0][1]} width="32" height={130-wr[0][1]} fill="#1e3a8a"/>}
  {leg(s.legs[1],.7)}{arm(s.arms[1],.7)}<path d={`M${ox},${oy} Q${cp[0]},${cp[1]} ${sx},${sy}`} fill="none" stroke={SH} strokeWidth="16" strokeLinecap="round"/>
  <circle cx={ox} cy={oy} r="6" fill={SO}/>{leg(s.legs[0],1)}{arm(s.arms[0],1)}<circle cx={hx} cy={hy} r="8" fill={SK}/><circle cx={hx+eye} cy={hy-1} r="1.3" fill="#0b1224"/>
  {m.w&&wr.map((p,i)=><rect key={i} x={p[0]-4} y={p[1]-3} width="8" height="6" rx="1" fill="#fbbf24"/>)}</svg>
}
function Guide({d,ps,note,items,cur,setCur,toggle,date,today,done,db,api,run}){
 const T=db.timer||{},[ph,setPh]=useState('idle'),[on,setOn]=useState(false),[left,setLeft]=useState(0),[setNo,setSetNo]=useState(1)
 const [rest,setRest]=useState(T.rest??30),[voice,setVoice]=useState(T.voice!==false),[dur,setDur]=useState(T.dur||{}),[sets,setSets]=useState(T.sets||{}),[vw,setVw]=useState(null),[vurl,setVurl]=useState(''),[verr,setVerr]=useState(''),[loc,setLoc]=useState(null),[rv,setRv]=useState(0),[addOpen,setAddOpen]=useState(false),[tab,setTab]=useState(''),adv=useRef(false),wl=useRef(null)
 useEffect(()=>{if(db.timer){setRest(db.timer.rest??30);setVoice(db.timer.voice!==false);setDur(db.timer.dur||{});setSets(db.timer.sets||{})}},[JSON.stringify(db.timer)])
 const save=o=>run(()=>api.setTimer({rest,voice,dur,sets,...o}))
 const n=items.length,c=Math.min(cur,n-1),S=sets[d]||(ps&&/set|putaran/i.test(note)?ps:0)||+((/(\d+)(?:\s*[–-]\s*\d+)?\s*(?:set|putaran)/i.exec(note)||[])[1])||1
 const D=i=>dur[`${d}_${i}`]||num(items[i][1])||40,name=items[c][0],last=c>=n-1,shown=ph==='rest'?(last?0:c+1):c,sn=items[shown][0]
 const say=t=>{try{if(!voice)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';speechSynthesis.speak(u)}catch{}}
 useEffect(()=>{setVw(null);setVurl('');setVerr('');setAddOpen(false);setTab('')},[shown])
 useEffect(()=>{let u;getFile(slug(sn)).then(x=>{if(x){u=URL.createObjectURL(x);setLoc({u,v:x.type.startsWith('video')})}else setLoc(null)}).catch(()=>setLoc(null));return()=>u&&URL.revokeObjectURL(u)},[sn,rv])
 useEffect(()=>{if(adv.current){adv.current=false;return}setPh('idle');setOn(false);setSetNo(1)},[cur])
 useEffect(()=>{if(ph==='idle'||!on)return;const id=setInterval(()=>setLeft(l=>l-1),1000);return()=>clearInterval(id)},[ph,on])
 useEffect(()=>{const act=ph!=='idle'&&on,get=async()=>{try{if(act&&navigator.wakeLock&&document.visibilityState==='visible')wl.current=await navigator.wakeLock.request('screen')}catch{}},vis=()=>get();get();document.addEventListener('visibilitychange',vis);return()=>{document.removeEventListener('visibilitychange',vis);try{wl.current&&wl.current.release();wl.current=null}catch{}}},[ph,on])
 const go=i=>{adv.current=true;setCur(i);setPh('work');setLeft(D(i));setOn(true);say('Mulai '+items[i][0])}
 useEffect(()=>{if(ph==='idle'||left>0)return;beep()
  if(ph==='work'){if(today&&!done.has(`w${d}_${c}`))toggle(date,`w${d}_${c}`,`${DAYS[d]}: ${name}`,'Kesehatan')
   if(last&&setNo>=S){setPh('idle');setOn(false);setSetNo(1);say('Latihan selesai');return}
   if(last)setSetNo(x=>x+1)
   if(rest>0){setPh('rest');setLeft(rest);say(`Jeda ${rest} detik. Berikutnya ${items[last?0:c+1][0]}`)}else go(last?0:c+1)}
  else go(last?0:c+1)},[left,ph])
 const main=()=>{if(ph==='idle'){setSetNo(1);setPh('work');setLeft(D(c));setOn(true);say('Mulai '+name)}else setOn(!on)}
 const mm=MOVES[sn.toLowerCase()],view=vw||(mm&&mm.df?'f':'s'),info=INFO[sn.toLowerCase()],vid=db.videos&&db.videos[slug(sn)],yt='https://www.youtube.com/results?search_query='+encodeURIComponent(sn+' cara melakukan gerakan olahraga')
 const sv=()=>{const id=ytId(vurl);if(!id){setVerr('Tautan YouTube tidak dikenali.');return}run(()=>api.setVideo(slug(sn),id));setVurl('');setVerr('');setAddOpen(false);setTab('')}
 const up=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;if(x.size>150*1024*1024){setVerr('File terlalu besar (maksimal 150 MB).');return}try{await putFile(slug(sn),x);setRv(v=>v+1);setAddOpen(false);setTab('');setVerr('')}catch{setVerr('Gagal menyimpan file di perangkat ini.')}}
 const del=async()=>{try{await delFile(slug(sn))}catch{}setRv(v=>v+1);if(vid)run(()=>api.setVideo(slug(sn),''))}
 return <>
  <section className="card"><div className="flex flex-wrap items-start gap-4"><div className="w-full max-w-[15rem]"><Fig name={sn} view={view}/><p className="mt-1 text-center text-xs text-slate-400">{(view==='f'&&mm?.f?mm.f:mm)?.fr.length===1?'Gerakan ditahan (diam)':'Peragaan gerakan'}{mm?.f?(view==='f'?' · tampak depan':' · tampak samping'):''}</p>{mm?.f&&<button className="tab mt-1 w-full" onClick={()=>setVw(view==='f'?'s':'f')}>🔄 {view==='f'?'Tampak samping':'Tampak depan'}</button>}</div>
   <div className="min-w-[13rem] flex-1"><p className="text-xs text-slate-400">{ph==='rest'?'Jeda · berikutnya':'Gerakan'} {shown+1}/{n}{S>1?` · Set ${setNo}/${S}`:''}</p><h3 className="text-lg font-bold text-blue-300">{sn}</h3><p className="text-sm">{items[shown][1]}</p>
    <p className={'my-2 text-5xl font-bold tabular-nums '+(ph==='rest'?'text-amber-300':'text-blue-400')}>{mmss(ph==='idle'?D(c):left)}</p>
    <div className="flex flex-wrap gap-2"><button className="btn" onClick={main}>{ph==='idle'?'▶ Mulai':on?'⏸ Jeda':'▶ Lanjut'}</button><button className="tab" onClick={()=>!last&&go(c+1)}>⏭ Lewati</button><button className="tab" onClick={()=>{setPh('idle');setOn(false);setSetNo(1)}}>↺ Ulang</button></div>
    <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-400"><label>Durasi (detik)<input type="number" min="5" className="inp mt-1" value={D(c)} onChange={e=>setDur({...dur,[`${d}_${c}`]:Math.max(0,+e.target.value||0)})} onBlur={()=>save()}/></label>
     <label>Jeda (detik)<input type="number" min="0" className="inp mt-1" value={rest} onChange={e=>setRest(Math.max(0,+e.target.value||0))} onBlur={()=>save()}/></label>
     <label>Jumlah set<input type="number" min="1" max="10" className="inp mt-1" value={S} onChange={e=>setSets({...sets,[d]:Math.max(1,+e.target.value||1)})} onBlur={()=>save()}/></label></div>
    <label className="mt-2 flex items-center gap-2 text-xs text-slate-400"><input type="checkbox" checked={voice} onChange={e=>{setVoice(e.target.checked);save({voice:e.target.checked})}}/>Suara pemandu (“Mulai…”, “Berikutnya…”)</label>
    <p className="mt-1 text-xs text-slate-500">Layar tetap menyala saat timer berjalan. Pengaturan tersinkron ke semua perangkat.</p></div></div></section>
  <section className="card"><h3 className="mb-2 font-bold">Cara melakukan · {sn}</h3><div className="flex flex-wrap gap-3">
   {d!==6&&<img src={`${import.meta.env.BASE_URL}ex/${d}_${shown}.webp`} alt={sn} className="h-40 w-auto rounded-lg"/>}
   <div className="min-w-[14rem] flex-1 space-y-2 text-sm">{info?<><p><b className="text-blue-300">Otot: </b>{info[0]}</p><p><b className="text-blue-300">Cara: </b>{info[1]}</p><p><b className="text-blue-300">Tips: </b>{info[2]}</p></>:<p className="text-slate-400">Lakukan dengan ritme nyaman dan napas teratur.</p>}</div></div></section>
  <section className="card"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">🎬 Video · {sn}</h3>{(loc||vid)&&<div className="flex gap-1"><button className="tab" onClick={()=>{setAddOpen(!addOpen);setTab('')}}>Ganti</button><button className="tab" onClick={del}>Hapus</button></div>}</div>
   {loc&&<div className="mt-2">{loc.v?<video src={loc.u} controls playsInline className="w-full max-w-xl rounded-xl"/>:<img src={loc.u} alt={sn} className="max-h-72 rounded-xl"/>}<p className="mt-1 text-xs text-slate-500">File dari perangkat ini (tidak ikut ke perangkat lain).</p></div>}
   {!loc&&vid&&<div className="mt-2 aspect-video w-full max-w-xl overflow-hidden rounded-xl"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${vid}?rel=0`} title={sn} allow="encrypted-media; picture-in-picture" allowFullScreen/></div>}
   {(!(loc||vid)||addOpen)&&<div className="mt-3"><div className="flex flex-wrap gap-2"><label className="btn cursor-pointer">📁 Tambah dari file<input type="file" accept="video/*,image/*" className="hidden" onChange={up}/></label><button className="btn" onClick={()=>setTab(tab==='y'?'':'y')}>▶ Tambah dari YouTube</button></div>
    {tab==='y'&&<div className="mt-2 flex flex-wrap gap-2"><input className="inp !w-auto min-w-[12rem] flex-1" placeholder="Tempel tautan YouTube" value={vurl} onChange={e=>setVurl(e.target.value)}/><button className="btn" onClick={sv}>Simpan</button><a className="tab" target="_blank" rel="noreferrer" href={yt}>🔎 Cari di YouTube</a></div>}
    <p className="mt-2 text-xs text-slate-500">File disimpan di perangkat ini saja (maks. 150 MB). Tautan YouTube tersinkron ke semua perangkat.</p>{verr&&<p className="mt-1 text-xs text-red-300">{verr}</p>}</div>}</section></>
}
function Program({db,api,run}){
 const st=(db.program&&db.program.start)||'',inf=progInfo(st),td=iso(new Date()),[dt,setDt]=useState(td),[edit,setEdit]=useState(false),saved=(db.notes.find(n=>n.id===td+'_d_p')||{}).content||'',[ev,setEv]=useState(saved)
 useEffect(()=>setEv(saved),[saved])
 let t=0,g=0,act=0,full=0;if(st&&inf&&!inf.wait){const end=Math.min(30,inf.day);for(let k=0;k<end;k++){const x=db.days[iso(add(new Date(st+'T00:00'),k))],a=x?x.targets||0:0,b=x?x.goal??8:5;t+=a;g+=b;if(a>0)act++;if(b>0&&a>=b)full++}}
 const start=x=>{run(()=>api.setProgram(x));setEdit(false)}
 return <div className="card"><h3 className="mb-2 font-bold">Program 30 hari</h3>
  {!st||edit?<div className="space-y-2 text-sm"><p className="text-xs text-slate-400">Pilih tanggal mulai. Aplikasi akan menampilkan hari ke berapa, fase, dan saran jumlah set. Jumlah set di pemandu latihan ikut menyesuaikan.</p><div className="flex flex-wrap gap-2"><input type="date" className="inp !w-auto" value={dt} onChange={e=>setDt(e.target.value)}/><button className="btn" onClick={()=>dt&&start(dt)}>{st?'Simpan tanggal':'Mulai program'}</button>{edit&&<button className="tab" onClick={()=>setEdit(false)}>Batal</button>}</div></div>
  :<>{inf.wait?<p className="text-sm">Program dimulai pada {st} ({1-inf.day} hari lagi).</p>:inf.done?<p className="text-sm font-semibold text-emerald-300">Program 30 hari selesai 🎉</p>:<><Bar label={`Hari ke-${inf.day} dari 30 · ${inf.ph[3]}`} n={inf.day} of={30}/><p className="mt-1 text-sm">Saran hari ini: <b className="text-blue-300">{inf.ph[2]} set</b>. {inf.ph[4]}</p></>}
   <div className="mt-3">{PHASES.map(p=><p key={p[0]} className={'flex justify-between gap-3 border-b border-slate-800 py-1 text-sm '+(!inf.done&&inf.ph===p?'font-bold text-blue-400':'')}><span>{p[0]===p[1]?`Hari ${p[0]}`:`Hari ${p[0]}–${p[1]}`}</span><span className="text-right">{p[3]}</span></p>)}</div>
   {!inf.wait&&<div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs"><div><b className="text-lg text-blue-400">{act}</b><br/>hari aktif</div><div><b className="text-lg text-blue-400">{full}</b><br/>hari tuntas</div><div><b className="text-lg text-blue-400">{g?Math.round(t/g*100):0}%</b><br/>capaian target</div></div>}
   {!inf.wait&&(inf.done||inf.day>=29)&&<label className="mt-3 block text-xs text-slate-400">Catatan evaluasi hasil<textarea className="inp mt-1" rows="3" value={ev} onChange={e=>setEv(e.target.value)} placeholder="Apa yang berubah? Apa yang ingin diperbaiki?"/><button className="btn mt-2" onClick={()=>run(()=>api.saveDaily(td,'p','Evaluasi program 30 hari',ev))}>Simpan evaluasi</button></label>}
   <div className="mt-3 flex flex-wrap gap-2"><button className="tab" onClick={()=>{setDt(st);setEdit(true)}}>Ubah tanggal mulai</button><button className="tab" onClick={()=>confirm('Hapus pengaturan program?')&&start('')}>{inf.done?'Mulai ulang':'Reset'}</button></div></>}</div>
}
function Extra({db,date,toggle}){
 const [t,setT]=useState(''),xo=db.checks.find(c=>c.date===date&&c.item==='xo')
 return <div className="mt-3 border-t border-slate-800 pt-3 text-sm"><p className="mb-2 text-xs text-slate-400">Selesaikan semua latihan di atas, atau isi olahraga lain: kegiatan "Olahraga" di jadwal otomatis tercentang.</p>
  {xo?<p>✓ {xo.title} <button className="tab" onClick={()=>toggle(date,'xo','','Kesehatan')}>Batalkan</button></p>
  :<div className="flex gap-2"><input className="inp" placeholder="Olahraga lain (mis. Badminton 45 menit)" value={t} onChange={e=>setT(e.target.value)}/><button className="btn" disabled={!t.trim()} onClick={()=>toggle(date,'xo','Olahraga lain: '+t.trim(),'Kesehatan')}>Selesai</button></div>}</div>
}
export default function Workout({db,toggle,api,run}){
 const now=new Date(),t=dayIdx(now),date=iso(now),[d,setD]=useState(t),[cur,setCur]=useState(0),w=WORKOUT[d]
 const done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item)),key=i=>`w${d}_${i}`,pic=i=>d===6?null:<img src={`${import.meta.env.BASE_URL}ex/${d}_${i}.webp`} alt={w.items[i][0]} loading="lazy" className="h-28 w-auto shrink-0 rounded-lg"/>
 return <div className="space-y-3">
  <section className="card"><div className="flex flex-wrap gap-2">{DAYS.map((x,i)=><button key={x} onClick={()=>{setD(i);setCur(0)}} className={i===d?'btn':'tab'}>{x}{i===t?' •':''}</button>)}</div>
   <h2 className="mt-3 text-lg font-bold text-blue-300">{DAYS[d]} – {w.title}</h2>
   <p className="text-xs text-slate-400">±45 menit (05.30–06.15) · {w.note}</p>{d===6&&<img src={`${import.meta.env.BASE_URL}ex/6_b.webp`} alt="Istirahat" className="mt-3 w-full max-w-xs rounded-xl"/>}</section>
  <Guide key={d} d={d} ps={(pi=>pi&&pi.ph&&!pi.wait&&!pi.done?pi.ph[2]:0)(progInfo(db.program&&db.program.start))} note={w.note} db={db} api={api} run={run} items={w.items} cur={cur} setCur={setCur} toggle={toggle} date={date} today={d===t} done={done}/>
  <section className="card">{d===t&&<Bar label="Latihan hari ini" n={w.items.filter((_,i)=>done.has(key(i))).length} of={w.items.length}/>}
   {w.items.map(([n,dose],i)=>{const body=<span className="flex items-center gap-3">{pic(i)}<span><b>{i+1}. {n}</b> — {dose}</span></span>
    return <div key={i} className="flex items-center"><div className="min-w-0 flex-1">{d===t?<Check on={done.has(key(i))} onClick={()=>toggle(date,key(i),`${DAYS[d]}: ${n}`,'Kesehatan')}>{body}</Check>:<div className="border-b border-slate-800 py-2 text-sm">{body}</div>}</div>
     <button className={'tab !px-2 '+(i===cur?'!text-blue-300':'')} title="Pilih untuk dipandu" onClick={()=>setCur(i)}>▶</button></div>})}
   {d!==t&&<p className="mt-2 text-xs text-slate-500">Centang tersedia saat Anda membuka hari ini ({DAYS[t]}).</p>}{d===t&&<Extra db={db} date={date} toggle={toggle}/>}</section>
  <section className="grid gap-3 md:grid-cols-2"><Program db={db} api={api} run={run}/>
   <div className="card"><h3 className="mb-2 font-bold">Tips penting</h3>{TIPS.map(x=><p key={x} className="py-1 text-sm">✔ {x}</p>)}</div></section></div>
}
