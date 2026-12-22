import {useState,useEffect} from 'react'
import {CATS,TLABEL,DAYS,iso,add,monday,dayItems} from '../lib'
import {Bar} from './ui'
const isAct=c=>c.category!=='Target'&&!/^w\d_\d+$|^xo$/.test(c.item),pct=(a,b)=>(b?Math.round(a/b*100):0)+'%'
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],span=(a,b)=>{const r=[];for(let d=a;d<=b;d=add(d,1))r.push(d);return r}
const F=[['r','Refleksi'],['i','Ide'],['e','Evaluasi']]
function Daily({date,db,api,run}){
 const saved=k=>db.notes.find(n=>n.id===`${date}_d_${k}`)?.content||'',sig=F.map(([k])=>saved(k)).join('\u0001')
 const [v,setV]=useState(()=>Object.fromEntries(F.map(([k])=>[k,saved(k)])));useEffect(()=>setV(Object.fromEntries(F.map(([k])=>[k,saved(k)]))),[sig])
 return <section className="card md:col-span-2"><h2 className="font-bold">Catatan hari ini</h2><p className="mb-2 text-xs text-slate-400">Refleksi, ide, jurnal, dan catatan modul hari ini terkumpul sebagai satu catatan harian. Besok kolom ini kosong lagi, dan catatan hari ini tetap bisa dibuka di Riwayat catatan harian.</p>
  {F.map(([k,l])=><label key={k} className="mb-2 block text-xs text-slate-400">{l}<textarea className="inp mt-1" rows="3" value={v[k]} onChange={e=>setV({...v,[k]:e.target.value})}/></label>)}
  <button className="btn" onClick={()=>F.forEach(([k,l])=>run(()=>api.saveDaily(date,k,l,v[k])))}>Simpan catatan hari ini</button></section>
}
function Diary({db,run,api}){
 const [n,setN]=useState(14),days=[...new Set(db.notes.map(x=>x.date))].sort().reverse()
 return <div>{days.slice(0,n).map(d=>{const l=db.notes.filter(x=>x.date===d).sort((a,b)=>a.type.localeCompare(b.type));return <details key={d} className="border-t border-slate-800 py-2"><summary className="cursor-pointer text-sm text-blue-300">{new Date(d+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {l.length} catatan</summary>
   {l.map(x=><div key={x.id} className="mt-2 rounded-lg bg-[#070c1a] p-2 text-sm"><div className="flex justify-between text-xs text-blue-300">{x.type}<button onClick={()=>confirm('Hapus catatan ini?')&&run(()=>api.delNote(x.id))}>Hapus</button></div><p className="whitespace-pre-wrap">{x.content}</p></div>)}</details>})}
  {!days.length&&<p className="text-sm text-slate-500">Belum ada catatan.</p>}{days.length>n&&<button className="tab" onClick={()=>setN(n+14)}>Lebih banyak</button>}</div>
}
const fmt=d=>new Date(d+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
function Hist({db}){
 const [n,setN]=useState(14),days=[...new Set(db.checks.map(c=>c.date))].sort().reverse()
 return <div>{days.slice(0,n).map(d=>{const l=db.checks.filter(c=>c.date===d),t=l.filter(c=>c.category==='Target'),a=l.filter(c=>c.category!=='Target');return <details key={d} className="border-t border-slate-800 py-2"><summary className="cursor-pointer text-sm text-blue-300">{fmt(d)} · {a.length} kegiatan · {t.length} target</summary>
   {t.length>0&&<p className="mt-2 text-xs text-slate-400">Target tercapai: {t.map(x=>x.title.replace('Target ','')).join(', ')}</p>}
   <div className="mt-1">{a.map(c=><p key={c.id} className="py-0.5 text-sm">✓ {c.title}</p>)}</div></details>})}
  {!days.length&&<p className="text-sm text-slate-500">Belum ada aktivitas.</p>}{days.length>n&&<button className="tab" onClick={()=>setN(n+14)}>Lebih banyak</button>}</div>
}
export default function Review({db,run,api}){
 const [type,setType]=useState('Refleksi'),[text,setText]=useState(''),[per,setPer]=useState('Minggu'),[off,setOff]=useState(0),[limit,setLimit]=useState(30)
 const now=new Date(),y=now.getFullYear(),cut=iso(add(now,-110)),T=d=>{const k=iso(d);return k>=cut?db.checks.filter(c=>c.date===k&&c.category==='Target').length:db.days[k]?.targets||0},G=d=>{const x=db.days[iso(d)];return x?x.goal??8:5},A=d=>{const k=iso(d);return k>=cut?db.checks.filter(c=>c.date===k&&isAct(c)).length:db.days[k]?.acts||0},Pl=d=>db.days[iso(d)]?.plan??dayItems(db.activities,d,db.week).length
 const ws=add(monday(now),off*7),ms=new Date(y,now.getMonth()+off,1)
 const range=per==='Hari'?[add(now,off)]:per==='Minggu'?span(ws,add(ws,6)):per==='Bulan'?span(ms,new Date(ms.getFullYear(),ms.getMonth()+1,0)):span(new Date(y+off,0,1),new Date(y+off,11,31))
 const past=range.filter(d=>d<=now),tot=past.reduce((s,d)=>s+T(d),0),of=past.reduce((s,d)=>s+G(d),0),full=past.filter(d=>T(d)>=G(d)&&G(d)>0).length,act=past.filter(d=>T(d)>0).length,an=past.reduce((s,d)=>s+A(d),0),pn=past.reduce((s,d)=>s+Pl(d),0)
 const title=per==='Hari'?range[0].toLocaleDateString('id-ID',{dateStyle:'full'}):per==='Minggu'?`${iso(range[0])} s/d ${iso(range[6])}`:per==='Bulan'?`${MON[ms.getMonth()]} ${ms.getFullYear()}`:y+off
 const rows=per==='Hari'?[]:per==='Tahun'?MON.map((m,i)=>{const ds=past.filter(d=>d.getMonth()===i);return[m,ds.reduce((s,d)=>s+T(d),0),ds.reduce((s,d)=>s+G(d),0),ds.reduce((s,d)=>s+A(d),0),ds.reduce((s,d)=>s+Pl(d),0)]}):range.map(d=>[(per==='Minggu'?DAYS[(d.getDay()+6)%7]+' ':'')+d.getDate(),d<=now?T(d):0,G(d),d<=now?A(d):0,Pl(d)])
 const cat=c=>past.reduce((s,d)=>s+(iso(d)>=cut?db.checks.filter(x=>x.date===iso(d)&&x.category===c).length:db.days[iso(d)]?.byCat?.[c]||0),0)
 let streak=0;for(let d=T(now)?now:add(now,-1);T(d)&&streak<3650;d=add(d,-1))streak++
 const dayChecks=per==='Hari'?db.checks.filter(c=>c.date===iso(range[0])):[]
 const save=async e=>{e.preventDefault();if(await run(()=>api.addNote({type,content:text,date:iso(now)})))setText('')}
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2"><div className="mb-3 flex flex-wrap gap-2">{['Hari','Minggu','Bulan','Tahun'].map(p=><button key={p} className={p===per?'btn':'tab'} onClick={()=>{setPer(p);setOff(0)}}>{p}</button>)}</div>
   <div className="mb-3 flex items-center justify-between"><button className="tab" onClick={()=>setOff(off-1)}>←</button><span className="flex flex-col items-center gap-1"><b>{title}</b>{per==='Hari'&&<input type="date" className="inp !w-auto" max={iso(now)} value={iso(range[0])} onChange={e=>e.target.value&&setOff(Math.round((new Date(e.target.value+'T00:00')-new Date(iso(now)+'T00:00'))/864e5))}/>}</span><button className="tab" disabled={off>=0} onClick={()=>setOff(off+1)}>→</button></div>
   <div className="grid grid-cols-4 text-center">{[['Streak',streak+' hr'],['Target',pct(tot,of)],['Jadwal',pct(an,pn)],['Hari tuntas',`${full}/${act}`]].map(([a,b])=><div key={a}><b className="text-xl text-blue-400">{b}</b><p className="text-xs">{a}</p></div>)}</div></section>
  <section className="card"><h2 className="mb-2 font-bold">Target & jadwal per {per==='Hari'?'hari':per==='Tahun'?'bulan':'hari'}</h2>{per==='Hari'?<><Bar label="Target harian" n={T(range[0])} of={G(range[0])}/><Bar label="Jadwal hari ini" n={A(range[0])} of={Pl(range[0])}/></>:rows.map(([l,n,o,a,p])=><div key={l} className="mb-3 border-b border-slate-800/60 pb-2"><p className="mb-1 text-xs font-semibold text-slate-300">{l}</p><Bar label="Target" n={n} of={o}/><Bar label="Jadwal" n={a} of={p}/></div>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Selesai per kategori</h2>{Object.keys(CATS).map(c=><p key={c} className="flex justify-between text-sm"><span>{CATS[c]} {TLABEL[c]||c}</span><b>{cat(c)}</b></p>)}
   {per==='Hari'&&<div className="mt-3">{dayChecks.map(c=><p key={c.id} className="py-1 text-sm">✓ {c.title}</p>)}{!dayChecks.length&&<p className="text-xs text-slate-500">Rincian kegiatan tersedia untuk 120 hari terakhir.</p>}{db.notes.filter(n=>n.date===iso(range[0])).map(n=><div key={n.id} className="mt-2 rounded-lg bg-[#070c1a] p-2 text-sm"><b className="text-xs text-blue-300">{n.type}</b><p className="whitespace-pre-wrap">{n.content}</p></div>)}</div>}</section>
  <Daily date={iso(now)} db={db} api={api} run={run}/>
  <section className="card md:col-span-2"><h2 className="mb-2 font-bold">Riwayat catatan harian</h2><Diary db={db} run={run} api={api}/></section>
  <section className="card md:col-span-2"><h2 className="mb-2 font-bold">Riwayat aktivitas</h2><Hist db={db}/></section>
 </div>
}
