import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Login({ setIsLoggedIn }) {
    const navigate = useNavigate();
    const [view, setView] = useState('login'); // 'login', 'register', 'reset'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [msg, setMsg] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMsg(null);

        try {
            if (view === 'register') {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                setMsg('Registrasi berhasil! Silakan periksa email Anda (jika konfirmasi aktif) atau langsung masuk.');
                setView('login');
                setPassword('');
            } else if (view === 'login') {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.session) {
                    localStorage.setItem('paddycare_token', data.session.access_token);
                    setIsLoggedIn(true);
                    navigate('/dashboard');
                }
            } else if (view === 'reset') {
                // Mengirim email reset password via Supabase
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/login`, // Arahkan kembali ke halaman ini setelah reset
                });
                if (error) throw error;
                setMsg('Tautan pemulihan kata sandi telah dikirim ke email Anda.');
                setView('login');
            }
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan sistem.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center py-12 px-6">
            <div className="w-full max-w-md bg-white p-10 border border-[#1B2B22]/10 shadow-sm relative">
                
                <div className="absolute top-0 left-0 w-full h-1 bg-[#9B4A32]"></div>

                <div className="text-center mb-8">
                    <h1 className="font-serif text-3xl mb-2 text-[#1B2B22]">
                        {view === 'register' ? 'Buat Akun Baru' : view === 'reset' ? 'Pulihkan Akses' : 'Selamat Datang'}
                    </h1>
                    <p className="text-[#1B2B22]/60 text-sm">
                        {view === 'register' ? 'Bergabunglah untuk mulai menganalisis daun.' : 
                         view === 'reset' ? 'Masukkan email untuk mereset kata sandi.' : 
                         'Masuk untuk mengakses riwayat diagnosis kamu.'}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-[#9B4A32]/10 border border-[#9B4A32]/20 text-[#9B4A32] text-sm text-center">
                        {error}
                    </div>
                )}
                
                {msg && (
                    <div className="mb-6 p-4 bg-[#5C7A5A]/10 border border-[#5C7A5A]/20 text-[#5C7A5A] text-sm text-center">
                        {msg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#1B2B22]/50 mb-2">
                            Alamat Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-[#F6F1E4]/40 border border-[#1B2B22]/20 focus:border-[#9B4A32] focus:outline-none transition-colors text-[#1B2B22]"
                            placeholder="nama@email.com"
                        />
                    </div>

                    {/* Input Password disembunyikan saat mode Reset */}
                    {view !== 'reset' && (
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-xs font-mono uppercase tracking-wider text-[#1B2B22]/50">
                                    Kata Sandi
                                </label>
                                {view === 'login' && (
                                    <button
                                        type="button"
                                        onClick={() => { setView('reset'); setError(null); setMsg(null); }}
                                        className="text-xs text-[#9B4A32] hover:underline"
                                    >
                                        Lupa sandi?
                                    </button>
                                )}
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-[#F6F1E4]/40 border border-[#1B2B22]/20 focus:border-[#9B4A32] focus:outline-none transition-colors text-[#1B2B22]"
                                placeholder="Minimal 6 karakter"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3.5 mt-2 font-medium transition-colors ${
                            loading ? 'bg-[#1B2B22]/20 text-[#1B2B22]/50 cursor-not-allowed' : 'bg-[#1B2B22] text-[#F6F1E4] hover:bg-[#9B4A32]'
                        }`}
                    >
                        {loading ? 'Memproses...' : (view === 'register' ? 'Daftar Sekarang' : view === 'reset' ? 'Kirim Tautan Reset' : 'Masuk Sistem')}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-[#1B2B22]/10 text-center text-sm text-[#1B2B22]/60">
                    {view === 'register' ? 'Sudah punya akun? ' : view === 'reset' ? 'Ingat kata sandi? ' : 'Belum punya akun? '}
                    <button
                        type="button"
                        onClick={() => {
                            setView(view === 'login' ? 'register' : 'login');
                            setError(null);
                            setMsg(null);
                        }}
                        className="text-[#9B4A32] hover:underline font-medium"
                    >
                        {view === 'register' ? 'Masuk di sini' : view === 'reset' ? 'Kembali login' : 'Daftar sekarang'}
                    </button>
                </div>
            </div>
        </div>
    );
}