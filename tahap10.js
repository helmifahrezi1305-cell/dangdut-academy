const GIFT=[["Mawar",1],["Mikrofon",10],["Mahkota",100]];
const bobotNilai=()=>data.bobot||[30,40,30];
const jepit=(n,a,b)=>Math.max(a,Math.min(b,n));

umumkan=function(){
  const k=st();
  if(!k.buka)return;
  const t=k.t, n=BABAK[t][0], banyak=banyakMalam(n), terakhir=k.ep===k.grup.length-1, w=bobotNilai();
  k.kirim=k.kirim||{};k.tunda=k.tunda||[];
  const gift=k.buka.map(x=>Math.round((20+data.peserta[x.id].pop)*Math.pow(x.skor/80,3)*(16+Math.random()*8))+(k.kirim[x.id]||0));
  const total=gift.reduce((a,b)=>a+b,0);
  const hasil=k.buka.map((x,i)=>{
    const p=data.peserta[x.id];
    const pen=jepit(rata(ASPEK.map(a=>p[a]))+acak(-7,7),0,100);
    const persen=gift[i]/total;
    const sg=jepit(80+20*(persen*k.buka.length-1),60,100);
    return {id:x.id,juri:x.skor,pen,gift:gift[i],persen,akhir:(w[0]*pen+w[1]*x.skor+w[2]*sg)/100};
  }).sort((a,b)=>b.akhir-a.akhir||b.juri-a.juri);
  const keluar=hasil[hasil.length-1].id;
  hasil.forEach(h=>{
    const p=data.peserta[h.id];
    k.akhir[h.id]=h.akhir;p.gift=(p.gift||0)+h.gift;p.pop=Math.min(100,p.pop+acak(0,4));
  });
  const label=(n===4?"Juara 4 · ":n===3?"Juara 3 · ":"")+"Tersenggol TOP "+n;
  k.riwayat.push({t,ep:k.ep,hasil,keluar,tunda:banyak&&!terakhir});
  if(banyak&&!terakhir)k.tunda.push([keluar,label]);
  else data.peserta[keluar].status=label;
  if(banyak&&terakhir){
    k.tunda.forEach(([id,s])=>data.peserta[id].status=s);
    k.tunda=[];k.riwayat.forEach(r=>r.tunda=false);
  }
  const rating=2+rata(hasil.map(h=>h.juri))/40+rata(hasil.map(h=>data.peserta[h.id].pop))/100;
  const masuk=Math.round(rating*25);
  k.dana+=masuk-100;k.acara={rating,penonton:rating*2,masuk};
  k.sesi={};k.gl={};k.gt={};k.hemat={};k.tenang={};k.kirim={};k.buka=null;k.malam=0;k.ep++;
  if(k.ep===k.grup.length){
    const lolos=k.grup.flat().filter(id=>data.peserta[id].status==="Golden Ticket").sort((a,b)=>k.akhir[b]-k.akhir[a]);
    k.t++;k.ep=0;k.energi={};
    k.grup=k.t<BABAK.length?susun(lolos,BABAK[k.t][1]):[lolos];
    if(t===4&&k.wc){
      const calon=data.peserta.filter(p=>p.status.includes("Tersenggol")).map(skorBaru).sort((a,b)=>b[1]-a[1])[0][0];
      data.peserta[calon].status="Golden Ticket";
      k.grup.slice().sort((a,b)=>a.length-b.length)[0].push(calon);
      k.wcNama=nm(calon);
    }
    aturGrupWc();
  }
  simpan();tampil();
};

function kirimGift(id,poin){
  const k=data.k;
  k.kirim=k.kirim||{};
  if((k.kirim[id]||0)+poin>500){alert("Batas gift Anda 500 poin per peserta per babak tampil");return}
  k.kirim[id]=(k.kirim[id]||0)+poin;simpan();tampil();
}

const tabelTahap9=tabel;
tabel=r=>r.tunda||r.hasil[0].pen===undefined?tabelTahap9(r):
  `<div class="card"><b>TOP ${BABAK[r.t][0]} · Grup ${r.ep+1}</b>${r.hasil.map(h=>`<p class="${h.id===r.keluar?"no":"ok"}">${nm(h.id)}: <b>${h.akhir.toFixed(1)}</b><br><small>Tampil ${h.pen.toFixed(1)} · Juri ${h.juri.toFixed(1)} · Gift ${h.gift.toLocaleString("id")} · ${h.id===r.keluar?"TERSENGGOL":"Lolos"}</small></p>`).join("")}</div>`;

const kompetisiTahap9=halamanKompetisi;
halamanKompetisi=function(){
  let isi=kompetisiTahap9();
  const k=data.k;
  if(!k||k.t>=BABAK.length)return isi;
  const w=bobotNilai();
  isi=isi.replace(/Juri \d+% · Vote \d+%/,`Tampil ${w[0]}% · Juri ${w[1]}% · Gift ${w[2]}%`).replace("Voting DIBUKA","Virtual Gift DIBUKA").replace("Tutup Voting","Tutup Gift");
  if(k.buka)isi=`<div class="card"><b>Kirim Virtual Gift</b>${k.buka.map(x=>`<p>${nm(x.id)} (gift Anda: ${k.kirim?.[x.id]||0})<br>${GIFT.map(([g,v])=>`<button onclick="kirimGift(${x.id},${v})">${g} ${v}</button>`).join("")}</p>`).join("")}</div>`+isi;
  const urut=data.peserta.filter(p=>p.gift).sort((a,b)=>b.gift-a.gift).slice(0,10);
  return isi+`<details class="card"><summary>Peringkat Virtual Gift</summary>${urut.map((p,i)=>`${i+1}. ${p.nama}: ${p.gift.toLocaleString("id")}`).join("<br>")}</details>`;
};

function simpanBobot(){
  const w=[0,1,2].map(i=>Number(document.getElementById("bobot"+i).value));
  if(w.some(x=>!(x>0))||w[0]+w[1]+w[2]!==100){alert("Setiap bobot harus di atas 0 dan totalnya 100");return}
  data.bobot=w;simpan();alert("Bobot disimpan");
}

const tampilTahap9=tampil;
tampil=function(){
  tampilTahap9();
  if(data&&halaman==="arsip")document.getElementById("app").insertAdjacentHTML("beforeend",`<h2>Pengaturan Admin</h2><div class="card">${["Penampilan","Juri","Virtual Gift"].map((x,i)=>`${x} (%)<input id="bobot${i}" type="number" value="${bobotNilai()[i]}">`).join("")}<button onclick="simpanBobot()">Simpan Bobot</button></div>`);
};

if(data&&data.v3&&!data.k){data.peserta.forEach(p=>delete p.coach);simpan()}
tampil();
