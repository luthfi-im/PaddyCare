const specs = [
    { label: 'Arsitektur', value: 'MobileNetV2', note: 'transfer learning' },
    { label: 'Kelas', value: '10', note: '9 penyakit + 1 sehat' },
    { label: 'Epoch', value: '50', note: 'siklus pelatihan' },
    { label: 'Akurasi uji', value: '85.21%', note: 'data uji 1.562 citra' },
];

const classes = [
    'Bacterial Leaf Blight',
    'Bacterial Leaf Streak',
    'Bacterial Panicle Blight',
    'Blast',
    'Brown Spot',
    'Dead Heart',
    'Downy Mildew',
    'Hispa',
    'Tungro',
    'Normal (Sehat)',
];

export default function About() {
    return (
        <div className="bg-[#F6F1E4] text-[#1B2B22]">
            {/* INTRO */}
            <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-16 border-b border-[#1B2B22]/10">
                <div className="max-w-2xl">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#9B4A32] mb-6">Tentang PaddyCare</p>
                    <h1 className="font-serif text-4xl md:text-5xl leading-[1.1] mb-6">
                        Riset kecil dari Tasikmalaya, untuk masalah yang dihadapi petani setiap musim.
                    </h1>
                    <p className="text-lg text-[#1B2B22]/70 leading-relaxed">
                        PaddyCare dibangun sebagai penelitian terapan di Sekolah Tinggi Teknologi Cipasung —
                        mencoba menjawab satu pertanyaan sederhana: bisakah gejala penyakit daun padi dikenali
                        secepat dan seakurat mungkin, tanpa harus menunggu penyuluh datang ke lahan?
                    </p>
                </div>
            </section>

            {/* MODEL SPECS */}
            <section className="border-b border-[#1B2B22]/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
                    <h2 className="font-serif text-2xl mb-10">Di balik layar</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[#1B2B22]/10">
                        {specs.map((s) => (
                            <div key={s.label} className="bg-[#F6F1E4] p-6">
                                <p className="font-mono text-xs uppercase tracking-widest text-[#1B2B22]/45 mb-3">{s.label}</p>
                                <p className="font-mono text-3xl text-[#9B4A32] mb-1">{s.value}</p>
                                <p className="text-xs text-[#1B2B22]/50">{s.note}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* NARRATIVE + CLASS LIST */}
            <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-16">
                <div className="space-y-8">
                    <div>
                        <h3 className="font-serif text-xl mb-3">Bagaimana model belajar</h3>
                        <p className="text-[#1B2B22]/70 leading-relaxed">
                            Model dilatih di atas citra daun padi yang diambil langsung dari lahan, dilengkapi
                            dataset publik Paddy Doctor untuk memperkaya variasi. Setiap gambar melalui tahap
                            resizing, normalisasi, dan augmentasi — rotasi, flipping, perubahan kecerahan — agar
                            model tidak hanya menghafal kondisi pencahayaan tertentu.
                        </p>
                    </div>
                    <div>
                        <h3 className="font-serif text-xl mb-3">Seberapa bisa diandalkan</h3>
                        <p className="text-[#1B2B22]/70 leading-relaxed">
                            Pada data uji sebanyak 1.562 citra, model mencapai akurasi keseluruhan 85,21% dalam
                            membedakan 10 kelas kondisi daun. Performa tertinggi ada pada kelas dengan gejala visual
                            yang khas, sementara beberapa penyakit dengan sampel latih terbatas masih jadi area yang
                            terus diperbaiki di iterasi berikutnya.
                        </p>
                    </div>
                    <div>
                        <h3 className="font-serif text-xl mb-3">Langkah berikutnya</h3>
                        <p className="text-[#1B2B22]/70 leading-relaxed">
                            Pengembangan lanjutan diarahkan ke penambahan data latih untuk kelas minoritas,
                            eksplorasi arsitektur yang lebih dalam, serta fitur prediksi hasil panen dan
                            rekomendasi waktu tanam berbasis data historis.
                        </p>
                    </div>
                </div>

                {/* CLASS LIST */}
                <div className="bg-[#1B2B22] text-[#F6F1E4] p-8 h-fit">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#F6F1E4]/50 mb-6">
                        10 kelas yang dikenali
                    </p>
                    <ol className="space-y-0">
                        {classes.map((c, i) => (
                            <li
                                key={c}
                                className="flex items-baseline gap-4 py-2.5 border-b border-[#F6F1E4]/10 last:border-0"
                            >
                                <span className="font-mono text-xs text-[#C9A130] w-5">{String(i + 1).padStart(2, '0')}</span>
                                <span className="text-sm">{c}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* CREDIT */}
            <section className="bg-[#1B2B22]/[0.03] border-t border-[#1B2B22]/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
                    <div className="w-14 h-14 rounded-full bg-[#9B4A32] text-[#F6F1E4] flex items-center justify-center font-serif text-xl shrink-0">
                        LM
                    </div>
                    <div>
                        <p className="font-serif text-lg">Luthfi Isa Majid</p>
                        <p className="text-sm text-[#1B2B22]/55">
                            Peneliti tunggal &middot; Sekolah Tinggi Teknologi Cipasung, Tasikmalaya
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}