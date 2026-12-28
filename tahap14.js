LEVEL.forEach(l=>l[6]=0);
ulangiEpisode=()=>{};

const buatKarirLama=buatKarir;
buatKarir=function(){
  const lama=data;
  buatKarirLama();
  if(data?.karir&&data!==lama){data.karir.kode=Date.now();simpan();tampil()}
};

// Karier yang sudah tersenggol dicatat, jadi tidak bisa dihidupkan lewat slot lama
function tamat(){
  if(!saya())return false;
  const kode=data.karir.kode||saya().nama, daftar=baca("dangdut-tamat",[]);
  if(daftar.includes(kode))return true;
  if(!gugur())return false;
  daftar.push(kode);
  try{localStorage.setItem("dangdut-tamat",JSON.stringify(daftar))}catch(e){}
  return true;
}

const tampilT13=tampil;
tampil=function(){
  if(data?.karir){delete data.karir.cadang;data.karir.ulang=0}
  const app=document.getElementById("app");
  if(["awal","karir","lanjut"].includes(halaman)||!tamat()){
    tampilT13();
    if(halaman==="main")app.innerHTML=app.innerHTML.replace(" · Kesempatan ulang: 0","");
    return;
  }
  const p=saya(), juara3=p.status.startsWith("Juara 3");
  app.innerHTML=`<h2>KARIER BERAKHIR</h2><div class="card"><b>${p.nama}</b><br>${p.status}${juara3?`<br>Hadiah: Rp${nominal()[2]} juta`:""}<br><small>${riwayatPeserta(p.id)}</small></div>`+
  tombolB("Karier Baru","buka('karir')")+tombolB("Menu Utama","buka('awal')","alt");
};
buka("awal");
