const RECOMMENDATIONS = {
    bacterial_leaf_blight: {
        nama_penyakit: "Hawar Daun Bakteri (Bacterial Leaf Blight)",
        tingkat_risiko: "Tinggi",
        penanganan_agronomis: [
            "Kurangi pemupukan nitrogen berlebih, karena N tinggi memicu perkembangan bakteri",
            "Perbaiki drainase sawah, hindari genangan air berkepanjangan",
            "Gunakan varietas tahan hawar daun bakteri pada musim tanam berikutnya",
        ],
        penanganan_kimiawi: [
            "Aplikasi bakterisida berbahan aktif tembaga (copper-based) sesuai anjuran PPL setempat",
            "Hindari penyemprotan saat hujan agar bahan aktif tidak langsung tercuci",
        ],
    },
    bacterial_leaf_streak: {
        nama_penyakit: "Hawar Daun Bergaris (Bacterial Leaf Streak)",
        tingkat_risiko: "Sedang",
        penanganan_agronomis: [
            "Cabut dan musnahkan tanaman yang terinfeksi berat untuk mencegah penyebaran",
            "Atur jarak tanam agar sirkulasi udara lebih baik",
        ],
        penanganan_kimiawi: [
            "Bakterisida berbahan aktif tembaga dapat membantu menekan penyebaran, gunakan sesuai dosis anjuran",
        ],
    },
    bacterial_panicle_blight: {
        nama_penyakit: "Hawar Malai Bakteri (Bacterial Panicle Blight)",
        tingkat_risiko: "Tinggi",
        penanganan_agronomis: [
            "Hindari cekaman suhu tinggi saat fase pembungaan bila memungkinkan (atur waktu tanam)",
            "Gunakan benih sehat bersertifikat",
        ],
        penanganan_kimiawi: [
            "Konsultasikan ke penyuluh pertanian setempat untuk rekomendasi bakterisida spesifik",
        ],
    },
    blast: {
        nama_penyakit: "Blas (Blast)",
        tingkat_risiko: "Tinggi",
        penanganan_agronomis: [
            "Kurangi kepadatan tanam dan pemupukan nitrogen berlebih",
            "Jaga ketersediaan air yang stabil, hindari kekeringan pada fase vegetatif",
        ],
        penanganan_kimiawi: [
            "Aplikasi fungisida berbahan aktif tricyclazole atau azoxystrobin sesuai dosis anjuran label",
        ],
    },
    brown_spot: {
        nama_penyakit: "Bercak Coklat (Brown Spot)",
        tingkat_risiko: "Sedang",
        penanganan_agronomis: [
            "Perbaiki kesuburan tanah, terutama kalium, karena defisiensi hara memicu penyakit ini",
            "Gunakan benih sehat dan lakukan perlakuan benih (seed treatment) sebelum tanam",
        ],
        penanganan_kimiawi: [
            "Fungisida berbahan aktif mancozeb atau propiconazole dapat digunakan sesuai anjuran",
        ],
    },
    dead_heart: {
        nama_penyakit: "Dead Heart (akibat hama penggerek batang)",
        tingkat_risiko: "Tinggi",
        penanganan_agronomis: [
            "Ini gejala akibat hama penggerek batang, bukan penyakit jamur/bakteri -- fokus ke pengendalian hama",
            "Gunakan perangkap feromon untuk memantau populasi ngengat penggerek batang",
        ],
        penanganan_kimiawi: [
            "Insektisida sistemik sesuai anjuran PPL, aplikasikan pada fase vegetatif awal",
        ],
    },
    downy_mildew: {
        nama_penyakit: "Embun Bulu (Downy Mildew)",
        tingkat_risiko: "Sedang",
        penanganan_agronomis: [
            "Perbaiki drainase dan hindari kelembapan berlebih di sekitar tanaman",
            "Rotasi tanaman untuk memutus siklus patogen di lahan",
        ],
        penanganan_kimiawi: [
            "Fungisida berbahan aktif metalaxyl dapat digunakan sesuai anjuran label",
        ],
    },
    hispa: {
        nama_penyakit: "Hama Hispa (Rice Hispa)",
        tingkat_risiko: "Sedang",
        penanganan_agronomis: [
            "Ini disebabkan oleh hama kumbang, bukan penyakit -- lakukan sanitasi gulma di sekitar sawah",
            "Pangkas dan musnahkan daun yang terserang berat",
        ],
        penanganan_kimiawi: [
            "Insektisida kontak sesuai anjuran PPL bila serangan meluas",
        ],
    },
    normal: {
        nama_penyakit: "Sehat (Normal)",
        tingkat_risiko: "Tidak ada",
        penanganan_agronomis: [
            "Tanaman terdeteksi sehat, lanjutkan perawatan rutin",
            "Tetap lakukan pemantauan berkala untuk deteksi dini",
        ],
        penanganan_kimiawi: [],
    },
    tungro: {
        nama_penyakit: "Tungro",
        tingkat_risiko: "Tinggi",
        penanganan_agronomis: [
            "Kendalikan vektor wereng hijau (Nephotettix virescens) yang menyebarkan virus tungro",
            "Cabut dan musnahkan tanaman terinfeksi untuk mencegah penyebaran ke tanaman sehat",
            "Gunakan varietas tahan tungro pada musim tanam berikutnya",
        ],
        penanganan_kimiawi: [
            "Insektisida untuk mengendalikan populasi wereng vektor sesuai anjuran PPL",
        ],
    },
};

module.exports = RECOMMENDATIONS;