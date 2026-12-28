const simpanLama=simpan;
simpan=function(){
  simpanLama();
  if(data?.karir)try{localStorage.setItem("dangdut-karir",JSON.stringify(data))}catch(e){}
};
function lanjutKarir(){data=baca("dangdut-karir",null);simpan();buka("main")}

const tampilT14=tampil;
tampil=function(){
  tampilT14();
  if(halaman!=="karir")return;
  const app=document.getElementById("app");
  app.querySelectorAll("button").forEach(b=>{if(b.textContent==="Lanjutkan Karier")b.remove()});
  const s=baca("dangdut-karir",null);
  if(s)app.firstElementChild.insertAdjacentHTML("afterend",tombolB(`Lanjutkan: ${s.peserta[s.karir.id].nama} · ${LEVEL[s.karir.level][0]}`,"lanjutKarir()"));
};
simpan();
