const fmt=d=>new Date(d+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const group=notes=>{const m={};notes.forEach(n=>(m[n.date]=m[n.date]||[]).push(n));return Object.keys(m).sort().map(d=>[d,m[d].sort((a,b)=>(a.type||'').localeCompare(b.type||''))])}
const esc=s=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
export const toDocx=async(notes,sub)=>{
 const {Document,Packer,Paragraph,TextRun,HeadingLevel}=await import('docx')
 const kids=[new Paragraph({text:'Jurnal & Catatan · Life Planner',heading:HeadingLevel.TITLE}),new Paragraph({children:[new TextRun({text:sub,italics:true,color:'666666'})]})]
 for(const [d,l] of group(notes)){kids.push(new Paragraph({text:fmt(d),heading:HeadingLevel.HEADING_1,spacing:{before:300}}))
  for(const n of l){kids.push(new Paragraph({children:[new TextRun({text:n.type||'Catatan',bold:true,color:'1D4ED8'})],spacing:{before:120}}));String(n.content||'').split('\n').forEach(t=>kids.push(new Paragraph({text:t})))}}
 const blob=await Packer.toBlob(new Document({sections:[{children:kids}]})),a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=`jurnal-catatan-${new Date().toISOString().slice(0,10)}.docx`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
export const toPdf=(notes,sub)=>{
 const w=window.open('','_blank');if(!w)return false
 w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jurnal &amp; Catatan</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px;color:#111;line-height:1.5}h1{font-size:22px}h2{font-size:16px;border-bottom:1px solid #ccc;padding-bottom:4px;margin-top:24px}.t{font-weight:700;color:#1d4ed8;margin-top:10px}p{white-space:pre-wrap;margin:2px 0}.s{color:#666;font-size:13px}button{position:fixed;top:8px;right:8px;padding:8px 12px}@media print{button{display:none}}</style></head><body><button onclick="print()">Cetak / Simpan PDF</button><h1>Jurnal &amp; Catatan · Life Planner</h1><p class="s">${esc(sub)}</p>${group(notes).map(([d,l])=>`<h2>${esc(fmt(d))}</h2>${l.map(n=>`<div class="t">${esc(n.type||'Catatan')}</div><p>${esc(n.content)}</p>`).join('')}`).join('')}<script>onload=function(){setTimeout(function(){print()},400)}</script></body></html>`)
 w.document.close();return true}
