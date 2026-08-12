import { Link } from 'react-router-dom';

const stats = [
    { value: '10', unit: 'kelas', label: 'penyakit & daun sehat yang dikenali' },
    { value: '85.21', unit: '%', label: 'akurasi model pada data uji' },
    { value: '<3', unit: 'detik', label: 'waktu analisis per foto' },
];

const steps = [
    {
        n: '01',
        title: 'Foto daun',
        desc: 'Ambil foto daun padi langsung dari lahan menggunakan kamera ponsel tidak perlu alat khusus.',
    },
    {
        n: '02',
        title: 'Model menganalisis',
        desc: 'CNN berbasis MobileNetV2 membaca pola visual daun dan mencocokkannya dengan 10 kelas kondisi.',
    },
    {
        n: '03',
        title: 'Rekomendasi keluar',
        desc: 'Hasil diagnosis dipetakan ke penanganan agronomis dan kimiawi yang bisa langsung dijalankan.',
    },
];

export default function Home() {
    return (
        <div className="bg-[#F6F1E4] text-[#1B2B22]">
            {/* HERO */}
            <section className="relative overflow-hidden border-b border-[#1B2B22]/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-[1.1fr_0.9fr] gap-16 items-center py-20 lg:py-28">
                    {/* Left: copy */}
                    <div>
                        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#9B4A32] mb-6">
                            <span className="w-6 h-px bg-[#9B4A32]" />
                            Luthfi Isa Majid &middot; Riset Deteksi Dini
                        </div>
                        <h1 className="font-serif text-5xl md:text-6xl lg:text-[64px] leading-[1.05] tracking-tight mb-6">
                            Daun padi bicara
                            <br />
                            <span className="italic text-[#9B4A32]">sebelum</span> panen rugi.
                        </h1>
                        <p className="text-lg text-[#1B2B22]/70 max-w-md mb-10 leading-relaxed">
                            PaddyCare membaca gejala di permukaan daun lewat citra, lalu menerjemahkannya
                            jadi diagnosis dan langkah penanganan dalam hitungan detik, langsung dari ponsel.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link
                                to="/login"
                                className="px-7 py-3.5 bg-[#1B2B22] text-[#F6F1E4] font-medium rounded-none hover:bg-[#9B4A32] transition-colors"
                            >
                                Mulai deteksi →
                            </Link>
                            <Link
                                to="/about"
                                className="px-7 py-3.5 border border-[#1B2B22]/30 font-medium hover:border-[#1B2B22] transition-colors"
                            >
                                Pelajari sistemnya
                            </Link>
                        </div>
                    </div>

                    {/* Right: diagnostic scan card */}
                    <div className="relative">
                        <div className="bg-[#1B2B22] text-[#F6F1E4] p-8 relative">
                            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[#F6F1E4]/50 mb-6">
                                <span>scan_003.jpg</span>
                                <span className="text-[#C9A130]">analyzing</span>
                            </div>

                            {/* stylised leaf scan */}
                            <div className="relative h-56 mb-6 border border-[#F6F1E4]/15">
                                <svg viewBox="0 0 240 220" className="w-full h-full">
                                    <path
                                        d="M120 10 C 60 40, 20 100, 30 190 C 90 200, 190 180, 210 100 C 220 50, 170 15, 120 10 Z"
                                        fill="none"
                                        stroke="#5C7A5A"
                                        strokeWidth="1.5"
                                    />
                                    <path d="M120 20 C 100 90, 100 140, 120 195" stroke="#5C7A5A" strokeWidth="1" fill="none" />
                                    <circle cx="95" cy="95" r="16" fill="#9B4A32" opacity="0.35" />
                                    <circle cx="140" cy="130" r="10" fill="#9B4A32" opacity="0.35" />
                                    <line x1="0" y1="60" x2="240" y2="60" stroke="#C9A130" strokeWidth="0.5" strokeDasharray="4 4" />
                                    <line x1="0" y1="150" x2="240" y2="150" stroke="#C9A130" strokeWidth="0.5" strokeDasharray="4 4" />
                                </svg>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-mono text-[#F6F1E4]/50 mb-1">terdeteksi</div>
                                    <div className="text-xl font-serif italic">Brown Spot</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-mono text-[#F6F1E4]/50 mb-1">confidence</div>
                                    <div className="text-xl font-mono text-[#C9A130]">86.1%</div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute -bottom-4 -right-4 w-full h-full border border-[#1B2B22]/15 -z-10" />
                    </div>
                </div>
            </section>

            {/* STATS STRIP */}
            <section className="border-b border-[#1B2B22]/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#1B2B22]/10">
                    {stats.map((s) => (
                        <div key={s.label} className="py-10 sm:px-10 first:pl-0">
                            <div className="font-mono text-4xl md:text-5xl text-[#9B4A32]">
                                {s.value}
                                <span className="text-xl align-top ml-1">{s.unit}</span>
                            </div>
                            <p className="mt-2 text-sm text-[#1B2B22]/60 max-w-[22ch]">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
                <h2 className="font-serif text-3xl md:text-4xl mb-16 max-w-xl">
                    Tiga langkah, dari foto ke keputusan lapangan.
                </h2>
                <div className="grid md:grid-cols-3 gap-px bg-[#1B2B22]/10">
                    {steps.map((s) => (
                        <div key={s.n} className="bg-[#F6F1E4] p-8">
                            <div className="font-mono text-sm text-[#9B4A32] mb-4">{s.n}</div>
                            <h3 className="font-serif text-xl mb-3">{s.title}</h3>
                            <p className="text-[#1B2B22]/65 text-sm leading-relaxed">{s.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CLOSING CTA */}
            <section className="bg-[#1B2B22] text-[#F6F1E4]">
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9A130] mb-4">Mulai sekarang</p>
                        <h2 className="font-serif text-3xl md:text-4xl max-w-lg leading-tight">
                            Diagnosis daun padi pertama Anda cuma butuh satu foto.
                        </h2>
                    </div>
                    <Link
                        to="/dashboard"
                        className="shrink-0 px-8 py-4 bg-[#F6F1E4] text-[#1B2B22] font-medium hover:bg-[#C9A130] transition-colors"
                    >
                        Buka dashboard →
                    </Link>
                </div>
            </section>
        </div>
    );
}