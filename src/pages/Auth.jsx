import {useState} from 'react'
import {createUserWithEmailAndPassword,signInWithEmailAndPassword} from 'firebase/auth'
import {auth} from '../firebase'
export default function Auth(){
 const [f,setF]=useState({email:'',password:''}),[reg,setReg]=useState(false),[msg,setMsg]=useState('')
 const submit=async e=>{e.preventDefault();setMsg('Memproses…');try{await(reg?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,f.email,f.password);setMsg('')}catch(x){setMsg(x.code==='auth/invalid-credential'?'Email atau password salah.':x.message)}}
 return <form onSubmit={submit} className="card mx-auto mt-24 max-w-sm space-y-3"><h1 className="text-xl font-bold">{reg?'Daftar':'Masuk'} · Life Planner</h1>
  {['email','password'].map(k=><input key={k} className="inp" type={k} placeholder={k} required minLength={k==='password'?6:undefined} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
  <button className="btn w-full">{reg?'Daftar':'Masuk'}</button><button type="button" className="tab w-full" onClick={()=>setReg(!reg)}>{reg?'Sudah punya akun':'Buat akun baru'}</button><p className="text-sm text-blue-300">{msg}</p></form>
}
