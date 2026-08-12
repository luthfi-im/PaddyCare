import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function AppContent({ isLoggedIn, setIsLoggedIn }) {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');
  
  // State untuk mengontrol Hamburger Menu di mode Mobile
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div
      className={`bg-[#F6F1E4] flex flex-col font-sans text-[#1B2B22] selection:bg-[#C9A130]/30 ${
        isDashboard ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      {!isDashboard && (
        <nav className="sticky top-0 z-50 bg-[#F6F1E4]/90 backdrop-blur-md border-b border-[#1B2B22]/10 transition-all">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex justify-between items-center h-16">
              
              {/* Logo */}
              <Link 
                to="/" 
                className="font-serif text-xl tracking-tight shrink-0"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Paddy<span className="text-[#9B4A32]">Care</span>
              </Link>

              {/* Navigasi Desktop (Disembunyikan di Mobile) */}
              <div className="hidden md:flex items-center gap-8">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive ? 'text-[#9B4A32]' : 'text-[#1B2B22]/55 hover:text-[#1B2B22]'
                    }`
                  }
                >
                  Beranda
                </NavLink>
                <NavLink
                  to="/about"
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive ? 'text-[#9B4A32]' : 'text-[#1B2B22]/55 hover:text-[#1B2B22]'
                    }`
                  }
                >
                  Tentang
                </NavLink>
              </div>

              {/* Bagian Kanan: Tombol Login & Hamburger */}
              <div className="flex items-center gap-3 sm:gap-5">
                <Link
                  to="/login"
                  className="px-4 py-2 sm:px-5 sm:py-2.5 bg-[#1B2B22] text-[#F6F1E4] text-xs sm:text-sm font-medium hover:bg-[#9B4A32] transition-colors shrink-0"
                >
                  Masuk / Daftar
                </Link>

                {/* Tombol Hamburger (Hanya tampil di ukuran Mobile) */}
                <button
                  className="md:hidden text-[#1B2B22] p-1 focus:outline-none flex items-center justify-center"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label="Toggle Menu"
                >
                  {isMobileMenuOpen ? (
                    // Ikon Silang (Tutup)
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    // Ikon Garis Tiga (Menu)
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Menu Dropdown Mobile */}
          {isMobileMenuOpen && (
            <div className="md:hidden bg-[#F6F1E4] border-t border-[#1B2B22]/10 px-6 py-4 space-y-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
              <NavLink
                to="/"
                end
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block text-base font-medium transition-colors ${
                    isActive ? 'text-[#9B4A32]' : 'text-[#1B2B22]/70 hover:text-[#1B2B22]'
                  }`
                }
              >
                Beranda
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block text-base font-medium transition-colors ${
                    isActive ? 'text-[#9B4A32]' : 'text-[#1B2B22]/70 hover:text-[#1B2B22]'
                  }`
                }
              >
                Tentang
              </NavLink>
            </div>
          )}
        </nav>
      )}

      <main className={isDashboard ? 'h-full w-full' : 'flex-grow flex flex-col relative'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
          <Route
            path="/dashboard"
            element={isLoggedIn ? <Dashboard setIsLoggedIn={setIsLoggedIn} /> : <Navigate to="/login" />}
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('paddycare_token'));
  return (
    <Router>
      <AppContent isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
    </Router>
  );
}

export default App;