import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

const SLIDES = (output: MeetingOutput) => [
  {
    num: 1,
    title: 'Title Slide',
    content: `${output.scope_of_work.project_title}\n${output.meeting_metadata.date} · ${output.meeting_metadata.meeting_type}`,
  },
  {
    num: 2,
    title: 'Meeting Summary',
    content: output.summary,
  },
  {
    num: 3,
    title: 'Key Decisions',
    content: output.decisions.map(d => `• ${d}`).join('\n'),
  },
  {
    num: 4,
    title: 'Scope of Work',
    content: `Objective: ${output.scope_of_work.objective}\n\nDeliverables:\n${output.scope_of_work.deliverables.map(d => `• ${d}`).join('\n')}`,
  },
  {
    num: 5,
    title: 'Out of Scope',
    content: output.scope_of_work.out_of_scope.map(d => `• ${d}`).join('\n'),
  },
  {
    num: 6,
    title: 'Action Items',
    content: output.action_items.map(a => `• ${a.task} — ${a.owner} (${a.deadline})`).join('\n'),
  },
  {
    num: 7,
    title: 'Next Steps & Stakeholders',
    content: `Timeline: ${output.scope_of_work.timeline}\n\nStakeholders:\n${output.scope_of_work.stakeholders.map(s => `• ${s}`).join('\n')}`,
  },
];

export default function SlidesPreviewTab({ output }: Props) {
  const slides = SLIDES(output);

  return (
    <div className="fade-in">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {slides.map((slide) => (
          <div key={slide.num} className="card" style={{ padding: 16, position: 'relative' }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', position: 'absolute', top: 12, left: 16 }}>
              {String(slide.num).padStart(2, '0')}
            </span>
            <div style={{ marginTop: 12, fontWeight: 700, fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>
              {slide.title}
            </div>
            <div style={{ 
              fontSize: 12, color: 'var(--text-secondary)', 
              lineHeight: 1.5, height: 80, overflow: 'hidden', 
              display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical',
              whiteSpace: 'pre-line' 
            }}>
              {slide.content}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, padding: '16px 20px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{slides.length} slides ready</span>
        <button className="btn-primary" style={{ width: 'auto' }}>
          Download PowerPoint
        </button>
      </div>
    </div>
  );
}
