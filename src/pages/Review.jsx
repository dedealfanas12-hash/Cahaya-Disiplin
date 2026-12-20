import {useState} from 'react'
import {CATS,DAYS,iso,add,monday} from '../lib'
import {Bar} from './ui'
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],span=(a,b)=>{const r=[];for(let d=a;d<=b;d=add(d,1))r.push(d);return r}
export default function Review({db,run,api}){
 const [type,setType]=useState('Refleksi'),[text,setText]=useState(''),[per,setPer]=useState('Minggu'),[off,setOff]=useState(0),[limit,setLimit]=useState(30)
 const now=new Date(),y=now.getFullYear(),cut=iso(add(now,-110)),T=d=>{const k=iso(d);return k>=cut?db.checks.filter(c=>c.date===k&&c.category==='Target').length:db.days[k]?.targets||0},G=d=>{const x=db.days[iso(d)];return x?x.goal??8:5}
 const ws=add(monday(now),off*7),ms=new Date(y,now.getMonth()+off,1)
 const range=per==='Hari'?[add(now,off)]:per==='Minggu'?span(ws,add(ws,6)):per==='Bulan'?span(ms,new Date(ms.getFullYear(),ms.getMonth()+1,0)):span(new Date(y+off,0,1),new Date(y+off,11,31))
 const past=range.filter(d=>d<=now),tot=past.reduce((s,d)=>s+T(d),0),of=past.reduce((s,d)=>s+G(d),0),full=past.filter(d=>T(d)>=G(d)&&G(d)>0).length,act=past.filter(d=>T(d)>0).length
 const title=per==='Hari'?range[0].toLocaleDateString('id-ID',{dateStyle:'full'}):per==='Minggu'?`${iso(range[0])} s/d ${iso(range[6])}`:per==='Bulan'?`${MON[ms.getMonth()]} ${ms.getFullYear()}`:y+off
 const rows=per==='Hari'?[]:per==='Tahun'?MON.map((m,i)=>{const ds=past.filter(d=>d.getMonth()===i);return[m,ds.reduce((s,d)=>s+T(d),0),ds.reduce((s,d)=>s+G(d),0)]}):range.map(d=>[(per==='Minggu'?DAYS[(d.getDay()+6)%7]+' ':'')+d.getDate(),d<=now?T(d):0,G(d)])
 const cat=c=>past.reduce((s,d)=>s+(iso(d)>=cut?db.checks.filter(x=>x.date===iso(d)&&x.category===c).length:db.days[iso(d)]?.byCat?.[c]||0),0)
 let streak=0;for(let d=T(now)?now:add(now,-1);T(d)&&streak<3650;d=add(d,-1))streak++
 const dayChecks=per==='Hari'?db.checks.filter(c=>c.date===iso(range[0])):[]
 const save=async e=>{e.preventDefault();if(await run(()=>api.addNote({type,content:text,date:iso(now)})))setText('')}
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2"><div className="mb-3 flex flex-wrap gap-2">{['Hari','Minggu','Bulan','Tahun'].map(p=><button key={p} className={p===per?'btn':'tab'} onClick={()=>{setPer(p);setOff(0)}}>{p}</button>)}</div>
   <div className="mb-3 flex items-center justify-between"><button className="tab" onClick={()=>setOff(off-1)}>←</button><span className="flex flex-col items-center gap-1"><b>{title}</b>{per==='Hari'&&<input type="date" className="inp !w-auto" max={iso(now)} value={iso(range[0])} onChange={e=>e.target.value&&setOff(Math.round((new Date(e.target.value+'T00:00')-new Date(iso(now)+'T00:00'))/864e5))}/>}</span><button className="tab" disabled={off>=0} onClick={()=>setOff(off+1)}>→</button></div>
   <div className="grid grid-cols-4 text-center">{[['Streak',streak+' hr'],['Selesai',tot],['Capaian',(of?Math.round(tot/of*100):0)+'%'],['Hari tuntas',`${full}/${act}`]].map(([a,b])=><div key={a}><b className="text-xl text-blue-400">{b}</b><p className="text-xs">{a}</p></div>)}</div></section>
  <section className="card"><h2 className="mb-2 font-bold">Target per {per==='Hari'?'hari':per==='Tahun'?'bulan':'hari'}</h2>{per==='Hari'?<Bar label="Target harian" n={T(range[0])} of={G(range[0])}/>:rows.map(([l,n,o])=><Bar key={l} label={l} n={n} of={o}/>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Selesai per kategori</h2>{Object.keys(CATS).map(c=><p key={c} className="flex justify-between text-sm"><span>{CATS[c]} {c}</span><b>{cat(c)}</b></p>)}
   {per==='Hari'&&<div className="mt-3">{dayChecks.map(c=><p key={c.id} className="py-1 text-sm">✓ {c.title}</p>)}{!dayChecks.length&&<p className="text-xs text-slate-500">Rincian kegiatan tersedia untuk 120 hari terakhir.</p>}{db.notes.filter(n=>n.date===iso(range[0])).map(n=><div key={n.id} className="mt-2 rounded-lg bg-[#070c1a] p-2 text-sm"><b className="text-xs text-blue-300">{n.type}</b><p className="whitespace-pre-wrap">{n.content}</p></div>)}</div>}</section>
  <section className="card"><h2 className="font-bold">Catatan</h2><form onSubmit={save} className="my-2 space-y-2"><select className="inp" value={type} onChange={e=>setType(e.target.value)}>{['Refleksi','Ide','Evaluasi mingguan'].map(t=><option key={t}>{t}</option>)}</select>
    <textarea className="inp" rows="4" required value={text} onChange={e=>setText(e.target.value)} placeholder={type==='Evaluasi mingguan'?'Tiga hal yang dipelajari, kendala, rencana pekan depan':'Tulis di sini…'}/><button className="btn">Simpan</button></form>
   {db.notes.map(n=><div key={n.id} className="border-t border-slate-800 py-2 text-sm"><div className="flex justify-between text-xs text-blue-300">{n.date} · {n.type}<button onClick={()=>confirm('Hapus catatan?')&&run(()=>api.delNote(n.id))}>Hapus</button></div><p className="whitespace-pre-wrap">{n.content}</p></div>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Riwayat aktivitas</h2>{[...db.checks].reverse().slice(0,limit).map(c=><p key={c.id} className="py-1 text-sm"><span className="text-slate-500">{c.date}</span> ✓ {c.title}</p>)}{db.checks.length>limit&&<button className="tab" onClick={()=>setLimit(limit+50)}>Lebih banyak</button>}</section>
 </div>
}
