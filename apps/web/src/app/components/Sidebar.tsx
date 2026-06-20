import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { label: 'Home', href: '/', icon: '🏠' },
  { label: 'Buscar', href: '#', icon: '🔍' },
  { label: 'Sua Biblioteca', href: '#', icon: '📚' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-60 h-full flex-shrink-0 p-2 bg-theme-background">
      <div className="bg-theme-surface rounded-lg p-4 mb-2">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="text-theme-primary text-2xl">●</span>
          Server Drive
        </Link>
      </div>
      <nav className="bg-theme-surface rounded-lg p-2 flex-1">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.label}>
              <Link
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition ${
                  location.pathname === item.href
                    ? 'text-white bg-white/10'
                    : 'text-theme-muted hover:text-white'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-4 border-t border-white/10">
          <Link
            to="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition ${
              location.pathname.startsWith('/admin')
                ? 'text-white bg-white/10'
                : 'text-theme-muted hover:text-white'
            }`}
          >
            <span>⚙️</span>
            Dashboard
          </Link>
        </div>
      </nav>
    </aside>
  );
}
