import { Target, Package, XCircle, Clock, Users, Lightbulb, Link2 } from 'lucide-react';
import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

export default function ScopeOfWorkTab({ output }: Props) {
  const sow = output.scope_of_work;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Objective */}
      <div className="card">
        <div className="card-header"><Target size={16} color="var(--accent-blue)" /> Objective</div>
        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
          {sow.objective}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Deliverables */}
        <div className="card">
          <div className="card-header"><Package size={16} color="var(--accent-blue)" /> Deliverables</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sow.deliverables.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <span style={{ color: 'var(--accent-blue)', fontWeight: 'bold' }}>•</span>
                {d}
              </div>
            ))}
          </div>
        </div>

        {/* Out of Scope */}
        <div className="card">
          <div className="card-header"><XCircle size={16} color="var(--danger)" /> Out of Scope</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sow.out_of_scope.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <span>❌</span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
        {/* Timeline */}
        <div className="card">
          <div className="card-header"><Clock size={16} color="var(--accent-blue)" /> Timeline</div>
          <p style={{ fontSize: 14, fontWeight: 600 }}>{sow.timeline}</p>
        </div>

        {/* Budget */}
        <div className="card">
          <div className="card-header">💰 Budget</div>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>{sow.budget || 'NA'}</p>
        </div>

        {/* Stakeholders */}
        <div className="card">
          <div className="card-header"><Users size={16} color="var(--accent-blue)" /> Stakeholders</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {sow.stakeholders.map((s, i) => (
              <span key={i} className="badge audio" style={{ background: 'var(--blue-bg)', color: 'var(--accent-blue)', textTransform: 'none' }}>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Assumptions */}
        <div className="card">
          <div className="card-header"><Lightbulb size={16} color="var(--warning)" /> Assumptions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sow.assumptions.map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>•</span>
                {a}
              </div>
            ))}
          </div>
        </div>

        {/* Dependencies */}
        <div className="card">
          <div className="card-header"><Link2 size={16} color="var(--accent-blue)" /> Dependencies</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sow.dependencies && sow.dependencies.length > 0 ? sow.dependencies.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--text-primary)' }}>
                <span style={{ color: 'var(--accent-blue)', fontWeight: 'bold' }}>•</span>
                {d}
              </div>
            )) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No dependencies mentioned.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
