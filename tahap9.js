const BABAK_LAMA=BABAK.map(x=>x.slice());
const BABAK_BARU=[[42,5,"Dangdut klasik",1],[37,6,"Lagu daerah asal",2],[31,5,"Lagu daerah lain",3],[26,5,"Lagu Melayu",1],[21,4,"Arabic song",0],[17,4,"Lagu India",3],[13,1,"Dangdut koplo",4],[12,2,"Pop jadi dangdut",3],[10,1,"Religi dan gambus",2],[9,1,"Duet",4],[8,1,"Medley dua genre",0],[7,1,"Dangdut Nusantara",2],[6,1,"Dangdut modern",4],[5,1,"Balada dangdut",2],[4,1,"Lagu andalan",0],[3,1,"Lagu pilihan juri",-1]];
const banyakMalam=n=>data.v3&&(n===21||n===17||n===12);
let versi="";

function enamTeratas(w){
  data.peserta.filter(p=>p.wil===w).sort((a,b)=>b.skor-a.skor).forEach((p,i)=>p.status=i<6?"Golden Ticket":"Tidak lolos");
}
function aturVersi(){
  if(data&&!data.v3&&!data.k&&!data.grup.length){
    data.v3=true;data.selesai.forEach(enamTeratas);
    data.peserta.forEach(p=>delete p.coach);simpan();
  }
  const v=!data||data.v3?"baru":"lama";
  if(v!==versi){versi=v;BABAK.splice(0,BABAK.length,...(v==="baru"?BABAK_BARU:BABAK_LAMA).map(x=>x.slice()))}
}

const audisiLama=audisi;
audisi=function(w){
  if(data.selesai.includes(w))return;
  audisiLama(w);
  if(data.v3){enamTeratas(w);simpan();tampil()}
};
const musimTahap8=musimBaru;
musimBaru=function(){musimTahap8();aturVersi();tampil()};

const coachLama=bagiCoach;
bagiCoach=function(){if(data&&data.v3&&!data.final)return;coachLama()};

const skorBaru=p=>{const c={...p};nilai(c);return [p.id,c.skor]};
function finalAudisi(){
  data.peserta.filter(p=>p.status==="Golden Ticket").map(skorBaru).sort((a,b)=>b[1]-a[1])
    .slice(42).forEach(([id])=>data.peserta[id].status="Tidak lolos");
  data.final=true;simpan();tampil();
}
function welcome(){
  data.welcome=data.peserta.filter(p=>p.status==="Golden Ticket").map(skorBaru).sort((a,b)=>b[1]-a[1]);
  data.grup=susun(data.welcome.map(x=>x[0]),5);
  simpan();tampil();
}
function halamanGrup(){
  if(data.selesai.length<10)return `<div class="card">Selesaikan audisi 10 wilayah dulu.</div>`;
  if(!data.final)return `<h2>Final Audition</h2><div class="card">60 peserta, lolos 42.<br><button onclick="finalAudisi()">Gelar Final Audition</button></div>`;
  if(!data.welcome)return `<h2>Welcome Concert</h2><div class="card">42 peserta tampil tanpa eliminasi.<br><button onclick="welcome()">Gelar Welcome Concert</button></div>`;
  return `<details class="card"><summary>Hasil Welcome Concert</summary>${data.welcome.map(([id,s])=>`${nm(id)}: ${s.toFixed(1)}`).join("<br>")}</details>`+
  (data.k?data.k.grup:data.grup).map((g,i)=>`<h2>Grup ${i+1} (${g.length})</h2>${g.map(id=>kartu(data.peserta[id])).join("")}`).join("");
}

function malamLanjut(){data.k.malam=(data.k.malam||0)+1;simpan();tampil()}

const kompetisiTahap8=halamanKompetisi;
halamanKompetisi=function(){
  const k=data.k;
  if(data.v3&&!k&&!data.grup.length)return `<div class="card">Gelar Final Audition dan Welcome Concert di tab Grup.</div>`;
  if(!k||k.t>=BABAK.length||!banyakMalam(BABAK[k.t][0]))return kompetisiTahap8();
  const n=BABAK[k.t][0], m=k.malam||0, semua=k.buka;
  if(n===12&&semua)k.buka=semua.slice(m*2,m*2+2);
  let isi=kompetisiTahap8();
  k.buka=semua;
  if(n===12&&semua&&m<2)isi=isi.replace('onclick="umumkan()">Tutup Voting & Umumkan','onclick="malamLanjut()">Akhiri Malam Ini');
  const label=n===12?(k.ep?"Result Show ":"Show ")+(m+1):["Show 1","Show 2","Result Show 1","Result Show 2"][Math.min(k.ep,3)];
  return `<div class="card"><b>${label}</b><br><small>Eliminasi di malam terakhir babak ini</small></div>`+isi;
};

const umumkanTahap8=umumkan;
umumkan=function(){
  const k=data.k;
  if(!k||!k.buka)return;
  const banyak=banyakMalam(BABAK[k.t][0]), terakhir=k.ep===k.grup.length-1;
  k.tunda=k.tunda||[];
  if(banyak&&terakhir)k.tunda.forEach(([id,s])=>data.peserta[id].status=s);
  umumkanTahap8();
  const r=k.riwayat[k.riwayat.length-1];
  if(banyak&&!terakhir){
    const p=data.peserta[r.keluar];
    k.tunda.push([r.keluar,p.status]);p.status="Golden Ticket";r.tunda=true;
  }else if(banyak){k.riwayat.forEach(x=>x.tunda=false);k.tunda=[]}
  k.malam=0;simpan();tampil();
};

const tabelLama=tabel;
tabel=r=>r.tunda?`<div class="card"><b>TOP ${BABAK[r.t][0]} · Grup ${r.ep+1}</b><br>MENUNGGU HASIL</div>`:tabelLama(r);
const riwayatLama=riwayatPeserta;
riwayatPeserta=function(id){
  if(!data.k)return riwayatLama(id);
  const semua=data.k.riwayat;
  data.k.riwayat=semua.filter(r=>!r.tunda);
  const hasil=riwayatLama(id);
  data.k.riwayat=semua;
  return hasil;
};

const tampilTahap8=tampil;
tampil=function(){
  aturVersi();
  if(data&&data.v3&&halaman==="grup")document.getElementById("app").innerHTML=halamanGrup();
  else tampilTahap8();
};
tampil();
