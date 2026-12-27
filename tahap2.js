// [peserta, grup, tantangan, aspek yang diuji (-1 = semua)]
const BABAK=[
[40,5,"Dangdut klasik",1],[35,5,"Lagu daerah asal",2],[30,5,"Lagu daerah lain",3],
[25,5,"Lagu Melayu",1],[20,4,"Arabic song",0],[16,4,"Lagu India",3],
[12,2,"Dangdut koplo",4],[10,2,"Pop jadi dangdut",3],[8,2,"Religi dan gambus",2],
[6,2,"Duet",4],[4,1,"Medley dua genre",0],[3,1,"Lagu pilihan juri",-1]
];

const tombol=document.createElement("button");
tombol.textContent="Kompetisi";
tombol.onclick=()=>buka("kompetisi");
document.querySelector("nav").appendChild(tombol);

const nm=id=>data.peserta[id].nama;
const bobot=t=>t<3?.6:t<6?.5:.4;

function susun(ids,n){
  const g=Array.from({length:n},()=>[]);
  ids.forEach((id,i)=>{
    const r=Math.floor(i/n), x=i%n;
    g[r%2?n-1-x:x].push(id);
  });
  return g;
}

function mulaiKompetisi(){
  data.peserta.forEach(p=>p.pop=acak(20,90));
  data.k={t:0,ep:0,grup:data.grup,buka:null,riwayat:[],akhir:{}};
  simpan();tampil();
}

function penampilan(){
  const k=data.k;
  if(k.t>=BABAK.length||k.buka)return;
  const aspek=BABAK[k.t][3];
  k.buka=k.grup[k.ep].map(id=>{
    const c={...data.peserta[id]}, kuasa=acak(-5,5);
    ASPEK.forEach((a,i)=>{if(aspek<0||aspek===i)c[a]+=kuasa});
    nilai(c);
    const hasil=kuasa>=2?"Tantangan sukses!":kuasa<=-2?"Tantangan belum berhasil.":"Tantangan cukup baik.";
    return {id,juri:c.juri,skor:c.skor,vokal:c.vokal,hasil};
  });
  simpan();tampil();
}

function umumkan(){
  const k=data.k;
  if(!k.buka)return;
  const n=k.buka.length, w=bobot(k.t);
  const daya=k.buka.map(x=>(20+data.peserta[x.id].pop)*Math.pow(x.skor/80,3)*(.8+Math.random()*.4));
  const total=daya.reduce((a,b)=>a+b,0);
  const hasil=k.buka.map((x,i)=>{
    const persen=daya[i]/total;
    const sv=Math.max(60,Math.min(100,80+20*(persen*n-1)));
    return {id:x.id,juri:x.skor,vokal:x.vokal,persen,akhir:w*x.skor+(1-w)*sv};
  }).sort((a,b)=>b.akhir-a.akhir||b.juri-a.juri||b.vokal-a.vokal);
  const keluar=hasil[n-1].id;
  hasil.forEach(h=>{
    k.akhir[h.id]=h.akhir;
    const p=data.peserta[h.id];
    p.pop=Math.min(100,p.pop+acak(0,4));
  });
  const juara=BABAK[k.t][0]===4?"Juara 4 · ":BABAK[k.t][0]===3?"Juara 3 · ":"";
  data.peserta[keluar].status=juara+"Tersenggol TOP "+BABAK[k.t][0];
  k.riwayat.push({t:k.t,ep:k.ep,hasil,keluar});
  k.buka=null;k.ep++;
  if(k.ep===k.grup.length){
    const lolos=k.grup.flat()
      .filter(id=>data.peserta[id].status==="Golden Ticket")
      .sort((a,b)=>k.akhir[b]-k.akhir[a]);
    k.t++;k.ep=0;
    k.grup=k.t<BABAK.length?susun(lolos,BABAK[k.t][1]):[lolos];
  }
  simpan();tampil();
}

function simulasiBabak(){
  const t=data.k.t;
  while(data.k.t===t&&t<BABAK.length){penampilan();umumkan()}
}

function tabel(r){
  return `<div class="card"><b>TOP ${BABAK[r.t][0]} · Grup ${r.ep+1}</b>`+
  r.hasil.map(h=>`<p class="${h.id===r.keluar?"no":"ok"}">${nm(h.id)}: <b>${h.akhir.toFixed(1)}</b><br>
  <small>Juri ${h.juri.toFixed(1)} · Vote ${(h.persen*100).toFixed(1)}% · ${h.id===r.keluar?"TERSENGGOL":"Lolos"}</small></p>`).join("")+`</div>`;
}

function halamanKompetisi(){
  const k=data.k;
  if(!k){
    return data.grup.length
      ?`<button onclick="mulaiKompetisi()">Mulai Kompetisi</button>`
      :`<div class="card">Bagi grup TOP 40 dulu.</div>`;
  }
  const akhir=k.riwayat.length?`<h2>Pengumuman terakhir</h2>${tabel(k.riwayat[k.riwayat.length-1])}`:"";
  const arsip=`<details><summary>Riwayat episode (${k.riwayat.length})</summary>${k.riwayat.map(tabel).join("")}</details>`;
  if(k.t>=BABAK.length){
    return `<h2>Finalis Grand Final</h2>${k.grup[0].map(id=>kartu(data.peserta[id])).join("")}${akhir}${arsip}`;
  }
  const [jumlah,g,tema]=BABAK[k.t], w=bobot(k.t)*100;
  let isi=`<h2>TOP ${jumlah} · Episode Grup ${k.ep+1}/${g}</h2>
  <div class="card">Tantangan juri: <b>${tema}</b><br><small>Juri ${w}% · Vote ${100-w}%</small></div>`;
  if(k.buka){
    isi+=`<div class="card"><b>Voting DIBUKA</b></div>`+
    k.buka.map(x=>`<div class="card"><b>${nm(x.id)}</b>: ${x.skor.toFixed(1)}<br><small>${x.hasil}</small>
    <details><summary>Komentar juri</summary>${x.juri.map(j=>`<p><b>${j.nama}: ${j.total.toFixed(1)}</b><br>${j.komentar}</p>`).join("")}</details></div>`).join("")+
    `<button class="alt" onclick="umumkan()">Tutup Voting & Umumkan</button>`;
  }else{
    isi+=`<div class="card">${k.grup[k.ep].map(nm).join("<br>")}</div>
    <button onclick="penampilan()">Mulai Penampilan</button>
    <button class="alt" onclick="simulasiBabak()">Simulasi 1 Babak</button>`;
  }
  return isi+akhir+arsip;
}

const tampilLama=tampil;
tampil=function(){
  if(data&&halaman==="kompetisi"){
    document.getElementById("app").innerHTML=halamanKompetisi();
  }else tampilLama();
};
