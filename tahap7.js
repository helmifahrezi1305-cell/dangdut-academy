// Per wilayah: depan putri | tengah putri | depan putra | tengah putra
const NAMA_WIL={
"Medan":"Tiur Rohana Butet Nurmala Masniari Devina Sondang Afifah|Ulina Marito Khadijah Romauli Syahrani Helvina Natalia Delisa|Togar Rizaldi Ucok Hamonangan Parlin Fadlan Maruli Ikhsan|Halomoan Syahputra Parulian Azhari Tumpal Marwan Sahala Firdaus",
"Palembang":"Cek Nyimas Msyarah Zubaidah Fitria Ratih Sundari Hikmah|Ayuningtyas Kemala Rodiah Septiani Lindawati Nabila Zuhra Permatasari|Kemas Kgs Ferdi Apriansyah Junaidi Ridho Sulaiman Meiko|Alfarizi Romadhon Saputra Efendi Mukhlis Darwis Anshori Kurnia",
"Jakarta/Tangerang":"Anisa Cindy Felicia Zahra Melisa Shafira Michelle Mpok|Maharani Aulia Puspita Salsabila Claudia Ramadhani Oktaviani Handayani|Kevin Raihan Jonathan Alvaro Fikri Daniel Bintang Rahmat|Pratama Wijaya Alamsyah Christian Hidayatullah Gunawan Nugraha Setiadi",
"Bandung":"Neng Teti Euis Rina Sinta Lilis Gita Tresna|Nuraeni Kartika Komalasari Rahayu Wulandari Fauziah Suryani Pertiwi|Asep Dadan Cecep Ujang Rizki Deden Hendra Iwan|Sopandi Ramdani Kurniawan Hermawan Gumilar Supriatna Firmansyah Mulyana",
"Semarang":"Sekar Laras Dyah Ningsih Widya Retno Galuh Arum|Kusumawati Anggraini Palupi Damayanti Purnamasari Lestari Wijayanti Safitri|Bagus Tegar Danang Wisnu Aji Satrio Prabowo Galang|Nugroho Santoso Prasetyo Adiwibowo Laksono Cahyono Wicaksono Purnomo",
"Surabaya":"Ayu Dwi Ratna Vivi Wahyuningtyas Nanik Icha Endah|Novitasari Agustina Yuliana Ambarwati Trisnanti Herlina Susanti Puspitasari|Arif Bayu Cahya Fajar Yoga Rendra Hanif Dimas|Setiawan Hariyanto Wibowo Susanto Kurniadi Saputro Mahendra Budiono",
"Denpasar":"Luh Kadek Komang Baiq Sinar Diah Mirah Citra|Saraswati Apsari Widiastuti Paramitha Cempaka Swandewi Iswari Utami|Gede Nyoman Ketut Lalu Wayan Agus Made Krisna|Adnyana Mahardika Suardana Wirawan Pradnyana Yasa Sudiarta Permana",
"Banjarmasin":"Raudah Noorlela Gusti Hayati Jumiati Mahrita Aida Salmah|Fitriani Azizah Hasanah Norliani Rusmini Aprilia Munawarah Khairina|Aulia Syarwani Muhaimin Yadi Rusdi Fahmi Anang Taufik|Rahman Noor Hidayat Arsyad Ansari Ghazali Ridwan Maulana",
"Makassar":"Andi Fatimah Nurul Hasni Irmawati Ramlah Tenri Suci|Mutiara Ainun Syamsiah Aisyah Rezkyana Magfirah Wahdaniyah Pratiwi|Baso Fadli Ilham Akbar Syahrul Muhammad Reza Alif|Mappaita Ramadhan Jufri Anugrah Mattalatta Hasanuddin Iskandar Fajrin",
"Ambon/Jayapura":"Mersy Yolanda Grace Stevany Debora Novalin Ester Jenifer|Anastasya Meilani Florensia Yosefina Gloria Margaretha Imanuela Patricia|Jefry Ronaldo Yakobus Melkianus Glenn Yusak Ryan Marthen|Alexander Immanuel Septinus Christofel Benyamin Fransiskus Yeremia Octovianus"
};
const CADANGAN=["Amara Kirana Belinda Rosalina Tamara Zaskia Larissa Dahlia Olivia Vanessa Keisha Nadine".split(" "),"Azzura Prameswari Kinasih Andriani Maulidya Verawati Octaviani Nirwana".split(" "),"Farrel Gibran Hafidz Luthfi Naufal Oscar Pandu Zidan Evan Teguh".split(" "),"Adinata Baskara Dirgantara Fadillah Kusnandar Lazuardi Pamungkas Yudhistira".split(" ")];

function mirip(a,b){
  a=a.toLowerCase();b=b.toLowerCase();
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1);
  return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
}

function susunNama(peserta){
  const pakai=[], acakUrut=a=>a.slice().sort(()=>Math.random()-.5);
  const ambil=(daftar,jenis)=>{
    const n=acakUrut(daftar).concat(acakUrut(CADANGAN[jenis])).find(x=>!pakai.some(y=>mirip(x,y)));
    pakai.push(n);return n;
  };
  const urut={};
  return peserta.map(p=>{
    const i=urut[p.wil]=(urut[p.wil]??-1)+1;
    const l=NAMA_WIL[p.wil].split("|").map(s=>s.split(" "));
    const g=i%2?2:0;
    return ambil(l[g],g)+" "+ambil(l[g+1],g+1);
  });
}

function namaSah(nama){
  const kata=nama.flatMap(n=>n.split(" "));
  return nama.every(n=>n.split(" ").length===2&&!n.includes("undefined"))&&!kata.some((a,i)=>kata.some((b,j)=>j>i&&mirip(a,b)));
}

function gantiNama2(){
  const nama=susunNama(data.peserta);
  if(!namaSah(nama)){alert("Validasi nama gagal, nama lama dipertahankan");return}
  data.peserta.forEach((p,i)=>{p.nama=nama[i];p.no=i+1});
  data.namaV2=true;simpan();tampil();
}

const musimSebelum=musimBaru;
musimBaru=function(){musimSebelum();gantiNama2()};

const kartuLama=kartu;
kartu=p=>kartuLama(p).replace("<b>",`<small>No. ${String(p.no||p.id+1).padStart(3,"0")}</small> <b>`);

const KUNCI_CADANGAN=["dangdut-v1","dangdut-juara","dangdut-slot-1","dangdut-slot-2","dangdut-slot-3"];
function buatCadangan(){
  simpan();
  const isi={};
  KUNCI_CADANGAN.forEach(k=>{const v=localStorage.getItem(k);if(v)isi[k]=v});
  const kotak=document.getElementById("cadangan");
  kotak.value=JSON.stringify(isi);kotak.select();
  if(navigator.clipboard)navigator.clipboard.writeText(kotak.value).then(()=>alert("Cadangan disalin")).catch(()=>alert("Salin manual isi kotak"));
}
function pulihkan(){
  try{
    const isi=JSON.parse(document.getElementById("cadangan").value);
    if(!JSON.parse(isi["dangdut-v1"]).peserta)throw 0;
    if(!confirm("Ganti data sekarang dengan cadangan?"))return;
    KUNCI_CADANGAN.forEach(k=>{if(isi[k])localStorage.setItem(k,isi[k])});
    location.reload();
  }catch(e){alert("Teks cadangan tidak lengkap atau rusak")}
}

const tampilSebelum=tampil;
tampil=function(){
  tampilSebelum();
  if(halaman==="arsip")document.getElementById("app").insertAdjacentHTML("beforeend",`<h2>Cadangan Data</h2><div class="card"><textarea id="cadangan" rows="4" style="width:100%" placeholder="Tempel teks cadangan di sini untuk memulihkan"></textarea><button onclick="buatCadangan()">Buat Cadangan</button><button class="alt" onclick="pulihkan()">Pulihkan</button></div>`);
};

if(data&&!data.namaV2)gantiNama2();else tampil();
