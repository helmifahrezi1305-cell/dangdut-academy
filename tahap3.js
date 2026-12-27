const MALAM=[["Lagu Wajib Dangdut Nusantara","Lagu Pilihan"],["Lagu Andalan Orkestra"]];
const KUNCI_JUARA="dangdut-juara";

function baca(kunci,cadangan){
  try{return JSON.parse(localStorage.getItem(kunci))||cadangan}catch(e){return cadangan}
}

function tampilMalam(){
  const k=data.k;
  if(!k.gf)k.gf={malam:0,buka:null,hasil:[]};
  if(k.gf.buka||k.gf.malam>1)return;
  k.gf.buka=k.grup[0].map(id=>{
    const lagu=MALAM[k.gf.malam].map(judul=>{
      const c={...data.peserta[id]};
      nilai(c);
      return {judul,skor:c.skor,juri:c.juri};
    });
    return {id,lagu,skor:rata(lagu.map(l=>l.skor))};
  });
  simpan();tampil();
}

function tutupMalam(){
  const gf=data.k.gf;
  if(!gf.buka)return;
  const daya=gf.buka.map(x=>(20+data.peserta[x.id].pop)*Math.pow(x.skor/80,3)*(.8+Math.random()*.4));
  const total=daya[0]+daya[1];
  gf.hasil.push(gf.buka.map((x,i)=>{
    const persen=daya[i]/total;
    const sv=Math.max(60,Math.min(100,80+20*(persen*2-1)));
    return {id:x.id,juri:x.skor,persen,skor:.4*x.skor+.6*sv};
  }));
  gf.buka=null;gf.malam++;
  if(gf.malam===2)tentukanJuara();
  simpan();tampil();
}

function tentukanJuara(){
  const gf=data.k.gf;
  gf.akhir=gf.hasil[0].map(a=>{
    const b=gf.hasil[1].find(h=>h.id===a.id);
    return {id:a.id,skor:.4*a.skor+.6*b.skor,juri:a.juri+b.juri};
  }).sort((a,b)=>b.skor-a.skor||b.juri-a.juri);
  gf.akhir.forEach((h,i)=>data.peserta[h.id].status="Juara "+(i+1));
  const cari4=n=>(data.peserta.find(p=>p.status.startsWith("Juara "+n))||{}).nama;
  const daftar=baca(KUNCI_JUARA,[]);
  daftar.push([1,2,3,4].map(cari4));
  try{localStorage.setItem(KUNCI_JUARA,JSON.stringify(daftar))}catch(e){}
}

function grandFinal(){
  const gf=data.k.gf||{malam:0,buka:null,hasil:[]};
  let isi=`<h2>GRAND FINAL</h2>`;
  if(gf.akhir){
    isi+=`<div class="card">`+[1,2,3,4].map(n=>{
      const p=data.peserta.find(x=>x.status.startsWith("Juara "+n));
      return `<p><b>JUARA ${n}</b><br>${p.nama} (${p.kota})</p>`;
    }).join("")+`</div>`+gf.akhir.map(h=>`<div class="card">${nm(h.id)}: skor akhir <b>${h.skor.toFixed(2)}</b></div>`).join("");
  }else if(gf.buka){
    isi+=`<div class="card">Malam ${gf.malam+1} · <b>Voting DIBUKA</b></div>`+
    gf.buka.map(x=>`<div class="card"><b>${nm(x.id)}</b>: ${x.skor.toFixed(1)}${x.lagu.map(l=>`<details><summary>${l.judul}: ${l.skor.toFixed(1)}</summary>${l.juri.map(j=>`<p><b>${j.nama}: ${j.total.toFixed(1)}</b><br>${j.komentar}</p>`).join("")}</details>`).join("")}</div>`).join("")+
    `<button class="alt" onclick="tutupMalam()">Tutup Voting</button>`;
  }else{
    isi+=`<div class="card">${data.k.grup[0].map(nm).join(" vs ")}</div>
    <button onclick="tampilMalam()">Mulai Malam ${gf.malam+1}</button>`;
  }
  gf.hasil.forEach((m,i)=>{
    isi+=`<div class="card"><b>Rekap Malam ${i+1}</b>${m.map(h=>`<p>${nm(h.id)}: ${h.skor.toFixed(2)}<br><small>Juri ${h.juri.toFixed(1)} · Vote ${(h.persen*100).toFixed(1)}%</small></p>`).join("")}</div>`;
  });
  return isi+`<details><summary>Riwayat episode</summary>${data.k.riwayat.map(tabel).join("")}</details>`;
}

const kompetisiLama=halamanKompetisi;
halamanKompetisi=function(){
  return data.k&&data.k.t>=BABAK.length?grandFinal():kompetisiLama();
};

function simpanSlot(n){
  if(!data||(baca("dangdut-slot-"+n,null)&&!confirm("Timpa slot "+n+"?")))return;
  try{localStorage.setItem("dangdut-slot-"+n,JSON.stringify(data));alert("Tersimpan di slot "+n)}
  catch(e){alert("Gagal menyimpan")}
}
function muatSlot(n){
  const s=baca("dangdut-slot-"+n,null);
  if(!s){alert("Slot kosong");return}
  if(confirm("Muat slot "+n+"? Permainan sekarang diganti.")){data=s;simpan();buka("kompetisi")}
}

const tombolArsip=document.createElement("button");
tombolArsip.textContent="Arsip";
tombolArsip.onclick=()=>buka("arsip");
document.querySelector("nav").appendChild(tombolArsip);

const tampilTahap2=tampil;
tampil=function(){
  if(halaman!=="arsip")return tampilTahap2();
  document.getElementById("app").innerHTML=`<h2>Slot Simpan</h2>`+
  [1,2,3].map(n=>`<div class="card">Slot ${n}: ${baca("dangdut-slot-"+n,null)?"terisi":"kosong"}<br><button onclick="simpanSlot(${n});tampil()">Simpan</button><button class="alt" onclick="muatSlot(${n})">Muat</button></div>`).join("")+
  `<h2>Daftar Juara</h2>`+baca(KUNCI_JUARA,[]).map((j,i)=>`<div class="card">Musim ${i+1}<br>${j.map((n,x)=>`${x+1}. ${n}`).join("<br>")}</div>`).join("");
};
