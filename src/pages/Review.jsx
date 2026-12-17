import {useState} from 'react'
import {sb,CATS,iso,add,monday,dayIdx,DAYS} from '../lib'
import {Bar} from './ui'
export default function Review({db,run}){
 const [type,setType]=useState('Refleksi'),[text,setText]=useState(''),[limit,setLimit]=useState(30),[offset,setOffset]=useState(0)
 const now=new Date(),start=add(monday(now),offset*7),count=d=>db.checks.filter(c=>c.date===iso(d)&&c.category==='Target').length
 const week=DAYS.map((_,i)=>add(start,i)),total=week.reduce((s,d)=>s+count(d),0),passed=offset<0?7:dayIdx(now)+1
 let streak=0;for(let d=count(now)?now:add(now,-1);count(d);d=add(d,-1))streak++
 const active=Array.from({length:30},(_,i)=>count(add(now,-i))).filter(Boolean).length
 const save=async e=>{e.preventDefault();if(await run(sb.from('notes').insert({type,content:text,date:iso(now)})))setText('')}
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2 grid grid-cols-3 text-center">{[['Streak',streak+' hari'],['Aktif 30 hari',active],['Rata-rata minggu',Math.round(total/passed/8*100)+'%']].map(([a,b])=><div key={a}><b className="text-2xl text-blue-400">{b}</b><p className="text-xs">{a}</p></div>)}</section>
  <section className="card"><div className="mb-2 flex justify-between"><button onClick={()=>setOffset(offset-1)}>←</button><b>Pekan {iso(start)}</b><button disabled={!offset} onClick={()=>setOffset(offset+1)}>→</button></div>
   <Bar label="Total pekan" n={total} of={56}/>{week.map((d,i)=><Bar key={i} label={DAYS[i]} n={count(d)} of={8}/>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Selesai per kategori (pekan ini)</h2>{Object.keys(CATS).map(c=><p key={c} className="flex justify-between text-sm"><span>{CATS[c]} {c}</span><b>{db.checks.filter(x=>x.category===c&&x.date>=iso(start)&&x.date<=iso(week[6])).length}</b></p>)}</section>
  <section className="card"><h2 className="font-bold">Catatan</h2><form onSubmit={save} className="my-2 space-y-2"><select className="inp" value={type} onChange={e=>setType(e.target.value)}>{['Refleksi','Ide','Evaluasi mingguan'].map(t=><option key={t}>{t}</option>)}</select>
    <textarea className="inp" rows="4" required value={text} onChange={e=>setText(e.target.value)} placeholder={type==='Evaluasi mingguan'?'Tiga hal yang dipelajari, kendala, rencana pekan depan':'Tulis di sini…'}/><button className="btn">Simpan</button></form>
   {db.notes.map(n=><div key={n.id} className="border-t border-slate-800 py-2 text-sm"><div className="flex justify-between text-xs text-blue-300">{n.date} · {n.type}<button onClick={()=>confirm('Hapus catatan?')&&run(sb.from('notes').delete().eq('id',n.id))}>Hapus</button></div><p className="whitespace-pre-wrap">{n.content}</p></div>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Riwayat aktivitas</h2>{[...db.checks].reverse().slice(0,limit).map(c=><p key={c.id} className="py-1 text-sm"><span className="text-slate-500">{c.date}</span> ✓ {c.title}</p>)}{db.checks.length>limit&&<button className="tab" onClick={()=>setLimit(limit+50)}>Lebih banyak</button>}</section>
 </div>
}
