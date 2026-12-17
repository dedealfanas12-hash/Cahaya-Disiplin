import {useEffect,useState,useCallback} from 'react'
import {sb,iso,monday,SEED} from './lib'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Schedule from './pages/Schedule'
import Modules from './pages/Modules'
import Review from './pages/Review'

async function all(table,order){let out=[];for(let i=0;;i+=1000){const {data,error}=await sb.from(table).select('*').order(order).order('id').range(i,i+999);if(error)throw error;out.push(...data);if(data.length<1000)return out}}

export default function App(){
 const [user,setUser]=useState(),[db,setDb]=useState(),[page,setPage]=useState('Beranda'),[cat,setCat]=useState('Spiritual'),[err,setErr]=useState('')
 useEffect(()=>{if(!sb)return;sb.auth.getSession().then(({data})=>setUser(data.session?.user??null));const {data}=sb.auth.onAuthStateChange((_,s)=>{setUser(s?.user??null);if(!s)setDb()});return()=>data.subscription.unsubscribe()},[])
 const load=useCallback(async()=>{try{
  const [activities,checks,notes]=await Promise.all([all('activities','start_time'),all('checks','date'),all('notes','created_at')])
  let {data:s,error}=await sb.from('settings').select('*').maybeSingle();if(error)throw error
  if(!s){const r=await sb.from('settings').upsert({anchor:iso(monday(new Date()))}).select().single();if(r.error)throw r.error;s=r.data}
  setDb({activities,checks,notes:notes.reverse(),anchor:s.anchor});setErr('')
 }catch(e){setErr(e.message)}},[])
 useEffect(()=>{if(!user?.id)return;load();window.addEventListener('focus',load);return()=>window.removeEventListener('focus',load)},[user?.id,load])
 const run=async q=>{const {error}=await q;if(error){setErr(error.message);return false}await load();return true}
 if(!sb)return <p className="p-8">Isi file .env (lihat README), lalu jalankan ulang.</p>
 if(user===undefined)return <p className="p-8">Memuat…</p>
 if(!user)return <Auth/>
 if(!db)return <p className="p-8">{err||'Memuat data…'}</p>
 const toggle=(date,item,title,category)=>{const c=db.checks.find(c=>c.date===date&&c.item===item);return run(c?sb.from('checks').delete().eq('id',c.id):sb.from('checks').upsert({date,item,title,category},{onConflict:'user_id,date,item'}))}
 const p={db,run,toggle,setPage,cat,setCat,seed:()=>run(sb.from('activities').insert(SEED))}
 const Page={Beranda:Home,Jadwal:Schedule,Modul:Modules,Evaluasi:Review}[page]
 return <div className="mx-auto max-w-5xl p-4 pb-24">
  <header className="mb-4 flex items-center justify-between"><b className="text-lg text-blue-400">◆ Life Planner</b><button className="tab" onClick={()=>sb.auth.signOut()}>Keluar</button></header>
  <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-blue-900/50 bg-[#080e1e] p-2 md:static md:mb-4 md:justify-start md:gap-2 md:border-0 md:bg-transparent">{['Beranda','Jadwal','Modul','Evaluasi'].map(n=><button key={n} onClick={()=>setPage(n)} className={page===n?'btn':'tab'}>{n}</button>)}</nav>
  {err&&<p className="card mb-3 text-red-300">{err}</p>}
  <Page {...p}/>
 </div>
}
