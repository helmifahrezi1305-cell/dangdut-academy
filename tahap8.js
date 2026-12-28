const COACH=["Fildan","Melly Lee","Selfi Yamma"];

const anggota=c=>data.peserta.filter(p=>p.coach===c);
const lolosAudisi=p=>p.status!=="Tidak lolos"&&p.status!=="Belum audisi";

function bagiCoach(){
  if(!data||data.selesai.length<10)return;
  const baru=data.peserta.filter(p=>lolosAudisi(p)&&p.coach===undefined).sort((a,b)=>b.skor-a.skor);
  if(!baru.length)return;
  baru.forEach(p=>{
    p.coach=COACH.map((n,i)=>i).sort((a,b)=>anggota(a).length-anggota(b).length)[0];
  });
  simpan();
}

// Ukuran TOP terkecil yang pernah dicapai peserta
function capaian(id){
  const k=data.k;
  if(!k)return 99;
  let min=99;
  k.riwayat.forEach(r=>{if(r.hasil.some(h=>h.id===id))min=Math.min(min,BABAK[r.t][0])});
  const aktif=k.grup.some(g=>g.includes(id))&&data.peserta[id].status==="Golden Ticket";
  if(aktif&&k.t<BABAK.length)min=Math.min(min,BABAK[k.t][0]);
  return min;
}
const finalis=id=>!!data.k&&data.k.t>=BABAK.length&&data.k.grup[0].includes(id);
const keadaan=p=>p.status==="Golden Ticket"?(finalis(p.id)?"Finalis":"Bertahan"):p.status;

function riwayatPeserta(id){
  if(!data.k)return "Belum tampil di kompetisi.";
  const baris=data.k.riwayat.flatMap(r=>r.hasil.filter(h=>h.id===id).map(h=>
    `TOP ${BABAK[r.t][0]}: ${h.akhir.toFixed(1)} · ${r.keluar===id?"TERSENGGOL":"Lolos"}`));
  (data.k.gf?.hasil||[]).forEach((m,i)=>m.filter(h=>h.id===id).forEach(h=>baris.push(`Grand Final malam ${i+1}: ${h.skor.toFixed(2)}`)));
  return baris.join("<br>")||"Belum tampil di kompetisi.";
}

function halamanCoach(){
  if(!data||!data.peserta.some(p=>p.coach!==undefined))return `<div class="card">Tim dibentuk setelah audisi 10 wilayah selesai.</div>`;
  return `<h2>D'Coach</h2>`+COACH.map((nama,c)=>{
    const tim=anggota(c);
    const keluar=tim.filter(p=>p.status.includes("Tersenggol")).length;
    const sampai=n=>tim.filter(p=>capaian(p.id)<=n).length;
    const juara=tim.filter(p=>p.status.startsWith("Juara")).map(p=>p.status.slice(0,7)+": "+p.nama);
    return `<div class="card"><b>${nama}</b><br><small>Team ${nama}</small>
    <p>Anggota awal: ${tim.length}<br>Tersenggol: ${keluar}<br>Bertahan: ${tim.length-keluar}<br>
    Capai Top 12: ${sampai(12)}<br>Capai Top 7: ${sampai(7)}<br>Capai Top 3: ${sampai(3)}<br>
    Grand Final: ${tim.filter(p=>finalis(p.id)).length}<br>Prestasi: ${juara.join(", ")||"belum ada"}</p>
    <details><summary>Daftar peserta</summary>${tim.map(p=>`<details><summary>${p.nama} · ${p.kota}<br><small>${keadaan(p)}</small></summary><small>${riwayatPeserta(p.id)}</small></details>`).join("")}</details></div>`;
  }).join("");
}

const kartuTahap7=kartu;
kartu=p=>kartuTahap7(p).replace("<br>",`<br>${p.coach===undefined?"":`<small>Team ${COACH[p.coach]}</small><br>`}`);

const kompetisiTahap7=halamanKompetisi;
halamanKompetisi=function(){
  let isi=kompetisiTahap7();
  const k=data.k;
  if(k&&k.t<BABAK.length)isi+=`<details class="card"><summary>Tim D'Coach grup ini</summary>${k.grup[k.ep].map(id=>`${nm(id)}: Team ${COACH[data.peserta[id].coach]}`).join("<br>")}</details>`;
  return isi;
};

const tombolCoach=document.createElement("button");
tombolCoach.textContent="D'Coach";
tombolCoach.onclick=()=>buka("coach");
document.querySelector("nav").appendChild(tombolCoach);
document.querySelectorAll("nav button").forEach(b=>{b.style.fontSize="10px";b.style.margin="3px 1px"});

const tampilTahap7=tampil;
tampil=function(){
  bagiCoach();
  if(halaman==="coach")document.getElementById("app").innerHTML=halamanCoach();
  else tampilTahap7();
};
tampil();
