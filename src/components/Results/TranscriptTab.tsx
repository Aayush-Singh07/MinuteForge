import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import type { MeetingOutput, IntentType } from '../../types';
import { SPEAKER_COLORS } from '../../data/constants';

interface Props { output: MeetingOutput; }

type Filter = IntentType | 'all';

const INTENT_LABELS: Record<IntentType, string> = {
  decision:   '⚡ Decision',
  concern:    '⚠ Concern',
  question:   '? Question',
  commitment: '✓ Commitment',
  suggestion: '💡 Suggestion',
  general:    'General',
};

const FILTER_OPTS: { id: Filter; label: string }[] = [
  { id: 'all',        label: 'All' },
  { id: 'decision',   label: '⚡ Decisions' },
  { id: 'concern',    label: '⚠ Concerns' },
  { id: 'question',   label: '? Questions' },
  { id: 'commitment', label: '✓ Commitments' },
  { id: 'suggestion', label: '💡 Suggestions' },
];

function speakerInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function TranscriptTab({ output }: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const segments = output.transcript_segments;

  const filtered = useMemo(() => {
    return segments.filter((s) => {
      const matchSearch =
        s.text.toLowerCase().includes(search.toLowerCase()) ||
        s.speaker.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'all' || s.intent === filter;
      return matchSearch && matchFilter;
    });
  }, [segments, search, filter]);

  // Stats
  const decisions   = segments.filter(s => s.intent === 'decision').length;
  const concerns    = segments.filter(s => s.intent === 'concern').length;
  const questions   = segments.filter(s => s.intent === 'question').length;
  const commitments = segments.filter(s => s.intent === 'commitment').length;

  const uniqueSpeakers = Array.from(new Set(segments.map(s => s.speaker)));

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Stats bar */}
      <div className="transcript-stats stagger">
        <div className="transcript-stat">
          <span className="transcript-stat-val">{segments.length}</span>
          <span className="transcript-stat-key">Statements</span>
        </div>
        <div className="transcript-stat">
          <span className="transcript-stat-val" style={{ color: 'var(--intent-decision)' }}>{decisions}</span>
          <span className="transcript-stat-key">Decisions</span>
        </div>
        <div className="transcript-stat">
          <span className="transcript-stat-val" style={{ color: 'var(--intent-concern)' }}>{concerns}</span>
          <span className="transcript-stat-key">Concerns</span>
        </div>
        <div className="transcript-stat">
          <span className="transcript-stat-val" style={{ color: 'var(--intent-question)' }}>{questions}</span>
          <span className="transcript-stat-key">Questions</span>
        </div>
        <div className="transcript-stat">
          <span className="transcript-stat-val" style={{ color: 'var(--intent-commitment)' }}>{commitments}</span>
          <span className="transcript-stat-key">Commitments</span>
        </div>
        <div style={{ flex: 1 }} />
        {/* Speaker legend */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {uniqueSpeakers.map(sp => (
            <div key={sp} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: SPEAKER_COLORS[sp] ?? '#9CA3AF',
                flexShrink: 0,
              }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{sp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="transcript-controls">
        <div className="transcript-search-wrap">
          <Search className="transcript-search-icon" />
          <input
            className="transcript-search-input"
            placeholder="Search transcript..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Intent filters */}
      <div className="intent-filter-wrap">
        {FILTER_OPTS.map(opt => (
          <button
            key={opt.id}
            className={`intent-filter-btn ${filter === opt.id ? 'active' : ''}`}
            onClick={() => setFilter(opt.id)}
          >
            {opt.label}
            {opt.id !== 'all' && (
              <span style={{ marginLeft: 4, opacity: 0.6 }}>
                ({segments.filter(s => s.intent === opt.id).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Transcript lines */}
      <div className="transcript-line-list">
        {filtered.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            No matching transcript lines
          </div>
        )}
        {filtered.map((seg) => {
          const color = SPEAKER_COLORS[seg.speaker] ?? '#9CA3AF';
          const isHighlighted = seg.intent === 'decision' || seg.intent === 'commitment';

          return (
            <div key={seg.id} className={`transcript-line ${isHighlighted ? 'highlighted' : ''}`}>
              <div className="transcript-timestamp">{seg.timestamp}</div>

              <div
                className="transcript-speaker-avatar"
                style={{ background: color }}
                title={seg.speaker}
              >
                {speakerInitials(seg.speaker)}
              </div>

              <div className="transcript-content">
                <div className="transcript-speaker-name" style={{ color }}>
                  {seg.speaker}
                </div>
                <div className="transcript-text">
                  {search
                    ? highlightText(seg.text, search)
                    : seg.text
                  }
                </div>
              </div>

              {seg.intent !== 'general' && (
                <span className={`intent-badge ${seg.intent}`}>
                  {INTENT_LABELS[seg.intent]}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>
        Transcript generated by Groq Whisper AI · {segments.length} segments · {output.meeting_metadata.duration_estimate}
      </div>
    </div>
  );
}

function highlightText(text: string, query: string) {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === query.toLowerCase()
          ? <mark key={i} style={{ background: '#FEF08A', borderRadius: 2, padding: '0 1px' }}>{p}</mark>
          : p
      )}
    </>
  );
}
