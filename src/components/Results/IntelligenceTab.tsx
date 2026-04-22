import { useState } from 'react';
import { Zap, AlertTriangle, BarChart3, Mail, MessageSquare, Users, Copy, CheckCheck } from 'lucide-react';
import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

const SEVERITY_ICON: Record<string, string> = { High: '🔴', Medium: '🟡', Low: '🟢' };

function CatchUpBanner({ text }: { text: string }) {
  return (
    <div className="catchup-banner fade-in">
      <div className="catchup-icon"><Zap /></div>
      <div>
        <div className="catchup-label">⚡ 30-Second Catch-Up</div>
        <div className="catchup-text">{text}</div>
      </div>
    </div>
  );
}

function DecisionDNACard({ dna }: { dna: MeetingOutput['decisions_dna'][0] }) {
  return (
    <div className="dna-card">
      <div className={`dna-card-bar ${dna.confidence === 'High' ? 'high' : dna.confidence === 'Medium' ? 'med' : 'low'}`} />
      <div className="dna-card-body">
        <div className="dna-decision">{dna.what}</div>
        <div className="dna-meta">
          <div className="dna-meta-item">
            <span className="dna-meta-label">Who Decided</span>
            <span className="dna-meta-value">{dna.who}</span>
          </div>
          <div className="dna-meta-item">
            <span className="dna-meta-label">Confidence</span>
            <span className={`confidence-badge ${dna.confidence}`}>{dna.confidence}</span>
          </div>
          <div className="dna-meta-item" style={{ gridColumn: '1/-1' }}>
            <span className="dna-meta-label">Rationale</span>
            <span className="dna-meta-value">{dna.why}</span>
          </div>
          {dna.conflicts !== 'None' && (
            <div className="dna-meta-item" style={{ gridColumn: '1/-1' }}>
              <span className="dna-meta-label" style={{ color: 'var(--error)' }}>⚠ Conflict</span>
              <span className="dna-meta-value">{dna.conflicts}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RiskList({ risks }: { risks: MeetingOutput['risks'] }) {
  return (
    <div className="risk-list stagger">
      {risks.map((risk, i) => (
        <div key={i} className="risk-item">
          <div className={`risk-severity ${risk.severity}`}>{SEVERITY_ICON[risk.severity]}</div>
          <div className="risk-content">
            <div className="risk-statement">{risk.statement}</div>
            <div className="risk-footer">
              <span className="risk-type-badge">{risk.type}</span>
              <span className="risk-owner">Owner: {risk.owner}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MeetingHealthGauge({ score }: { score: MeetingOutput['meeting_score'] }) {
  const bars = [
    { label: 'Productivity',  value: score.productivity,    cls: 'productivity', good: true },
    { label: 'Clarity',       value: score.clarity,         cls: 'clarity',      good: true },
    { label: 'Actionability', value: score.actionability,   cls: 'action',       good: true },
    { label: 'Time Wasted',   value: score.time_wasted_pct, cls: 'waste',        good: false },
  ];

  const scoreColor =
    score.overall >= 80 ? 'var(--success)'
    : score.overall >= 60 ? 'var(--warning)'
    : 'var(--error)';

  return (
    <div className="health-section">
      <div className="health-header-row">
        <div>
          <div className="result-card-header" style={{ marginBottom: 0 }}>
            <BarChart3 size={14} style={{ color: 'var(--blue)' }} />
            Meeting Health
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="health-score-badge" style={{ color: scoreColor }}>{score.overall}</div>
          <div className="health-score-label">/ 100</div>
        </div>
      </div>

      <div className="health-bar-list">
        {bars.map((b) => {
          const displayPct = b.good ? b.value : b.value;
          const pctColor = b.good
            ? b.value >= 75 ? 'var(--success)' : b.value >= 55 ? 'var(--warning)' : 'var(--error)'
            : b.value <= 20 ? 'var(--success)' : b.value <= 40 ? 'var(--warning)' : 'var(--error)';

          return (
            <div key={b.label} className="health-bar-item">
              <div className="health-bar-top">
                <div className="health-bar-name">{b.label}</div>
                <div className="health-bar-pct" style={{ color: pctColor }}>
                  {b.good ? `${displayPct}%` : `${displayPct}% wasted`}
                </div>
              </div>
              <div className="health-bar-track">
                <div
                  className={`health-bar-fill ${b.cls}`}
                  style={{ width: `${displayPct}%`, '--target-width': `${displayPct}%` } as React.CSSProperties}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type DraftKey = 'email' | 'slack' | 'client';

const DRAFT_TABS: { id: DraftKey; label: string; icon: React.ReactNode }[] = [
  { id: 'email',  label: 'Email Draft',     icon: <Mail size={13} /> },
  { id: 'slack',  label: 'Slack Update',    icon: <MessageSquare size={13} /> },
  { id: 'client', label: 'Client Summary',  icon: <Users size={13} /> },
];

function FollowUpHub({ drafts }: { drafts: MeetingOutput['followup_drafts'] }) {
  const [active, setActive] = useState<DraftKey>('email');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(drafts[active]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="followup-tabs">
        {DRAFT_TABS.map((t) => (
          <button
            key={t.id}
            className={`followup-tab-btn ${active === t.id ? 'active' : ''}`}
            onClick={() => { setActive(t.id); setCopied(false); }}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
      <div className="followup-draft-area">
        <div className="followup-draft-header">
          <span className="followup-draft-title">
            {DRAFT_TABS.find(t => t.id === active)?.label}
          </span>
          <button className={`btn-copy ${copied ? 'copied' : ''}`} onClick={handleCopy}>
            {copied ? <><CheckCheck size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
          </button>
        </div>
        <div className="followup-draft-text">{drafts[active]}</div>
      </div>
    </div>
  );
}

export default function IntelligenceTab({ output }: Props) {
  return (
    <div className="intel-section fade-in">
      {/* Catch-Up */}
      <CatchUpBanner text={output.catchup_summary} />

      {/* Decision DNA + Risk Radar */}
      <div className="intel-grid-2">
        <div className="result-card">
          <div className="result-card-header">
            <Zap />
            Decision DNA
            <span className="tab-count" style={{ marginLeft: 'auto' }}>{output.decisions_dna.length}</span>
          </div>
          <div className="dna-list stagger">
            {output.decisions_dna.map((dna, i) => <DecisionDNACard key={i} dna={dna} />)}
          </div>
        </div>

        <div className="result-card">
          <div className="result-card-header">
            <AlertTriangle />
            Risk Radar
            <span className="tab-count" style={{ marginLeft: 'auto' }}>{output.risks.length}</span>
          </div>
          <RiskList risks={output.risks} />
        </div>
      </div>

      {/* Meeting Health */}
      <div className="result-card">
        <MeetingHealthGauge score={output.meeting_score} />
      </div>

      {/* Follow-Up Hub */}
      <div className="result-card">
        <div className="result-card-header" style={{ marginBottom: 14 }}>
          <Mail />
          Follow-Up Hub
        </div>
        <FollowUpHub drafts={output.followup_drafts} />
      </div>
    </div>
  );
}
