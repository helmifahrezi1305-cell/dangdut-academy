// nama, kemampuan Anda, bonus lawan, latihan, energi, gift, kesempatan ulang
const LEVEL=[["Mudah",84,-4,1.5,.7,1.5,2],["Normal",78,0,1,1,1,1],["Sulit",74,3,.7,1.3,.7,0],["Legenda",72,5,.5,1.5,.5,0]];
document.head.insertAdjacentHTML("beforeend",`<style>nav{display:none}body{padding-bottom:30px}#app .lebar{display:block;width:100%;margin:8px 0}select{width:100%;padding:10px;border-radius:8px;margin:4px 0}</style>`);

const tombolB=(teks,aksi,kelas="")=>`<button class="lebar ${kelas}" onclick="${aksi}">${teks}</button>`;
const saya=()=>data?.karir&&data.peserta[data.karir.id];
const gugur=()=>saya()&&saya().status.includes("Tersenggol");

function mulaiBaru(){
  if(data&&!confirm("Permainan yang belum disimpan ke slot akan diganti. Lanjut?"))return;
  halaman="main";musimBaru();buka("main");
}

function buatKarir(){
  const v=id=>document.getElementById(id).value;
  const nama=v("knama").trim().replace(/\s+/g," "), w=v("kwil"), level=Number(v("klevel"));
  if(!/^[A-Za-z']+ [A-Za-z']+$/.test(nama)){alert("Isi nama dua kata, huruf saja");return}
  if(data&&!confirm("Permainan yang belum disimpan ke slot akan diganti. Lanjut?"))return;
  halaman="main";musimBaru();
  const p=data.peserta.find(x=>x.wil===w);
  const dipakai=data.peserta.filter(x=>x!==p).flatMap(x=>x.nama.split(" "));
  if(nama.split(" ").some(a=>dipakai.some(b=>mirip(a,b)))){alert("Nama mirip peserta lain, pakai nama lain");data=null;simpan();buka("karir");return}
  const L=LEVEL[level];
  data.peserta.forEach(x=>ASPEK.forEach(a=>x[a]=x===p?L[1]:Math.min(98,x[a]+L[2])));
  p.nama=nama;p.vokalKhas=v("kvokal");
  data.karir={id:p.id,level,ulang:L[6]};
  simpan();buka("main");
}

// Anda pasti lolos audisi dan Final Audition
function jamin(){
  const p=saya();
  if(!p||p.status==="Golden Ticket")return;
  const lain=data.peserta.filter(x=>x.status==="Golden Ticket"&&(data.final===undefined?x.wil===p.wil:true)).sort((a,b)=>a.skor-b.skor)[0];
  lain.status="Tidak lolos";p.status="Golden Ticket";simpan();
}
function audisiUtama(){audisiSemua();jamin();tampil()}
function finalUtama(){finalAudisi();jamin();tampil()}

const giliranSaya=()=>data.k.grup[data.k.ep]?.includes(data.karir.id);
function keGiliran(){
  simulasi=true;
  let i=0;
  while(data.k.t<BABAK.length&&!gugur()&&(data.k.buka||!giliranSaya())&&i++<200){penampilan();umumkan()}
  simulasi=false;tampil();
}
function ulangiEpisode(){
  const c=data.karir;
  if(!c.ulang||!c.cadang)return;
  const sisa=c.ulang-1;
  data=JSON.parse(c.cadang);data.karir.ulang=sisa;data.k.buka=null;simpan();tampil();
}

const umumkanT12=umumkan;
umumkan=function(){
  const k=data.k;
  if(!k||!k.buka)return;
  const me=data.karir&&k.buka.find(x=>x.id===data.karir.id);
  if(me){
    delete data.karir.cadang;
    data.karir.cadang=JSON.stringify(data);
    const dasar=(20+saya().pop)*Math.pow(me.skor/80,3)*20;
    k.kirim={[me.id]:Math.round(dasar*(LEVEL[data.karir.level][5]-1))};
  }
  umumkanT12();
};

// Pengaruh tingkat kesulitan pada latihan Anda
function skala(id,aksi){
  const c=data.karir;
  if(!c||id!==c.id){aksi();return}
  const p=saya(), L=LEVEL[c.level], awal=ASPEK.map(a=>p[a]), tenaga=energi(id);
  aksi();
  ASPEK.forEach((a,i)=>p[a]=Math.min(100,awal[i]+(p[a]-awal[i])*L[3]));
  const pakaiTenaga=tenaga-energi(id);
  if(pakaiTenaga>0)st().energi[id]=Math.max(0,tenaga-pakaiTenaga*L[4]);
  simpan();tampil();
}
const latihLama=latih;latih=(id,i)=>skala(id,()=>latihLama(id,i));
const konsLama=konservatori;konservatori=(id,a)=>skala(id,()=>konsLama(id,a));

function hanyaSaya(aksi){
  if(!data.karir)return aksi();
  const k=st(), asli=k.grup[k.ep];
  k.grup[k.ep]=[data.karir.id];
  try{return aksi()}finally{k.grup[k.ep]=asli;simpan()}
}
const otomatisLama=otomatis;otomatis=function(){hanyaSaya(otomatisLama);tampil()};
const giftLama=kirimGift;kirimGift=(id,n)=>data.karir?alert("Gift ditutup di Player Karir"):giftLama(id,n);
const wcLama=ubahWc;ubahWc=()=>data.karir?alert("Wildcard ditutup di Player Karir"):wcLama();
const bobotLama=simpanBobot;simpanBobot=()=>data.karir?alert("Bobot dikunci di Player Karir"):bobotLama();

function halamanUtama(){
  if(!data)return tombolB("Menu Utama","buka('awal')");
  const p=saya();
  let isi=p?`<div class="card"><b>${p.nama}</b> · ${LEVEL[data.karir.level][0]}<br><small>${keadaan(p)} · Kesempatan ulang: ${data.karir.ulang}</small></div>`:"";
  const langkah=(judul,teks,aksi)=>isi+`<h2>${judul}</h2>`+tombolB(teks,aksi);
  if(data.selesai.length<10)return langkah("Audisi","Gelar Audisi 10 Wilayah","audisiUtama()");
  if(data.v3&&!data.final)return langkah("Final Audition","Gelar Final Audition","finalUtama()");
  if(data.v3&&!data.welcome)return langkah("Welcome Concert","Gelar Welcome Concert","welcome()");
  if(!data.k){if(!data.grup.length)bagiGrup();return langkah("Pembagian Grup","Mulai Kompetisi","mulaiKompetisi()")}
  if(data.k.t>=BABAK.length)return isi+halamanKompetisi()+tombolB("Menu Utama","buka('awal')");
  if(p){
    if(gugur())return isi+tabel(data.k.riwayat.filter(r=>r.hasil.some(h=>h.id===p.id)).pop())+(data.karir.ulang?tombolB("Ulangi Episode","ulangiEpisode()"):"")+tombolB("Karier Baru","buka('karir')","alt")+tombolB("Menu Utama","buka('awal')");
    if(!data.k.buka&&!giliranSaya())return langkah("Belum giliran Anda","Lanjut ke Giliran Saya","keGiliran()")+halamanKompetisi().replace(/<h2>TOP[\s\S]*?(?=<h2>Pengumuman|<details>)/,"");
  }
  let komp=halamanKompetisi();
  if(p)komp=komp.replace(/<div class="card"><b>Kirim Virtual Gift<\/b>[\s\S]*?<\/p><\/div>/,"").replace(/<button class="alt" onclick="simulasiBabak\(\)">.*?<\/button>/,"");
  return isi+(data.k.buka?"":tombolB("Latihan & Gladi","buka('latihan')"))+komp;
}

const tampilT12=tampil;
tampil=function(){
  const app=document.getElementById("app");
  const kembali=tombolB("← Kembali",data?"buka('main')":"buka('awal')");
  if(halaman==="kompetisi")halaman="main";
  if(data){aturVersi();aturGrupWc();bagiCoach()}
  if(halaman==="awal")app.innerHTML=`<h2>Menu Utama</h2>`+tombolB("Mulai Baru","mulaiBaru()")+tombolB("Lanjutkan","buka('lanjut')")+tombolB("Player Karir","buka('karir')","alt")+tombolB("Pengaturan","buka('arsip')");
  else if(halaman==="main")app.innerHTML=tombolB("☰ Menu","buka('menu')")+halamanUtama();
  else if(halaman==="menu")app.innerHTML=kembali+["peserta:Peserta","grup:Grup","coach:D'Coach","arsip:Arsip & Pengaturan","awal:Menu Utama"].map(x=>{const [h,t]=x.split(":");return tombolB(t,`buka('${h}')`)}).join("");
  else if(halaman==="lanjut")app.innerHTML=tombolB("← Menu Utama","buka('awal')")+(data?tombolB("Permainan Terakhir","buka('main')"):"")+[1,2,3].map(n=>baca("dangdut-slot-"+n,null)?tombolB("Muat Slot "+n,`muatSlot(${n})`):`<div class="card">Slot ${n} kosong</div>`).join("");
  else if(halaman==="karir"){
    app.innerHTML=tombolB("← Menu Utama","buka('awal')")+(data?.karir?tombolB("Lanjutkan Karier","buka('main')"):"")+`<div class="card"><b>Karier Baru</b><input id="knama" placeholder="Nama dua kata"><select id="kwil">${Object.keys(WILAYAH).map(w=>`<option>${w}</option>`).join("")}</select><select id="kvokal">${VOKAL.map(x=>`<option>${x}</option>`).join("")}</select><select id="klevel">${LEVEL.map((l,i)=>`<option value="${i}"${i===1?" selected":""}>${l[0]}</option>`).join("")}</select>${tombolB("Mulai Karier","buatKarir()")}</div>`;
  }else if(halaman==="latihan"&&data?.karir&&data.k){app.innerHTML=kembali+(giliranSaya()?hanyaSaya(halamanLatihan):`<div class="card">Belum giliran Anda.</div>`)}
  else{tampilT12();app.insertAdjacentHTML("afterbegin",kembali)}
};
buka("awal");
