import { ClipboardList, Target, Users, Info, AlertCircle, HelpCircle } from 'lucide-react';
import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

export default function SummaryTab({ output }: Props) {
  const { summary, decisions, meeting_metadata } = output;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarBg = (name: string) => {
    const colors = ['#2563EB', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#0891B2'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="fade-in">
      {/* Summary Card */}
      <div className="card">
        <div className="card-header"><ClipboardList size={16} color="var(--accent-blue)" /> Meeting Summary</div>
        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
          {summary}
        </p>
      </div>

      {/* Decisions Card */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header"><Target size={16} color="var(--accent-blue)" /> Key Decisions Made</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {decisions.length > 0 ? decisions.map((d, i) => (
            <div key={i} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 12, 
              padding: '12px 0', 
              borderBottom: i === decisions.length - 1 ? 'none' : '1px solid var(--border)',
              fontSize: 14,
              color: 'var(--text-primary)'
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-blue)', flexShrink: 0 }} />
              {d}
            </div>
          )) : <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>No absolute decisions recorded.</div>}
        </div>
      </div>

      {/* Participants + Meta */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card">
          <div className="card-header"><Users size={16} color="var(--accent-blue)" /> Participants</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {meeting_metadata.participants.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-base)', padding: '4px 10px', borderRadius: 20 }}>
                <div style={{ 
                  width: 24, height: 24, borderRadius: '50%', 
                  background: getAvatarBg(p), color: '#fff', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  fontSize: 10, fontWeight: 700 
                }}>
                  {getInitials(p)}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{p}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><Info size={16} color="var(--accent-blue)" /> Meeting Details</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span className="badge audio">{meeting_metadata.meeting_type}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{meeting_metadata.date}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Duration Estimate</span>
              <span style={{ fontWeight: 600 }}>{meeting_metadata.duration_estimate}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Risks & Questions consolidation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card" style={{ borderLeft: '3px solid #F59E0B' }}>
          <div className="card-header" style={{ color: '#D97706' }}><AlertCircle size={16} /> Risks & Blockers</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {output.risks.length > 0 ? output.risks.map((risk, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', paddingBottom: 6, borderBottom: i === output.risks.length-1 ? 'none' : '1px solid var(--border)' }}>
                {risk.statement}
              </div>
            )) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No major risks identified.</div>}
          </div>
        </div>

        <div className="card" style={{ borderLeft: '3px solid var(--text-muted)' }}>
          <div className="card-header"><HelpCircle size={16} color="var(--text-secondary)" /> Open Questions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {output.unresolved_items && output.unresolved_items.length > 0 ? output.unresolved_items.map((q, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', paddingBottom: 6, borderBottom: i === output.unresolved_items.length-1 ? 'none' : '1px solid var(--border)' }}>
                {q}
              </div>
            )) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>All questions resolved.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
