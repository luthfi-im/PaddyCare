import { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient'; // Memanggil Supabase
import recommendations from '../recommendations';

// URL langsung ke server AI Python (Flask)
const ML_API_URL = 'http://localhost:8000';

const riskStyle = {
    Tinggi: 'bg-[#9B4A32]/10 text-[#9B4A32] border-[#9B4A32]/30',
    Sedang: 'bg-[#C9A130]/15 text-[#8A6C1E] border-[#C9A130]/40',
    Rendah: 'bg-[#5C7A5A]/10 text-[#3F5A3D] border-[#5C7A5A]/30',
};

export default function Dashboard({ setIsLoggedIn }) {
    const [tab, setTab] = useState('deteksi');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState(null);

    const fileInputRef = useRef(null);

    // Fungsi Logout menggunakan Supabase
    const logout = useCallback(async () => {
        await supabase.auth.signOut();
        localStorage.removeItem('paddycare_token');
        setIsLoggedIn(false);
    }, [setIsLoggedIn]);

    // Fungsi mengambil riwayat dari Supabase
    const fetchHistory = useCallback(async () => {
        setHistoryLoading(true);
        setHistoryError(null);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return logout();

            const { data, error } = await supabase
                .from('diagnosis_history')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setHistory(data || []);
        } catch (err) {
            setHistoryError(err.message || 'Gagal memuat riwayat.');
        } finally {
            setHistoryLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        if (tab === 'riwayat') fetchHistory();
    }, [tab, fetchHistory]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const triggerFileInput = () => fileInputRef.current.click();

    // Fungsi utama: Deteksi AI + Simpan ke Supabase
    const handlePredict = async () => {
        if (!imageFile) return setError('Silakan pilih foto terlebih dahulu.');
        setLoading(true);
        setError(null);
        
        try {
            // 1. Cek User aktif
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Sesi berakhir, silakan login ulang.");

            // 2. Minta AI (Flask) menganalisis gambar
            const formData = new FormData();
            formData.append('image', imageFile);

            const mlResponse = await fetch(`${ML_API_URL}/predict`, {
                method: 'POST',
                body: formData,
            });

            if (!mlResponse.ok) throw new Error('Gagal memproses gambar di server AI');
            const rawMlData = await mlResponse.json();

            // 3. Cocokkan prediksi mentah Flask dengan buku pintar rekomendasi lokal
            // (Sesuaikan key rawMlData.class jika output Flask kamu bernama 'predicted_class' atau 'nama_penyakit')
            const predictedClass = rawMlData.class || rawMlData.predicted_class || rawMlData.disease || rawMlData.nama_penyakit;
            const confidenceValue = rawMlData.confidence || rawMlData.prediksi?.confidence || 0;

            const dataRekomendasi = recommendations[predictedClass];

            if (!dataRekomendasi) {
                throw new Error(`Data rekomendasi untuk "${predictedClass}" tidak ditemukan di file recommendations.js`);
            }

            // 4. Rangkai ulang menjadi struktur yang dikenali oleh UI Dashboard
            const mlData = {
                prediksi: {
                    confidence: confidenceValue
                },
                rekomendasi: {
                    nama_penyakit: dataRekomendasi.nama_penyakit || predictedClass,
                    tingkat_risiko: dataRekomendasi.tingkat_risiko || "Sedang",
                    penanganan_agronomis: dataRekomendasi.penanganan_agronomis || [],
                    penanganan_kimiawi: dataRekomendasi.penanganan_kimiawi || []
                }
            };

            // 5. Simpan Gambar ke Supabase Storage (Bucket: paddy-images)
            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${user.id}-${Date.now()}.${fileExt}`;
            
            const { error: uploadError } = await supabase.storage
                .from('paddy-images')
                .upload(fileName, imageFile);
                
            if (uploadError) throw new Error('Gagal mengunggah gambar ke penyimpanan.');

            // Tampilkan hasil di layar
            setResult(mlData);

        } catch (err) {
            setError(err.message || 'Terjadi kesalahan sistem.');
        } finally {
            setLoading(false);
        }
    };

    const resetDeteksi = () => {
        setImageFile(null);
        setImagePreview(null);
        setResult(null);
        setError(null);
    };

    // Fungsi menghapus riwayat di Supabase
    const clearHistory = async () => {
        if (!confirm('Hapus semua riwayat deteksi kamu?')) return;
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return logout();

            const { error } = await supabase
                .from('diagnosis_history')
                .delete()
                .eq('user_id', user.id);

            if (error) throw error;
            setHistory([]);
        } catch (err) {
            setHistoryError(err.message || 'Gagal menghapus riwayat.');
        }
    };

    return (
        <div className="h-screen overflow-y-auto bg-[#F6F1E4] text-[#1B2B22] flex flex-col">
            {/* TOPBAR */}
            <header className="border-b border-[#1B2B22]/10 bg-[#F6F1E4]/95 backdrop-blur sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
                    <span className="font-serif text-lg">
                        Paddy<span className="text-[#9B4A32]">Care</span>
                    </span>
                    <button onClick={logout} className="text-sm text-[#1B2B22]/50 hover:text-[#9B4A32] transition-colors font-medium">
                        Keluar
                    </button>
                </div>
            </header>

            {/* TABS */}
            <div className="border-b border-[#1B2B22]/10 bg-[#F6F1E4]">
                <div className="max-w-6xl mx-auto px-6 flex gap-8">
                    {[
                        { id: 'deteksi', label: 'Deteksi' },
                        { id: 'riwayat', label: 'Riwayat Deteksi' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={`py-4 text-sm font-medium border-b-2 -mb-px transition-colors ${
                                tab === t.id ? 'border-[#9B4A32] text-[#1B2B22]' : 'border-transparent text-[#1B2B22]/40 hover:text-[#1B2B22]/70'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* CONTENT */}
            <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12">
                {tab === 'deteksi' ? (
                    <div className="grid lg:grid-cols-2 gap-10">
                        {/* UPLOAD */}
                        <div>
                            <h2 className="font-serif text-2xl mb-2">Unggah foto daun</h2>
                            <p className="text-sm text-[#1B2B22]/55 mb-6">Foto yang jelas dan cukup cahaya membantu akurasi diagnosis.</p>

                            <div
                                onClick={triggerFileInput}
                                className={`cursor-pointer border transition-colors flex flex-col items-center justify-center p-8 ${
                                    imagePreview ? 'border-[#5C7A5A]/40 bg-[#5C7A5A]/[0.04]' : 'border-dashed border-[#1B2B22]/25 hover:border-[#9B4A32]'
                                }`}
                                style={{ minHeight: '320px' }}
                            >
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview daun" className="max-h-64 object-contain" />
                                ) : (
                                    <div className="text-center">
                                        <div className="w-12 h-12 mx-auto mb-4 border border-[#1B2B22]/25 flex items-center justify-center">
                                            <svg className="w-5 h-5 text-[#1B2B22]/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium text-[#1B2B22]/70">Klik untuk memotret atau pilih file</p>
                                        <p className="text-xs text-[#1B2B22]/40 mt-1 font-mono">JPG · PNG</p>
                                    </div>
                                )}
                                <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                            </div>

                            <div className="mt-4 flex gap-3">
                                <button
                                    onClick={handlePredict}
                                    disabled={!imageFile || loading}
                                    className={`flex-1 py-3.5 font-medium transition-colors ${
                                        !imageFile || loading
                                            ? 'bg-[#1B2B22]/15 text-[#1B2B22]/40 cursor-not-allowed'
                                            : 'bg-[#1B2B22] text-[#F6F1E4] hover:bg-[#9B4A32]'
                                    }`}
                                >
                                    {loading ? 'Menganalisis…' : 'Mulai analisis'}
                                </button>
                                {imagePreview && (
                                    <button
                                        onClick={resetDeteksi}
                                        className="px-5 py-3.5 border border-[#9B4A32]/40 text-[#9B4A32] font-medium hover:bg-[#9B4A32]/5 transition-colors"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>

                            {error && <p className="mt-4 text-sm bg-[#9B4A32]/10 text-[#9B4A32] px-4 py-3 border border-[#9B4A32]/25">{error}</p>}
                        </div>

                        {/* RESULT */}
                        <div>
                            <h2 className="font-serif text-2xl mb-2">Hasil diagnosis</h2>
                            <p className="text-sm text-[#1B2B22]/55 mb-6">Muncul otomatis setelah analisis selesai.</p>

                            {!result && !loading && (
                                <div className="h-[320px] border border-dashed border-[#1B2B22]/15 flex items-center justify-center text-center px-8">
                                    <p className="text-sm text-[#1B2B22]/40">Belum ada foto yang dianalisis.</p>
                                </div>
                            )}

                            {loading && (
                                <div className="h-[320px] border border-[#1B2B22]/10 flex items-center justify-center">
                                    <div className="flex items-center gap-3 text-[#1B2B22]/50 font-mono text-sm">
                                        <span className="w-2 h-2 bg-[#C9A130] rounded-full animate-pulse" />
                                        memproses citra…
                                    </div>
                                </div>
                            )}

                            {result && !loading && (
                                <div className="border border-[#1B2B22]/10">
                                    <div className="p-6 border-b border-[#1B2B22]/10">
                                        <div className="flex items-start justify-between mb-3">
                                            <p className="font-mono text-xs uppercase tracking-widest text-[#1B2B22]/45">Identifikasi penyakit</p>
                                            <span
                                                className={`px-2.5 py-1 text-xs font-medium border ${
                                                    riskStyle[result.rekomendasi.tingkat_risiko] || riskStyle.Rendah
                                                }`}
                                            >
                                                Risiko {result.rekomendasi.tingkat_risiko}
                                            </span>
                                        </div>
                                        <h3 className="font-serif text-2xl mb-1">{result.rekomendasi.nama_penyakit}</h3>
                                        <p className="font-mono text-sm text-[#9B4A32]">{(result.prediksi.confidence * 100).toFixed(1)}% keyakinan</p>
                                    </div>

                                    {result.rekomendasi.penanganan_agronomis?.length > 0 && (
                                        <RecommendationBlock title="Penanganan agronomis" items={result.rekomendasi.penanganan_agronomis} />
                                    )}
                                    {result.rekomendasi.penanganan_kimiawi?.length > 0 && (
                                        <RecommendationBlock title="Penanganan kimiawi" items={result.rekomendasi.penanganan_kimiawi} last />
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="font-serif text-2xl mb-1">Riwayat deteksi</h2>
                                <p className="text-sm text-[#1B2B22]/55">Tersimpan di akunmu, bisa diakses dari perangkat manapun.</p>
                            </div>
                            {history.length > 0 && (
                                <button onClick={clearHistory} className="text-sm text-[#9B4A32] hover:underline font-medium">
                                    Hapus semua
                                </button>
                            )}
                        </div>

                        {historyLoading && <p className="text-sm text-[#1B2B22]/45 font-mono">memuat riwayat…</p>}
                        {historyError && <p className="text-sm text-[#9B4A32]">{historyError}</p>}

                        {!historyLoading && !historyError && history.length === 0 && (
                            <div className="h-[280px] border border-dashed border-[#1B2B22]/15 flex items-center justify-center text-center px-8">
                                <p className="text-sm text-[#1B2B22]/40">Belum ada riwayat. Hasil deteksi akan muncul di sini setelah kamu menganalisis foto.</p>
                            </div>
                        )}

                        {!historyLoading && history.length > 0 && (
                            <div className="border-t border-[#1B2B22]/10">
                                {history.map((h) => (
                                    <div key={h.id} className="flex items-center gap-5 py-4 border-b border-[#1B2B22]/10">
                                        <div className="w-16 h-16 bg-[#1B2B22]/5 shrink-0 overflow-hidden">
                                            <img src={h.image_url} alt={h.disease_name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-serif text-lg truncate">{h.disease_name}</p>
                                            <p className="text-xs text-[#1B2B22]/45 font-mono mt-0.5">
                                                {new Date(h.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </p>
                                        </div>
                                        <span className={`px-2.5 py-1 text-xs font-medium border shrink-0 ${riskStyle[h.risk_level] || riskStyle.Rendah}`}>
                                            {h.risk_level}
                                        </span>
                                        <span className="font-mono text-sm text-[#9B4A32] shrink-0 w-16 text-right">
                                            {(h.confidence * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

function RecommendationBlock({ title, items, last }) {
    return (
        <div className={`p-6 ${last ? '' : 'border-b border-[#1B2B22]/10'}`}>
            <p className="font-mono text-xs uppercase tracking-widest text-[#1B2B22]/45 mb-3">{title}</p>
            <ul className="space-y-2">
                {items.map((item, i) => (
                    <li key={i} className="flex gap-3 text-sm text-[#1B2B22]/75 leading-relaxed">
                        <span className="text-[#C9A130] mt-1">—</span>
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}