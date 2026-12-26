import {useState,useEffect} from 'react'
import {TCATS,CATS,TLABEL,DAYS,iso,add,monday,dayItems} from '../lib'
import {Bar} from './ui'
import {toDocx,toPdf} from '../exporter'
const isAct=c=>c.category!=='Target'&&!/^w\d_\d+$|^xo$/.test(c.item),pct=(a,b)=>(b?Math.round(a/b*100):0)+'%'
const TF={Semua:()=>true,Refleksi:t=>t==='Refleksi',Ide:t=>t==='Ide',Evaluasi:t=>t.startsWith('Evaluasi'),Jurnal:t=>t.startsWith('Jurnal'),'Catatan modul':t=>t.startsWith('Belajar')}
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],span=(a,b)=>{const r=[];for(let d=a;d<=b;d=add(d,1))r.push(d);return r}
const F=[['r','Refleksi'],['i','Ide'],['e','Evaluasi']]
function Daily({date,db,api,run}){
 const saved=k=>db.notes.find(n=>n.id===`${date}_d_${k}`)?.content||'',sig=F.map(([k])=>saved(k)).join('\u0001')
 const [v,setV]=useState(()=>Object.fromEntries(F.map(([k])=>[k,saved(k)])));useEffect(()=>setV(Object.fromEntries(F.map(([k])=>[k,saved(k)]))),[sig])
 return <section className="card md:col-span-2"><h2 className="font-bold">Catatan hari ini</h2><p className="mb-2 text-xs text-slate-400">Refleksi, ide, jurnal, dan catatan modul hari ini terkumpul sebagai satu catatan harian. Besok kolom ini kosong lagi, dan catatan hari ini tetap bisa dibuka di Riwayat catatan harian.</p>
  {F.map(([k,l])=><label key={k} className="mb-2 block text-xs text-slate-400">{l}<textarea className="inp mt-1" rows="3" value={v[k]} onChange={e=>setV({...v,[k]:e.target.value})}/></label>)}
  <button className="btn" onClick={()=>F.forEach(([k,l])=>run(()=>api.saveDaily(date,k,l,v[k])))}>Simpan catatan hari ini</button></section>
}
function Diary({notes,open,run,api}){
 const [n,setN]=useState(14),days=[...new Set(notes.map(x=>x.date))].sort().reverse()
 return <div>{days.slice(0,n).map(d=>{const l=notes.filter(x=>x.date===d).sort((a,b)=>a.type.localeCompare(b.type));return <details key={d} open={open||undefined} className="border-t border-slate-800 py-2"><summary className="cursor-pointer text-sm text-blue-300">{new Date(d+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {l.length} catatan</summary>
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
function Trend({pts}){
 const W=300,H=100,n=pts.length,px=i=>n>1?10+i*(W-20)/(n-1):W/2,py=v=>H-6-(v/100)*(H-16),ln=k=>pts.map((p,i)=>`${px(i).toFixed(1)},${py(p[k]).toFixed(1)}`).join(' ')
 return <svg viewBox={`0 0 ${W} ${H+14}`} className="w-full">{[0,50,100].map(v=><g key={v}><line x1="0" y1={py(v)} x2={W} y2={py(v)} stroke="#1e293b"/><text x="0" y={py(v)-2} fontSize="7" fill="#64748b">{v}%</text></g>)}
  <polyline points={ln('j')} fill="none" stroke="#34d399" strokeWidth="2" strokeLinejoin="round"/><polyline points={ln('t')} fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinejoin="round"/>
  {n<=31&&pts.map((p,i)=><circle key={i} cx={px(i)} cy={py(p.t)} r="2.2" fill="#60a5fa"/>)}
  {[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i&&pts[v]).map(i=><text key={i} x={px(i)} y={H+10} fontSize="8" fill="#94a3b8" textAnchor="middle">{pts[i].l}</text>)}</svg>
}
function Cal({y,m,T,G,now,onPick}){
 const pad=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),cells=[...Array(pad).fill(null),...Array.from({length:n},(_,i)=>new Date(y,m,i+1))]
 const cl=d=>{if(d>now)return 'text-slate-600';const p=G(d)?T(d)/G(d)*100:0;return p>=100?'bg-sky-300 font-bold text-slate-900':p>=67?'bg-blue-500 text-white':p>=34?'bg-blue-700/80 text-white':p>0?'bg-blue-900/70 text-slate-200':'bg-slate-800/60 text-slate-400'}
 return <div className="grid grid-cols-7 gap-1 text-center text-[11px]">{['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(x=><span key={x} className="text-[10px] text-slate-500">{x}</span>)}
  {cells.map((d,i)=>d?<button key={i} disabled={d>now} onClick={()=>onPick(d)} className={'aspect-square rounded-md '+cl(d)+(iso(d)===iso(now)?' ring-1 ring-white':'')}>{d.getDate()}</button>:<span key={i}/>)}</div>
}
export default function Review({db,run,api}){
 const [type,setType]=useState('Refleksi'),[text,setText]=useState(''),[per,setPer]=useState('Minggu'),[off,setOff]=useState(0),[limit,setLimit]=useState(30),[cm,setCm]=useState(0),[q,setQ]=useState(''),[tp,setTp]=useState('Semua'),[df,setDf]=useState(''),[dt,setDt]=useState(''),[em,setEm]=useState('')
 const now=new Date(),y=now.getFullYear(),cut=iso(add(now,-110)),T=d=>{const k=iso(d);return k>=cut?db.checks.filter(c=>c.date===k&&c.category==='Target').length:db.days[k]?.targets||0},G=d=>{const x=db.days[iso(d)];return x?x.goal??8:5},A=d=>{const k=iso(d);return k>=cut?db.checks.filter(c=>c.date===k&&isAct(c)).length:db.days[k]?.acts||0},Pl=d=>db.days[iso(d)]?.plan??dayItems(db.activities,d,db.week).length
 const ws=add(monday(now),off*7),ms=new Date(y,now.getMonth()+off,1)
 const range=per==='Hari'?[add(now,off)]:per==='Minggu'?span(ws,add(ws,6)):per==='Bulan'?span(ms,new Date(ms.getFullYear(),ms.getMonth()+1,0)):span(new Date(y+off,0,1),new Date(y+off,11,31))
 const past=range.filter(d=>d<=now),tot=past.reduce((s,d)=>s+T(d),0),of=past.reduce((s,d)=>s+G(d),0),full=past.filter(d=>T(d)>=G(d)&&G(d)>0).length,act=past.filter(d=>T(d)>0).length,an=past.reduce((s,d)=>s+A(d),0),pn=past.reduce((s,d)=>s+Pl(d),0)
 const title=per==='Hari'?range[0].toLocaleDateString('id-ID',{dateStyle:'full'}):per==='Minggu'?`${iso(range[0])} s/d ${iso(range[6])}`:per==='Bulan'?`${MON[ms.getMonth()]} ${ms.getFullYear()}`:y+off
 const rows=per==='Hari'?[]:per==='Tahun'?MON.map((m,i)=>{const ds=past.filter(d=>d.getMonth()===i);return[m,ds.reduce((s,d)=>s+T(d),0),ds.reduce((s,d)=>s+G(d),0),ds.reduce((s,d)=>s+A(d),0),ds.reduce((s,d)=>s+Pl(d),0)]}):range.map(d=>[(per==='Minggu'?DAYS[(d.getDay()+6)%7]+' ':'')+d.getDate(),d<=now?T(d):0,G(d),d<=now?A(d):0,Pl(d)])
 const cat=c=>past.reduce((s,d)=>s+(iso(d)>=cut?db.checks.filter(x=>x.date===iso(d)&&x.category===c).length:db.days[iso(d)]?.byCat?.[c]||0),0)
 let streak=0;for(let d=T(now)?now:add(now,-1);T(d)&&streak<3650;d=add(d,-1))streak++
 const dayChecks=per==='Hari'?db.checks.filter(c=>c.date===iso(range[0])):[]
 const cn=(d,c)=>iso(d)>=cut?db.checks.filter(x=>x.date===iso(d)&&x.category===c).length:db.days[iso(d)]?.byCat?.[c]||0
 const trend=per==='Hari'?span(add(range[0],-13),range[0]).map(d=>[String(d.getDate()),d<=now?T(d):0,G(d),d<=now?A(d):0,Pl(d)]):rows
 const pts=trend.map(([l,n,o,a,p])=>({l,t:o?Math.min(100,Math.round(n/o*100)):0,j:p?Math.min(100,Math.round(a/p*100)):0}))
 const wsum=s0=>{const ds=span(s0,add(s0,6)),pa=ds.filter(d=>d<=now),t=pa.reduce((s,d)=>s+T(d),0),g=pa.reduce((s,d)=>s+G(d),0),a=pa.reduce((s,d)=>s+A(d),0),p=pa.reduce((s,d)=>s+Pl(d),0);return{n:pa.length,tp:g?Math.round(t/g*100):0,jp:p?Math.round(a/p*100):0,full:pa.filter(d=>G(d)>0&&T(d)>=G(d)).length,pc:ds.map(d=>d<=now&&G(d)?Math.round(T(d)/G(d)*100):null),cats:TCATS.map(c=>[c,pa.reduce((s,d)=>s+cn(d,c),0)])}}
 const w0=per==='Minggu'?ws:monday(now),W1=wsum(w0),W0=wsum(add(w0,-7)),diff=W1.tp-W0.tp,cs=[...W1.cats].sort((a,b)=>b[1]-a[1])
 const bi=W1.pc.reduce((b,v,i)=>v!==null&&(b<0||v>W1.pc[b])?i:b,-1),wi=W1.pc.reduce((b,v,i)=>v!==null&&(b<0||v<W1.pc[b])?i:b,-1)
 const advice=W1.tp<50?'Coba kurangi jumlah kegiatan atau pindahkan ke waktu yang lebih longgar.':W1.tp>=80?'Ritme sangat baik, pertahankan.':'Sedikit lagi. Beri perhatian pada kategori yang paling jarang dikerjakan.'
 const cmo=new Date(now.getFullYear(),now.getMonth()+cm,1)
 const fn=db.notes.filter(n=>TF[tp](n.type||'')&&(!q.trim()||((n.content||'')+' '+(n.type||'')+' '+n.date).toLowerCase().includes(q.trim().toLowerCase()))&&(!df||n.date>=df)&&(!dt||n.date<=dt))
 const exp=async k=>{const sub=`${fn.length} catatan${q.trim()?` · kata kunci “${q.trim()}”`:''}${tp!=='Semua'?` · jenis ${tp}`:''}${df||dt?` · ${df||'…'} s/d ${dt||'…'}`:''} · diekspor ${iso(now)}`;setEm('Memproses…');try{if(k==='docx'){await toDocx(fn,sub);setEm('✅ File DOCX diunduh.')}else setEm(toPdf(fn,sub)?'Jendela cetak dibuka: pilih “Simpan sebagai PDF”.':'Popup diblokir. Izinkan popup lalu coba lagi.')}catch(e){setEm('❌ '+e.message)}}
 const save=async e=>{e.preventDefault();if(await run(()=>api.addNote({type,content:text,date:iso(now)})))setText('')}
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2"><div className="mb-3 flex flex-wrap gap-2">{['Hari','Minggu','Bulan','Tahun'].map(p=><button key={p} className={p===per?'btn':'tab'} onClick={()=>{setPer(p);setOff(0)}}>{p}</button>)}</div>
   <div className="mb-3 flex items-center justify-between"><button className="tab" onClick={()=>setOff(off-1)}>←</button><span className="flex flex-col items-center gap-1"><b>{title}</b>{per==='Hari'&&<input type="date" className="inp !w-auto" max={iso(now)} value={iso(range[0])} onChange={e=>e.target.value&&setOff(Math.round((new Date(e.target.value+'T00:00')-new Date(iso(now)+'T00:00'))/864e5))}/>}</span><button className="tab" disabled={off>=0} onClick={()=>setOff(off+1)}>→</button></div>
   <div className="grid grid-cols-4 text-center">{[['Streak',streak+' hr'],['Target',pct(tot,of)],['Jadwal',pct(an,pn)],['Hari tuntas',`${full}/${act}`]].map(([a,b])=><div key={a}><b className="text-xl text-blue-400">{b}</b><p className="text-xs">{a}</p></div>)}</div></section>
  <section className="card md:col-span-2"><h2 className="mb-2 font-bold">Tren {per==='Hari'?'14 hari terakhir':per==='Minggu'?'pekan':per==='Bulan'?'bulan':'tahun'}</h2><Trend pts={pts}/><p className="mt-1 flex gap-4 text-xs"><span className="text-blue-400">● Target</span><span className="text-emerald-400">● Jadwal</span></p></section>
  <section className="card"><h2 className="mb-1 font-bold">Ringkasan pekan</h2><p className="mb-2 text-xs text-slate-400">{iso(w0)} s/d {iso(add(w0,6))}</p>
   {W1.n===0?<p className="text-sm text-slate-500">Belum ada data pekan ini.</p>:<ul className="space-y-1 text-sm"><li>🎯 Capaian target <b className="text-blue-300">{W1.tp}%</b>{W0.n>0&&` (${diff>=0?'naik':'turun'} ${Math.abs(diff)} poin dari pekan sebelumnya)`}</li>
    <li>🗓️ Jadwal selesai <b className="text-emerald-300">{W1.jp}%</b> · {W1.full} hari tuntas dari {W1.n} hari</li>
    {bi>=0&&wi>=0&&bi!==wi&&<li>📅 Terbaik: {DAYS[bi]} ({W1.pc[bi]}%) · Terlemah: {DAYS[wi]} ({W1.pc[wi]}%)</li>}
    {cs[0][1]>0&&<li>🏷️ Paling banyak: {TLABEL[cs[0][0]]||cs[0][0]} ({cs[0][1]}) · Paling sedikit: {TLABEL[cs[cs.length-1][0]]||cs[cs.length-1][0]} ({cs[cs.length-1][1]})</li>}<li>💡 {advice}</li></ul>}</section>
  <section className="card"><h2 className="mb-2 font-bold">Kalender capaian</h2><div className="mb-2 flex items-center justify-between"><button className="tab" onClick={()=>setCm(cm-1)}>←</button><b>{MON[cmo.getMonth()]} {cmo.getFullYear()}</b><button className="tab" disabled={cm>=0} onClick={()=>setCm(cm+1)}>→</button></div>
   <Cal y={cmo.getFullYear()} m={cmo.getMonth()} T={T} G={G} now={now} onPick={d=>{setPer('Hari');setOff(Math.round((new Date(iso(d)+'T00:00')-new Date(iso(now)+'T00:00'))/864e5))}}/>
   <p className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-slate-500">Rendah<i className="h-3 w-3 rounded bg-slate-800"/><i className="h-3 w-3 rounded bg-blue-900"/><i className="h-3 w-3 rounded bg-blue-700"/><i className="h-3 w-3 rounded bg-blue-500"/><i className="h-3 w-3 rounded bg-sky-300"/>Tuntas · klik tanggal untuk rincian</p></section>
  <section className="card"><h2 className="mb-2 font-bold">Target & jadwal per {per==='Hari'?'hari':per==='Tahun'?'bulan':'hari'}</h2>{per==='Hari'?<><Bar label="Target harian" n={T(range[0])} of={G(range[0])}/><Bar label="Jadwal hari ini" n={A(range[0])} of={Pl(range[0])}/></>:rows.map(([l,n,o,a,p])=><div key={l} className="mb-3 border-b border-slate-800/60 pb-2"><p className="mb-1 text-xs font-semibold text-slate-300">{l}</p><Bar label="Target" n={n} of={o}/><Bar label="Jadwal" n={a} of={p}/></div>)}</section>
  <section className="card"><h2 className="mb-2 font-bold">Selesai per kategori</h2>{Object.keys(CATS).map(c=><p key={c} className="flex justify-between text-sm"><span>{CATS[c]} {TLABEL[c]||c}</span><b>{cat(c)}</b></p>)}
   {per==='Hari'&&<div className="mt-3">{dayChecks.map(c=><p key={c.id} className="py-1 text-sm">✓ {c.title}</p>)}{!dayChecks.length&&<p className="text-xs text-slate-500">Rincian kegiatan tersedia untuk 120 hari terakhir.</p>}{db.notes.filter(n=>n.date===iso(range[0])).map(n=><div key={n.id} className="mt-2 rounded-lg bg-[#070c1a] p-2 text-sm"><b className="text-xs text-blue-300">{n.type}</b><p className="whitespace-pre-wrap">{n.content}</p></div>)}</div>}</section>
  <Daily date={iso(now)} db={db} api={api} run={run}/>
  <section className="card md:col-span-2"><h2 className="mb-2 font-bold">Riwayat catatan harian</h2>
   <div className="mb-3 grid gap-2 md:grid-cols-4"><input className="inp md:col-span-2" placeholder="🔎 Cari kata di catatan dan jurnal…" value={q} onChange={e=>setQ(e.target.value)}/><select className="inp" value={tp} onChange={e=>setTp(e.target.value)}>{Object.keys(TF).map(k=><option key={k}>{k}</option>)}</select>
    <div className="flex gap-1"><input type="date" className="inp" title="Dari tanggal" value={df} onChange={e=>setDf(e.target.value)}/><input type="date" className="inp" title="Sampai tanggal" value={dt} onChange={e=>setDt(e.target.value)}/></div></div>
   <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-400"><span>{fn.length} catatan ditemukan</span><button className="tab" disabled={!fn.length} onClick={()=>exp('docx')}>⬇ DOCX</button><button className="tab" disabled={!fn.length} onClick={()=>exp('pdf')}>🖨 PDF</button>{(q||df||dt||tp!=='Semua')&&<button className="tab" onClick={()=>{setQ('');setTp('Semua');setDf('');setDt('')}}>Reset filter</button>}{em&&<span className="text-blue-300">{em}</span>}</div>
   <Diary notes={fn} open={!!q.trim()} run={run} api={api}/></section>
  <section className="card md:col-span-2"><h2 className="mb-2 font-bold">Riwayat aktivitas</h2><Hist db={db}/></section>
 </div>
}
