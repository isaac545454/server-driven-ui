import { Link, Outlet, useLocation } from 'react-router-dom';

export function DashboardLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <header className="border-b border-white/10 bg-spotify-dark">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/admin" className="font-bold text-lg flex items-center gap-2">
              <span className="text-spotify-green">●</span>
              SDUI Dashboard
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link
                to="/admin"
                className={
                  location.pathname === '/admin'
                    ? 'text-white'
                    : 'text-spotify-light hover:text-white'
                }
              >
                Telas
              </Link>
            </nav>
          </div>
          <Link
            to="/"
            className="text-sm text-spotify-light hover:text-white transition"
          >
            ← Voltar ao App
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
