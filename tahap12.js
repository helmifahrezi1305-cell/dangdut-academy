function umumkanPilih(animasi){
  const k=data.k;
  if(!k||!k.buka)return;
  simulasi=true;
  try{umumkan()}finally{simulasi=false}
  const semua=k.riwayat.filter(r=>!r.tunda), akhir=semua[semua.length-1];
  if(animasi){tontonTerakhir();jalan();return}
  const daftar=banyakMalam(BABAK[akhir.t][0])?semua.filter(r=>r.t===akhir.t):[akhir];
  buat([f(daftar.map(tabel).join(""))]);
  el("layar").firstElementChild.style.animation="none";
}

const kompetisiTahap11=halamanKompetisi;
halamanKompetisi=function(){
  const k=data.k;
  let isi=kompetisiTahap11().replace('<button class="alt" onclick="tontonTerakhir()">Tonton Pengumuman Terakhir</button>',"");
  if(!k||k.t>=BABAK.length)return isi;
  const tunda=banyakMalam(BABAK[k.t][0])&&k.ep<k.grup.length-1;
  return isi.replace('<button class="alt" onclick="umumkan()">Tutup Gift & Umumkan</button>',
    tunda?`<button class="alt" onclick="umumkan()">Akhiri Malam Ini</button>`
    :`<button class="alt" onclick="umumkanPilih(true)">Tutup Gift & Umumkan dengan Animasi</button><button onclick="umumkanPilih(false)">Umumkan Tanpa Animasi</button>`);
};
tampil();
