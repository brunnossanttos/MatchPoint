import { NavLink, Link, Outlet } from 'react-router-dom';
import { Trophy, Users, Swords, Home } from 'lucide-react';

const nav = [
  { to: '/home',         icon: Home,   label: 'Home' },
  { to: '/championships', icon: Trophy, label: 'Campeonatos' },
  { to: '/teams',         icon: Users,  label: 'Times' },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen" style={{ background: '#0d0d0d' }}>
      {/* Sidebar */}
      <aside
        className="w-56 flex-shrink-0 flex flex-col py-6 px-4 gap-1"
        style={{ background: '#111', borderRight: '1px solid rgba(255,255,255,0.07)' }}
      >
        <Link to="/home" className="flex items-center gap-2 mb-8 px-2 hover:opacity-80 transition-opacity">
          <Swords size={22} color="#75c017" />
          <span
            className="text-lg font-bold tracking-wide"
            style={{ fontFamily: 'Poppins, sans-serif', color: '#75c017' }}
          >
            MatchPoint
          </span>
        </Link>

        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'text-[#75c017] bg-[#75c017]/10'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
