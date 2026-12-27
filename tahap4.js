const LATIH=[["Vokal",0,20],["Cengkok",1,20],["Penghayatan",2,15],["Improvisasi",3,20],["Panggung",4,20],["Pernapasan","napas",10],["Mental","mental",10],["Istirahat","istirahat",-30]];
const NADA=["Rendah","Sedang","Tinggi"];

function st(){
  const k=data.k;
  ["energi","sesi","gl","gt","hemat","tenang","kons"].forEach(x=>k[x]=k[x]||{});
  if(k.dana===undefined){k.dana=500;k.acara=null}
  return k;
}
const energi=id=>st().energi[id]??100;
const pakai=(id,n)=>st().energi[id]=Math.max(0,Math.min(100,energi(id)-n));
const nadaCocok=p=>p.vokalKhas==="Suara tinggi"?2:/lembut|Serak/.test(p.vokalKhas)?0:1;
const naik=(p,a,min,maks)=>p[ASPEK[a]]=Math.min(100,p[ASPEK[a]]+(min+Math.random()*(maks-min))*(p[ASPEK[a]]>85?.5:1));
const segar=()=>{simpan();tampil()};

function latih(id,i){
  const k=st(), [,jenis,biaya]=LATIH[i];
  if((k.sesi[id]||0)>=3)return;
  k.sesi[id]=(k.sesi[id]||0)+1;
  pakai(id,biaya>0&&k.hemat[id]?biaya/2:biaya);
  if(typeof jenis==="number")naik(data.peserta[id],jenis,.5,1.5);
  if(jenis==="napas")k.hemat[id]=true;
  if(jenis==="mental")k.tenang[id]=true;
  segar();
}
function gladiLagu(id){const k=st();if(k.gl[id])return;k.gl[id]=true;pakai(id,15);segar()}
function gladiTampil(id,n){const k=st();if(k.gt[id]===undefined)pakai(id,5);k.gt[id]=n;segar()}
function konservatori(id,a){
  const k=st();if(k.kons[id]===k.t)return;
  k.kons[id]=k.t;naik(data.peserta[id],a,1,3);segar();
}
function otomatis(){
  const k=st();
  k.grup[k.ep].forEach(id=>{
    const p=data.peserta[id];
    const lemah=ASPEK.map((a,i)=>i).sort((x,y)=>p[ASPEK[x]]-p[ASPEK[y]])[0];
    konservatori(id,lemah);
    while((k.sesi[id]||0)<2)latih(id,lemah);
    gladiLagu(id);gladiTampil(id,nadaCocok(p));
  });
}

function aturGrupWc(){
  if(!data||!data.k)return;
  const k=data.k;
  BABAK[4][1]=k.wc?5:4;
  if(k.t===4&&k.ep===0&&!k.buka&&k.grup.length!==BABAK[4][1])k.grup=susun(k.grup.flat(),BABAK[4][1]);
}
function ubahWc(){data.k.wc=!data.k.wc;aturGrupWc();segar()}

penampilan=function(){
  const k=st();
  if(k.t>=BABAK.length||k.buka)return;
  aturGrupWc();
  const aspek=BABAK[k.t][3];
  k.buka=k.grup[k.ep].map(id=>{
    const p=data.peserta[id], c={...p};
    p.kuasa=p.kuasa||{};
    if(p.kuasa[k.t]===undefined)p.kuasa[k.t]=acak(-5,5);
    const kuasa=Math.min(5,p.kuasa[k.t]+(k.gl[id]?2:0));
    ASPEK.forEach((a,i)=>{if(aspek<0||aspek===i)c[a]+=kuasa});
    if(k.gt[id]!==undefined)c.vokal+=k.gt[id]===nadaCocok(p)?2:-2;
    const tambah=(k.tenang[id]?2:0)+(k.gt[id]!==undefined?1:0)-(energi(id)<40?4:0);
    ASPEK.forEach(a=>c[a]+=tambah);
    nilai(c);
    const selisih=rata(ASPEK.map(a=>c[a]))-(55+7*c.level);
    if(k.gl[id]&&selisih<0)c.juri.forEach(j=>j.total=batas(j.total-selisih*.15));
    const hasil=kuasa>=2?"Tantangan sukses!":kuasa<=-2?"Tantangan belum berhasil.":"Tantangan cukup baik.";
    return {id,juri:c.juri,skor:rata(c.juri.map(j=>j.total)),vokal:c.vokal,hasil};
  });
  segar();
};

const umumkanLama=umumkan;
umumkan=function(){
  const k=st();
  if(!k.buka)return;
  const t=k.t, mutu=rata(k.buka.map(x=>x.skor)), pop=rata(k.buka.map(x=>data.peserta[x.id].pop));
  umumkanLama();
  const rating=2+mutu/40+pop/100, masuk=Math.round(rating*25);
  k.dana+=masuk-100;
  k.acara={rating,penonton:rating*2,masuk};
  k.sesi={};k.gl={};k.gt={};k.hemat={};k.tenang={};
  if(k.t!==t){
    k.energi={};
    if(t===4&&k.wc){
      const calon=data.peserta.filter(p=>p.status.includes("Tersenggol")).map(p=>{const c={...p};nilai(c);return c}).sort((a,b)=>b.skor-a.skor)[0];
      data.peserta[calon.id].status="Golden Ticket";
      k.grup.slice().sort((a,b)=>a.length-b.length)[0].push(calon.id);
      k.wcNama=calon.nama;
    }
    aturGrupWc();
  }
  segar();
};

function halamanLatihan(){
  if(!data||!data.k)return `<div class="card">Mulai kompetisi dulu.</div>`;
  const k=st(), a=k.acara;
  let isi=`<h2>Acara</h2><div class="card">Dana: <b>Rp${k.dana} juta</b>${a?`<br><small>Rating ${a.rating.toFixed(1)} · ${a.penonton.toFixed(1)} juta penonton · Pemasukan Rp${a.masuk} juta · Biaya Rp100 juta</small>`:""}
  <br>Wildcard: ${k.wc?"AKTIF":"mati"} ${k.t<4||(k.t===4&&k.ep===0&&!k.buka)?`<button onclick="ubahWc()">Ubah</button>`:""}${k.wcNama?`<br>Kembali lewat wildcard: <b>${k.wcNama}</b>`:""}</div>`;
  if(k.t>=BABAK.length||k.buka)return isi+`<div class="card">Latihan ditutup.</div>`;
  isi+=`<h2>TOP ${BABAK[k.t][0]} · Latihan Grup ${k.ep+1}</h2><button class="alt" onclick="otomatis()">Latihan Otomatis</button>`;
  return isi+k.grup[k.ep].map(id=>{
    const p=data.peserta[id], e=energi(id), siap=(k.gl[id]?1:0)+(k.gt[id]!==undefined?1:0);
    return `<div class="card"><b>${p.nama}</b> · Energi ${Math.round(e)}<br><small>${p.vokalKhas} · Sesi ${k.sesi[id]||0}/3 · ${siap===2&&e>=40?"Siap":siap?"Cukup":"Kurang siap"}</small><br>
    <small>${ASPEK.map((x,i)=>NAMA_ASPEK[i]+" "+p[x].toFixed(1)).join(" · ")}</small><br>
    ${LATIH.map((l,i)=>`<button onclick="latih(${id},${i})">${l[0]}</button>`).join("")}<br>
    <button class="alt" onclick="gladiLagu(${id})">Gladi lagu ${k.gl[id]?"✓":""}</button><br>
    <small>Gladi sebelum tampil, pilih nada:</small><br>
    ${NADA.map((n,i)=>`<button onclick="gladiTampil(${id},${i})">${n} ${k.gt[id]===i?"✓":""}</button>`).join("")}<br>
    <small>Konservatori (1 kali per babak):</small><br>
    ${k.kons[id]===k.t?"Sudah ikut ✓":NAMA_ASPEK.map((n,i)=>`<button onclick="konservatori(${id},${i})">${n}</button>`).join("")}</div>`;
  }).join("");
}

const tombolLatihan=document.createElement("button");
tombolLatihan.textContent="Latihan";
tombolLatihan.onclick=()=>buka("latihan");
document.querySelector("nav").appendChild(tombolLatihan);
document.querySelectorAll("nav button").forEach(b=>{b.style.fontSize="11px";b.style.padding="10px 0"});

const tampilTahap3=tampil;
tampil=function(){
  aturGrupWc();
  if(halaman==="latihan")document.getElementById("app").innerHTML=halamanLatihan();
  else tampilTahap3();
};
