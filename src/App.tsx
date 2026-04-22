import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import TopBar from './components/Layout/TopBar';
import UploadPage from './pages/UploadPage';
import ProcessingPage from './pages/ProcessingPage';
import ResultsPage from './pages/ResultsPage';
import PastMeetingsPage from './pages/PastMeetingsPage';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 40 }}>🚧</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Coming soon</div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <TopBar />
          <Routes>
            <Route path="/"           element={<UploadPage />} />
            <Route path="/processing" element={<ProcessingPage />} />
            <Route path="/result/:id" element={<ResultsPage />} />
            <Route path="/past"       element={<PastMeetingsPage />} />
            <Route path="/templates"  element={<PlaceholderPage title="Templates" />} />
            <Route path="/settings"   element={<PlaceholderPage title="Settings" />} />
            <Route path="/help"       element={<PlaceholderPage title="Help" />} />
            <Route path="*"           element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
