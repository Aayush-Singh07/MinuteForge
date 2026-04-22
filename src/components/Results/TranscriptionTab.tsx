import { Clock, MessageSquare } from 'lucide-react';
import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

export default function TranscriptionTab({ output }: Props) {
  const { transcript_segments } = output;

  if (!transcript_segments || transcript_segments.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <MessageSquare size={32} color="var(--text-muted)" style={{ marginBottom: 12, margin: '0 auto' }} />
        <div style={{ color: 'var(--text-secondary)' }}>Full transcription not enabled for this meeting source.</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {transcript_segments.map((seg, i) => (
        <div key={seg.id || i} className="card" style={{ padding: '12px 20px', borderLeft: '4px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ 
                width: 20, 
                height: 20, 
                borderRadius: '50%', 
                background: 'var(--accent-blue)', 
                color: '#fff', 
                fontSize: 10, 
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {seg.speaker[0]?.toUpperCase() || '?'}
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{seg.speaker}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }}>
              <Clock size={11} /> {seg.timestamp}
            </div>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.5 }}>
            {seg.text}
          </p>
          {seg.intent !== 'general' && (
            <div style={{ marginTop: 8 }}>
              <span className="badge" style={{ 
                fontSize: 9, 
                background: seg.intent === 'decision' ? 'var(--success-bg)' : 'var(--blue-bg)',
                color: seg.intent === 'decision' ? 'var(--success)' : 'var(--accent-blue)',
                padding: '1px 6px'
              }}>
                {seg.intent.toUpperCase()}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
