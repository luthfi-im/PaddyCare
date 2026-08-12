import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000';

const COPY = {
    login: {
        eyebrow: 'Akses sistem',
        heading: 'Setiap login adalah satu langkah lebih dekat ke panen yang aman.',
        body: 'Masuk untuk mengakses alat deteksi AI dan riwayat pemeriksaan lahan kamu.',
    },
    register: {
        eyebrow: 'Bergabung',
        heading: 'Mulai pantau kesehatan lahan padi kamu dari sekarang.',
        body: 'Daftar akun baru untuk menyimpan riwayat deteksi dan rekomendasi penanganan.',
    },
    forgot: {
        eyebrow: 'Pemulihan akun',
        heading: 'Kelupaan bisa terjadi, akunnya tetap aman.',
        body: 'Masukkan username atau email terdaftar, kami kirimkan tautan atur ulang password.',
    },
};

export default function Login({ setIsLoggedIn }) {
    const [view, setView] = useState('login'); // 'login' | 'register' | 'forgot'
    const [form, setForm] = useState({ username: '', password: '', confirmPassword: '', email: '', identifier: '' });
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

    const switchView = (next) => {
        setView(next);
        setError('');
        setNotice('');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!form.username || !form.password) {
            setError('Username dan password wajib diisi.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: form.username, password: form.password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Gagal masuk.');

            localStorage.setItem('paddycare_token', data.token);
            localStorage.setItem('paddycare_user', JSON.stringify(data.user));
            setIsLoggedIn(true);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!form.username || !form.email || !form.password || !form.confirmPassword) {
            setError('Semua kolom wajib diisi.');
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError('Konfirmasi password tidak sama.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: form.username, email: form.email, password: form.password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Gagal membuat akun.');

            setNotice('Akun berhasil dibuat. Silakan masuk dengan akun barumu.');
            setForm((f) => ({ ...f, password: '', confirmPassword: '' }));
            setView('login');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleForgot = async (e) => {
        e.preventDefault();
        if (!form.identifier) {
            setError('Masukkan username atau email terdaftar.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: form.identifier }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Gagal mengirim tautan reset.');
            setNotice(data.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const copy = COPY[view];

    return (
        <div className="min-h-[calc(100vh-64px)] bg-[#F6F1E4] text-[#1B2B22] grid lg:grid-cols-2">
            {/* LEFT: brand panel */}
            <div className="hidden lg:flex flex-col justify-between bg-[#1B2B22] text-[#F6F1E4] p-12 relative overflow-hidden">
                <div className="relative z-10">
                    <Link to="/" className="font-serif text-xl">
                        Paddy<span className="text-[#C9A130]">Care</span>
                    </Link>
                </div>

                <div className="relative z-10 max-w-sm">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9A130] mb-6">{copy.eyebrow}</p>
                    <h1 className="font-serif text-4xl leading-[1.15] mb-6">{copy.heading}</h1>
                    <p className="text-[#F6F1E4]/60 text-sm leading-relaxed">{copy.body}</p>
                </div>

                <div className="relative z-10 font-mono text-xs text-[#F6F1E4]/40">
                    STT Cipasung &middot; Riset Deteksi Dini
                </div>

                <svg className="absolute inset-0 w-full h-full opacity-[0.06]" preserveAspectRatio="none">
                    <line x1="0" y1="30%" x2="100%" y2="30%" stroke="#C9A130" strokeWidth="1" />
                    <line x1="0" y1="65%" x2="100%" y2="65%" stroke="#C9A130" strokeWidth="1" />
                </svg>
            </div>

            {/* RIGHT: form */}
            <div className="flex items-center justify-center px-6 py-16">
                <div className="w-full max-w-sm">
                    <div className="lg:hidden mb-10">
                        <Link to="/" className="font-serif text-xl text-[#1B2B22]">
                            Paddy<span className="text-[#9B4A32]">Care</span>
                        </Link>
                    </div>

                    {view !== 'forgot' && (
                        <div className="flex gap-6 mb-10 border-b border-[#1B2B22]/10">
                            {['login', 'register'].map((v) => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => switchView(v)}
                                    className={`pb-3 text-sm font-medium border-b-2 -mb-px transition-colors ${view === v
                                            ? 'border-[#9B4A32] text-[#1B2B22]'
                                            : 'border-transparent text-[#1B2B22]/40 hover:text-[#1B2B22]/70'
                                        }`}
                                >
                                    {v === 'login' ? 'Masuk' : 'Daftar'}
                                </button>
                            ))}
                        </div>
                    )}

                    {view === 'forgot' && (
                        <>
                            <h2 className="font-serif text-3xl mb-2">Lupa password</h2>
                            <p className="text-sm text-[#1B2B22]/55 mb-10">{copy.body}</p>
                        </>
                    )}

                    {notice && (
                        <p className="mb-6 text-sm bg-[#5C7A5A]/10 text-[#3F5A3D] px-4 py-3 border border-[#5C7A5A]/25">
                            {notice}
                        </p>
                    )}
                    {error && (
                        <p className="mb-6 text-sm text-[#9B4A32] font-medium" role="alert">
                            {error}
                        </p>
                    )}

                    {view === 'login' && (
                        <form className="space-y-6" onSubmit={handleLogin} noValidate>
                            <Field label="Username" value={form.username} onChange={update('username')} autoComplete="username" placeholder="nama pengguna" />
                            <Field
                                label="Password"
                                type="password"
                                value={form.password}
                                onChange={update('password')}
                                autoComplete="current-password"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => switchView('forgot')}
                                className="text-sm text-[#9B4A32] hover:underline -mt-2 block"
                            >
                                Lupa password?
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 bg-[#1B2B22] text-[#F6F1E4] font-medium hover:bg-[#9B4A32] transition-colors mt-2 disabled:opacity-50"
                            >
                                {loading ? 'Memproses…' : 'Masuk sistem →'}
                            </button>
                        </form>
                    )}

                    {view === 'register' && (
                        <form className="space-y-6" onSubmit={handleRegister} noValidate>
                            <Field label="Username" value={form.username} onChange={update('username')} autoComplete="username" placeholder="nama pengguna" />
                            <Field label="Email" type="email" value={form.email} onChange={update('email')} autoComplete="email" placeholder="nama@email.com" />
                            <Field
                                label="Password"
                                type="password"
                                value={form.password}
                                onChange={update('password')}
                                autoComplete="new-password"
                                placeholder="minimal 8 karakter"
                            />
                            <Field
                                label="Konfirmasi password"
                                type="password"
                                value={form.confirmPassword}
                                onChange={update('confirmPassword')}
                                autoComplete="new-password"
                                placeholder="ulangi password"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 bg-[#1B2B22] text-[#F6F1E4] font-medium hover:bg-[#9B4A32] transition-colors mt-2 disabled:opacity-50"
                            >
                                {loading ? 'Memproses…' : 'Buat akun →'}
                            </button>
                        </form>
                    )}

                    {view === 'forgot' && (
                        <form className="space-y-6" onSubmit={handleForgot} noValidate>
                            <Field
                                label="Username atau email"
                                value={form.identifier}
                                onChange={update('identifier')}
                                autoComplete="username"
                                placeholder="nama pengguna atau email"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 bg-[#1B2B22] text-[#F6F1E4] font-medium hover:bg-[#9B4A32] transition-colors mt-2 disabled:opacity-50"
                            >
                                {loading ? 'Mengirim…' : 'Kirim tautan reset →'}
                            </button>
                            <button
                                type="button"
                                onClick={() => switchView('login')}
                                className="block text-sm text-[#1B2B22]/50 hover:text-[#9B4A32] transition-colors"
                            >
                                ← Kembali ke halaman masuk
                            </button>
                        </form>
                    )}

                    {view !== 'forgot' && (
                        <Link to="/" className="block mt-8 text-sm text-[#1B2B22]/50 hover:text-[#9B4A32] transition-colors">
                            ← Kembali ke beranda
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}

function Field({ label, type = 'text', value, onChange, autoComplete, placeholder }) {
    return (
        <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-[#1B2B22]/50 mb-2">{label}</label>
            <input
                type={type}
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
                placeholder={placeholder}
                className="w-full px-0 py-3 bg-transparent border-0 border-b border-[#1B2B22]/25 focus:border-[#9B4A32] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#1B2B22]/30"
            />
        </div>
    );
}