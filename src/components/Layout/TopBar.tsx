import { UserCircle } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="topbar">
      <div style={{ flex: 1 }} />
      <div style={{ color: 'var(--sidebar-muted)', cursor: 'pointer' }}>
        <UserCircle size={24} />
      </div>
    </header>
  );
}
