const unik=new Set();
const ambil=s=>s.split(" ").filter(x=>!unik.has(x)&&unik.add(x)).sort(()=>Math.random()-.5);

function daftarNama(){
  unik.clear();
  const d1=ambil("Ayu Siti Putri Nabila Intan Wulan Melati Sekar Aulia Rani Dewi Fitri Anisa Bunga Citra Dinda Elsa Farah Gita Hana Indah Jasmine Kartika Laras Maya Nadia Oktavia Puspa Qonita Ratna Salsa Tiara Ulfa Vina Winda Yuni Zahra Amel Bella Cindy Desi Erna Febri Ghina Hesti Irma Julia Kirana Lina Mira Novi Olivia Prita Risa Sinta Tari Utami Vera Wida Yesi Zulfa Anggun Nisa Lilis Dian Rosa");
  const t1=ambil("Lestari Maharani Anggraini Permata Safitri Amelia Azzahra Cahyani Damayanti Fadillah Handayani Kusuma Larasati Melinda Novitasari Oktaviani Puspita Rahmawati Salsabila Triana Wahyuni Yuliana Zahira Andini Berliana Cantika Delima Erlina Febiola Gracia Humaira Izzati Juwita Khairunnisa Lutfiah Marlina Nurhaliza Paramitha Rahayu Syifa Trisnawati Ulandari Violeta Wulandari Yasmin Amanda Aprilia Nirmala Agustina Mutiara Kamila Nuraini Fauziah Hapsari Padmasari Kencana Sulastri Astuti Ningrum Widuri Pertiwi Saraswati Cempaka Mawarni Apsari Kinanti");
  const d2=ambil("Rizki Dimas Fajar Arif Bayu Reza Ilham Yoga Gilang Hendra Agus Budi Candra Dedi Eko Farhan Galih Hafiz Irfan Joko Kevin Lukman Miko Naufal Oki Panji Rendi Satria Teguh Umar Vino Wahyu Yusuf Zaki Adit Bagus Danu Erik Fikri Guntur Haris Iqbal Jefri Krisna Leo Mahdi Nanda Opick Putra Raka Surya Tomi Ucok Wildan Yudha Zainal Aldi Bima Deni Endra Feri Gading Heru Ivan Roni Sandi");
  const t2=ambil("Pratama Saputra Ramadhan Nugraha Mahendra Wijaya Adiputra Baskoro Cahyono Darmawan Firmansyah Gunawan Hidayat Ibrahim Jatmiko Kurniawan Laksana Maulana Nugroho Oktavian Prasetyo Ramdani Setiawan Taufik Utomo Wibowo Yulianto Zulkarnain Akbar Bachtiar Chairul Dirgantara Effendi Fauzan Ginanjar Hakim Iskandar Januar Kartono Lesmana Mulyana Nasrullah Pangestu Rahman Syahputra Triyono Wicaksono Yudistira Anwar Budiman Fathoni Hamdani Irawan Susanto Permadi Santoso Sudirman Abdillah Anggara Prakoso Wiratama Adrian Aryanto Suherman Rahadian Purnomo");
  const marga=ambil("Siregar Nasution Harahap Lubis Sitompul Simanjuntak Tarigan Sembiring Ginting Chaniago Piliang Tanjung Koto Sikumbang Hasibuan Pohan Batubara Daulay Matondang Sinaga Hutapea Nainggolan Manurung Panjaitan Pardede Silalahi Situmorang Marpaung Sitorus Butarbutar Latuconsina Pattimura Latumahina Tuasikal Sahetapy Leimena Pattinasarani Manuhutu Wattimena Tupamahu Rumbewas Wenda Kogoya Yoman Rumbiak Mambor Kbarek Dimara Wanggai Numberi Mamahit Wowor Lumenta Rorimpandey Sondakh Pangemanan Mokoginta Tumbelaka Lasut Mantiri Mappanyukki Baso Andilolo Palinggi Toding Tandiabang Paembonan Lamakarate Latjuba Wiraatmaja Kartadinata Suryaningrat Sastrowardoyo Mangunkusumo Hadikusumo Notonegoro Prawiranegara Adiningrat Wirahadi Danukusuma Kusnadi Sumantri Natawijaya Djayadiningrat Somantri Tirtayasa Atmadja Sosrokusumo Raharjo Wiryawan Sudjatmiko Hardjono Poerwanto Martono Suryadi Supriadi Mulyadi Haryanto Sutrisno Riyadi Subroto Tambunan Purba Saragih Damanik Sipayung Ritonga Rambe Dalimunthe");
  const hasil=[];
  for(let i=0;i<60;i++){
    hasil.push(`${d1[i]} ${t1[i]} ${marga[i*2]}`);
    hasil.push(`${d2[i]} ${t2[i]} ${marga[i*2+1]}`);
  }
  return hasil.sort(()=>Math.random()-.5);
}

function gantiNama(){
  const nama=daftarNama();
  data.peserta.forEach((p,i)=>p.nama=nama[i]);
  simpan();tampil();
}

const musimLama=musimBaru;
musimBaru=function(){musimLama();gantiNama()};

if(data&&data.peserta[0].nama.split(" ").length!==3)gantiNama();
