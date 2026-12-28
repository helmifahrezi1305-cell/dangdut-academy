document.head.insertAdjacentHTML("beforeend",`<style>
#panggung{position:fixed;inset:0;z-index:9;background:radial-gradient(#4a1d70,#0d0518);display:none;flex-direction:column;padding:16px;text-align:center}
#layar{flex:1;overflow:auto;display:flex;flex-direction:column;justify-content:safe center;font-size:20px}
.efek{animation:muncul .5s ease-out}
.besar{font-size:110px;font-weight:900;color:#f5c542}
@keyframes muncul{from{opacity:0;transform:scale(2)}to{opacity:1;transform:scale(1)}}
</style>`);
document.body.insertAdjacentHTML("beforeend",`<div id="panggung"><div id="layar"></div><div>
<button onclick="jalan()">MULAI</button><button onclick="jeda()">JEDA</button><button onclick="jalan()">LANJUTKAN</button>
<button onclick="ulangi()">ULANGI</button><button onclick="lewati()">SKIP</button><button onclick="akhiri()">TAMPILKAN HASIL</button>
<button class="alt" onclick="tutup()">TUTUP</button></div></div>`);

let bingkai=[], posisi=0, waktu=null, aktif=false;
const el=id=>document.getElementById(id);
function gambar(){el("layar").innerHTML=`<div class="efek">${bingkai[posisi].isi}</div>`}
function jeda(){clearTimeout(waktu);aktif=false}
function langkah(){
  waktu=setTimeout(()=>{
    if(posisi>=bingkai.length-1){aktif=false;return}
    posisi++;gambar();langkah();
  },bingkai[posisi].ms);
}
function jalan(){if(aktif)return;aktif=true;langkah()}
function ulangi(){jeda();posisi=0;gambar();jalan()}
function akhiri(){jeda();posisi=bingkai.length-1;gambar()}
function lewati(){
  const lanjut=bingkai.findIndex((b,i)=>i>posisi&&b.awal);
  const dulu=aktif;jeda();posisi=lanjut<0?bingkai.length-1:lanjut;gambar();if(dulu)jalan();
}
function tutup(){jeda();el("panggung").style.display="none"}
function buat(daftar){jeda();bingkai=daftar;posisi=0;el("panggung").style.display="flex";gambar()}

const f=(isi,ms=2000,awal=false)=>({isi,ms,awal});
const hitung=()=>[5,4,3,2,1].map(n=>f(`<div class="besar">${n}</div>`,1000));
const identitas=id=>{const p=data.peserta[id];return `<b>No. ${String(p.no||id+1).padStart(3,"0")} ${p.nama}</b><br><small>${p.kota}${p.coach===undefined?"":" · Team "+COACH[p.coach]}</small>`};

function adegan(r){
  const n=BABAK[r.t][0], semua=r.hasil.map(h=>h.id), lolos=semua.filter(id=>id!==r.keluar);
  const judul=`<h2>TOP ${n} · Grup ${r.ep+1}</h2>`;
  const awal=[f(judul,2000,true),f(judul+semua.map(identitas).join("<p></p>"),4000),f(judul+"<h2>MENUNGGU HASIL</h2>",2000),...hitung()];
  if(n===3)return [...awal,f(`<h2 class="no">JUARA 3</h2>${identitas(r.keluar)}`,4000),f(`<h2 class="ok">GRAND FINAL</h2>${lolos.map(identitas).join("<p></p>")}`,4000)];
  return [...awal,...lolos.map(id=>f(judul+identitas(id)+`<h2 class="ok">LOLOS</h2>`,1500)),
    f(judul+identitas(r.keluar)+`<h2 class="no">TERSENGGOL</h2>`,3500),
    f(judul+lolos.map(id=>nm(id)+" · LOLOS").join("<br>")+`<p class="no">${nm(r.keluar)} · TERSENGGOL</p>`,3000)];
}
function tontonTerakhir(){
  const semua=data.k.riwayat.filter(r=>!r.tunda), akhir=semua[semua.length-1];
  if(!akhir)return;
  buat((banyakMalam(BABAK[akhir.t][0])?semua.filter(r=>r.t===akhir.t):[akhir]).flatMap(adegan));
}

let simulasi=false;
const umumkanTahap10=umumkan;
umumkan=function(){
  const k=data.k;
  if(!k||!k.buka)return;
  umumkanTahap10();
  const r=k.riwayat[k.riwayat.length-1];
  if(!simulasi&&!r.tunda)tontonTerakhir();
};
const simulasiLama=simulasiBabak;
simulasiBabak=function(){simulasi=true;try{simulasiLama()}finally{simulasi=false}};

const nominal=()=>data.nominal||[300,150,75];
function acaraHadiah(){
  const k=data.k;
  if(!k.hadiah){
    const tiga=data.peserta.find(p=>p.status.startsWith("Juara 3"));
    const id=[k.gf.akhir[0].id,k.gf.akhir[1].id,tiga.id];
    k.hadiah={tanggal:new Date().toLocaleDateString("id"),daftar:id.map((x,i)=>({id:x,juta:nominal()[i]}))};
    simpan();tampil();
  }
  const d=k.hadiah.daftar, judul="<h1>ACARA PEMBAGIAN HADIAH</h1>";
  buat([f(judul,2500,true),f(judul+d.map(x=>identitas(x.id)).join("<p></p>"),4000),
    ...[2,1,0].flatMap(i=>[f(`<h2>JUARA ${i+1}</h2>`,1500,true),...hitung(),f(`<h2>JUARA ${i+1}</h2>${identitas(d[i].id)}<h1>Rp${d[i].juta} juta</h1>`,4500)]),
    f(`<h2>TOTAL HADIAH</h2><h1>Rp${d.reduce((a,x)=>a+x.juta,0)} juta</h1>`,3000,true),
    f(`<h1>SELAMAT!</h1>${d.map((x,i)=>`<p>Juara ${i+1}: ${nm(x.id)} · Rp${x.juta} juta</p>`).join("")}`,3000)]);
}

const grandFinalLama=grandFinal;
grandFinal=function(){
  return (data.k.gf?.akhir?`<button onclick="acaraHadiah()">Acara Pembagian Hadiah</button>`:"")+grandFinalLama();
};
const kompetisiTahap10=halamanKompetisi;
halamanKompetisi=function(){
  return (data.k?.riwayat.length?`<button class="alt" onclick="tontonTerakhir()">Tonton Pengumuman Terakhir</button>`:"")+kompetisiTahap10();
};

function simpanNominal(){
  const n=[0,1,2].map(i=>Number(el("hadiah"+i).value));
  if(n.some(x=>!(x>0))){alert("Nominal harus di atas 0");return}
  data.nominal=n;simpan();alert("Nominal disimpan");
}
const tampilTahap10=tampil;
tampil=function(){
  tampilTahap10();
  if(data&&halaman==="arsip")el("app").insertAdjacentHTML("beforeend",`<div class="card">${nominal().map((x,i)=>`Hadiah Juara ${i+1} (juta)<input id="hadiah${i}" type="number" value="${x}">`).join("")}<button onclick="simpanNominal()">Simpan Hadiah</button></div>`);
};
tampil();
