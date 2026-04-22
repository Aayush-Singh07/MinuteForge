import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Loader2, MoreHorizontal, FileText, Calendar, ArrowRight } from 'lucide-react';
import { supabase } from '../services/supabase';
import type { Meeting } from '../types';

export default function PastMeetingsPage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setMeetings(data as Meeting[]);
      }
    } catch (err) {
      console.error('Failed to fetch past meetings');
    } finally {
      setLoading(false);
    }
  };

  const filtered = meetings.filter((m) => {
    return m.name.toLowerCase().includes(search.toLowerCase());
  });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  if (loading) {
    return (
      <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Loader2 className="spinning" color="var(--text-muted)" size={32} />
      </div>
    );
  }

  return (
    <div className="page-body">
      <div className="library-header">
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Meeting Library</h1>
        <button className="btn-primary" onClick={() => navigate('/')}>
          <Plus size={16} style={{ marginRight: 6 }} /> New Meeting
        </button>
      </div>

      <div className="search-wrapper">
        <Search className="search-icon" size={18} />
        <input
          className="input-field search-input"
          placeholder="Search your library..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
        {filtered.map((m) => (
          <div 
            key={m.id} 
            className="card meeting-card clickable-card"
            onClick={() => {
              sessionStorage.setItem('mf_current_meeting_id', m.id);
              navigate(`/result/${m.id}`);
            }}
            style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {m.name}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 8, color: 'var(--text-secondary)', fontSize: 13, alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} strokeWidth={2.5} /> {formatDate(m.created_at)}
                </span>
                <span className={`badge ${m.input_type || 'text'}`} style={{ fontSize: 10 }}>{m.input_type || 'text'}</span>
                <span className="badge done" style={{ fontSize: 10 }}>DONE</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ color: 'var(--accent-blue)', opacity: 0, transition: 'opacity 0.2s' }} className="card-arrow">
                <ArrowRight size={20} />
              </div>
              <button 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                onClick={(e) => {
                  e.stopPropagation();
                  // Delete logic could go here
                }}
              >
                <MoreHorizontal size={20} />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ padding: 60, textAlign: 'center', background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)' }}>
            <FileText size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px auto', display: 'block' }} />
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>No meetings yet</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>
              Upload your first meeting to get started
            </div>
            <button className="btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/')}>
              + New Meeting
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
