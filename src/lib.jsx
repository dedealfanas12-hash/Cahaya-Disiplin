export const DAYS=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']
export const CATS={Spiritual:'🕌',Kesehatan:'💪',Intelektual:'📚','AI & Teknologi':'🤖',Finansial:'📈',Kerja:'💼',Rutinitas:'🏠'}
export const TARGETS=['Ibadah malam, Subuh, dzikir & Al-Qur’an','Meditasi / latihan pernapasan','Olahraga sesuai jadwal','Membaca buku & mencatat ide','Belajar bahasa Inggris','Belajar bahasa Mandarin','Belajar AI/teknologi/saham/kripto','Evaluasi singkat sebelum tidur']
export const ROTATION=[['AI Dasar & Prompting','AI & Teknologi'],['Saham & Investasi','Finansial'],['AI & Produktivitas','AI & Teknologi'],['Kripto & Blockchain','Finansial'],['Teknologi & Coding','AI & Teknologi'],['Saham & Kripto: risiko','Finansial'],['Evaluasi Mingguan','Intelektual']]
export const SPORT=['Kekuatan seluruh tubuh','Kardio ringan & fleksibilitas','Kelincahan & kecepatan','Kekuatan & Farmer Carry','Pemulihan aktif & mobilitas','Jalan cepat / lari ringan','Istirahat']
export const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
export const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x}
export const dayIdx=d=>(d.getDay()+6)%7
export const monday=d=>add(d,-dayIdx(d))
export const weekOf=(d,anchor)=>{const n=Math.round((monday(d)-monday(new Date(anchor+'T00:00')))/6048e5);return Math.abs(n%2)+1}
export const forDay=(acts,d,week)=>acts.filter(a=>a.week===week&&(a.day===null||a.day===dayIdx(d))).sort((a,b)=>(a.start_time||'99').localeCompare(b.start_time||'99'))
const parse=(s,cat)=>s.split(';').map(x=>{const [t,title,c]=x.split('|');const [start_time,end_time]=t.split('-');return{start_time,end_time,title,category:c||cat}})
const pagi=parse('03:00-03:10|Bangun, minum air, persiapan;03:10-03:45|Salat Tahajud|Spiritual;03:45-04:00|Dzikir dan doa|Spiritual;04:00-04:30|Menunggu Subuh|Spiritual;04:30-05:15|Salat Subuh & membaca Al-Qur’an|Spiritual;05:15-05:30|Meditasi & pernapasan|Kesehatan;05:30-06:15|Olahraga|Kesehatan;06:15-06:40|Mandi & sarapan;06:40-07:00|Membaca buku|Intelektual;07:00-07:20|Bahasa Inggris|Intelektual;07:20-07:40|Bahasa Mandarin|Intelektual;07:40-07:45|Persiapan akhir','Rutinitas')
const w1=parse('07:45-08:00|Perjalanan ke kerja;08:00-11:00|Bekerja|Kerja;11:00-11:15|Perjalanan pulang;11:15-11:40|Bersih-bersih;11:40-12:10|Salat Zuhur|Spiritual;12:10-12:40|Makan siang;12:40-13:40|Tidur siang|Kesehatan;13:40-14:20|Belajar sesuai rotasi|AI & Teknologi;14:20-14:45|Istirahat;14:45-15:00|Persiapan kerja;15:00-15:15|Perjalanan ke kerja;15:15-16:00|Waktu cadangan;16:00-22:00|Bekerja|Kerja;22:00-22:15|Perjalanan pulang;22:15-22:35|Bersih-bersih;22:35-23:00|Waktu tenang;23:00-03:00|Tidur|Kesehatan','Rutinitas')
const w2=parse('07:45-08:30|Persiapan & cadangan;08:30-09:00|Perjalanan kerja;09:00-13:00|Bekerja (jeda Zuhur)|Kerja;13:00-13:30|Makan siang;13:30-14:30|Tidur siang|Kesehatan;14:30-15:00|Persiapan kerja;15:00-20:00|Bekerja|Kerja;20:00-20:15|Perjalanan pulang;20:15-20:45|Makan & bersih-bersih;20:45-21:15|Salat Isya & ibadah|Spiritual;21:15-21:30|Evaluasi harian;21:30-22:00|Belajar sesuai rotasi|AI & Teknologi;22:00-22:30|Waktu tenang;22:30-23:00|Persiapan tidur;23:00-03:00|Tidur|Kesehatan','Rutinitas')
export const SEED=[[1,w1],[2,w2]].flatMap(([week,w])=>[...pagi,...w].map(a=>({...a,week,day:null})))
const W=s=>s.split(';').map(x=>x.split('|'))
export const WORKOUT=[
{title:'Kekuatan Seluruh Tubuh',note:'Lakukan 2–3 set, istirahat 45–90 detik.',items:W('Squat|12 kali;Push-Up|8–12 kali;Glute Bridge|15 kali;Reverse Lunge|10 kali/kaki;Bird Dog|10 kali/sisi;Plank|20–30 detik')},
{title:'Kardio Ringan & Fleksibilitas',note:'Lakukan sesuai durasi, jaga napas tetap stabil.',items:W('Jalan di Tempat|3 menit;Marching Knee Raise|2 menit;Jumping Jack (low impact)|2 menit;Step Touch|2 menit;Jalan Cepat di Tempat|5 menit;Peregangan Hamstring|30 detik/kaki')},
{title:'Kelincahan & Kecepatan',note:'Ulangi 3 putaran, istirahat 60–90 detik.',items:W('High Knees|20 detik;Quick Feet|20 detik;Lateral Shuffle|20 detik;Skater Step|10 kali/sisi;Mountain Climber|20 detik;Sprint di Tempat|15 detik')},
{title:'Kekuatan & Farmer Carry',note:'Lakukan 2–3 set.',items:W('Squat|12 kali;Incline Push-Up|10 kali;Backpack Row|12 kali;Hip Hinge|12 kali;Calf Raise|15 kali;Farmer Carry|30–45 detik')},
{title:'Pemulihan Aktif & Mobilitas',note:'Lakukan perlahan, fokus pada peregangan.',items:W('Cat-Cow|10 kali;Child’s Pose|45 detik;Butterfly Stretch|45 detik;Hip Flexor Stretch|30 detik/sisi;Hamstring Stretch|30 detik/sisi;Shoulder Mobility|10 kali')},
{title:'Daya Tahan',note:'Lakukan dengan ritme nyaman.',items:W('Jalan Santai|5 menit;Jalan Cepat|10 menit;Jogging Ringan|10 menit;Jalan Santai|5 menit;Peregangan|5 menit')},
{title:'Istirahat',note:'Manfaatkan hari ini untuk memulihkan energi.',items:W('Jalan santai (opsional)|ringan;Peregangan ringan|ringan;Aktivitas santai|bebas;Pemulihan tubuh|istirahat')}]
export const PROGRAM=W('Hari 1–7|Adaptasi, 2 set latihan;Hari 8–14|Tambah 2–3 set jika siap;Hari 15–21|Tingkatkan repetisi;Hari 22–28|Pertahankan teknik & intensitas;Hari 29|Latihan ringan & evaluasi;Hari 30|Evaluasi hasil')
export const TIPS=['Minum air sebelum, selama, dan setelah latihan','Gunakan pakaian yang nyaman','Fokus pada teknik, bukan kecepatan','Istirahat cukup (7–8 jam)']
export const tally=(date,l,goal,x)=>({date,goal:goal??8,...x,total:l.length,targets:l.filter(c=>c.category==='Target').length,byCat:l.reduce((m,c)=>(m[c.category]=(m[c.category]||0)+1,m),{})})
export const TCATS=['Spiritual','Kesehatan','Intelektual','AI & Teknologi','Finansial']
export const TLABEL={Spiritual:'Spiritual',Kesehatan:'Kesehatan',Intelektual:'Membaca & Bahasa','AI & Teknologi':'AI & Teknologi',Finansial:'Finansial'}
export const dayItems=(acts,d,w)=>forDay(acts,d,w).map(a=>/rotasi/i.test(a.title)?{...a,raw:a.title,tcat:(r=>TCATS.includes(r)?r:TCATS[2])(ROTATION[dayIdx(d)][1]),title:'Belajar: '+ROTATION[dayIdx(d)][0]}:{...a,raw:a.title,tcat:a.category})
export const itemsOf=(a,d,w)=>dayItems(a,d,w).filter(x=>TCATS.includes(x.tcat))
export const tm=a=>a.start_time?(a.end_time?`${a.start_time}–${a.end_time}`:a.start_time):'Kapan saja'
export const SUBS=[{id:'AI & Teknologi',name:'AI & Teknologi',icon:'🤖'},{id:'Finansial',name:'Finansial',icon:'📈'},{id:'Intelektual',name:'Membaca & Bahasa',icon:'📚'}]
const DEF=SUBS.map(x=>({...x}))
export const applySubs=v=>{const s=v&&v.length?v:DEF;SUBS.length=0;SUBS.push(...s);TCATS.length=0;TCATS.push('Spiritual','Kesehatan',...s.map(x=>x.id))
 Object.keys(TLABEL).forEach(k=>delete TLABEL[k]);Object.keys(CATS).forEach(k=>delete CATS[k])
 Object.assign(TLABEL,{Spiritual:'Spiritual',Kesehatan:'Kesehatan'});Object.assign(CATS,{Spiritual:'🕌',Kesehatan:'💪'});s.forEach(x=>{TLABEL[x.id]=x.name;CATS[x.id]=x.icon||'📘'});CATS.Kerja='💼';CATS.Rutinitas='🏠'}
export const PHASES=[[1,7,2,'Adaptasi','Fokus teknik, 2 set latihan.'],[8,14,3,'Tambah set','Tambah menjadi 3 set jika terasa siap; tetap 2 set bila masih berat.'],[15,21,3,'Tingkatkan repetisi','Tambah sekitar 2 ulangan atau 5 detik per gerakan.'],[22,28,3,'Pertahankan teknik & intensitas','Jaga teknik dan intensitas yang sama.'],[29,29,1,'Latihan ringan & evaluasi','Latihan ringan 1 set sambil menilai kemajuan.'],[30,30,1,'Evaluasi hasil','Evaluasi hasil 30 hari Anda.']]
export const progInfo=(start,now=new Date())=>{if(!start)return null;const day=Math.floor((new Date(iso(now)+'T00:00')-new Date(start+'T00:00'))/864e5)+1,i=PHASES.findIndex(p=>day>=p[0]&&day<=p[1]);return{day,i,ph:PHASES[i]||null,done:day>30,wait:day<1}}
