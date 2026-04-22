import { useNavigate, useLocation } from 'react-router-dom';
import { Zap, Folder } from 'lucide-react';

const NAV = [
  { id: 'upload', label: 'New Meeting', icon: Zap, path: '/' },
  { id: 'past', label: 'Past Meetings', icon: Folder, path: '/past' }
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <span className="logo-text">MINUTE<span>FORGE</span></span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(({ id, label, icon: Icon, path }) => {
          const active = location.pathname === path ||
            (id === 'upload' && location.pathname === '/processing') ||
            (id === 'upload' && location.pathname === '/results');
          return (
            <button
              key={id}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(path)}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="version-tag">MinuteForge v1.0</div>
      </div>
    </aside>
  );
}
