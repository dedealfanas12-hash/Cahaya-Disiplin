const open=()=>new Promise((res,rej)=>{const r=indexedDB.open('planner-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})
const tx=async(m,f)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})}
export const putFile=(k,file)=>tx('readwrite',s=>s.put(file,k))
export const getFile=k=>tx('readonly',s=>s.get(k))
export const delFile=k=>tx('readwrite',s=>s.delete(k))
