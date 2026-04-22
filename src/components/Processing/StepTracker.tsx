import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, AlertCircle, Circle } from 'lucide-react';
import { api } from '../../services/api';
import { FUN_FACTS } from '../../data/constants';
import type { ProcessingStep, StepStatus, Meeting } from '../../types';

const STEPS: { id: ProcessingStep; label: string }[] = [
  { id: 'uploading',      label: 'Uploading file' },
  { id: 'transcribing',   label: 'Transcribing audio' },
  { id: 'extracting',     label: 'Extracting insights' },
  { id: 'generating_sow', label: 'Generating Scope of Work' },
  { id: 'building_ppt',   label: 'Building presentation' },
];

interface Props {
  onComplete: () => void;
}

export function StepTrackerUI({ onComplete }: Props) {
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [funFactIdx, setFunFactIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const meetingId = sessionStorage.getItem('mf_current_meeting_id');

  useEffect(() => {
    if (!meetingId) {
      setError('Meeting ID not found in session.');
      return;
    }

    let pollInterval: any;

    const poll = async () => {
      try {
        const data = await api.getMeeting(meetingId);
        setMeeting(data);

        if (data.status === 'done') {
          clearInterval(pollInterval);
          setTimeout(onComplete, 1000);
        } else if (data.status === 'failed') {
          clearInterval(pollInterval);
          setError('Analysis failed. Please check the logs or try again.');
        }
      } catch (err) {
        console.error('[Polling] Error:', err);
      }
    };

    poll();
    pollInterval = setInterval(poll, 3000);

    return () => clearInterval(pollInterval);
  }, [meetingId, onComplete]);

  useEffect(() => {
    const t = setInterval(() => setFunFactIdx((i) => (i + 1) % FUN_FACTS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const getStatus = (idx: number): StepStatus => {
    if (!meeting) return idx === 0 ? 'active' : 'pending';
    const status = meeting.status;
    const hasTranscript = !!meeting.raw_transcript;
    const hasOutput = !!meeting.output;

    if (status === 'done') return 'done';
    if (idx === 0) return 'done';
    if (idx === 1) return hasTranscript ? 'done' : 'active';
    if (idx === 2) return hasTranscript && !hasOutput ? 'active' : (hasOutput ? 'done' : 'pending');
    if (idx === 3) return hasOutput ? 'done' : 'pending';
    if (idx === 4) return hasOutput ? 'done' : 'pending';
    return 'pending';
  };

  const progress = meeting?.status === 'done' ? 100 : 
                  meeting?.raw_transcript ? 65 : 30;

  if (error) {
    return (
      <div className="card" style={{ borderColor: 'var(--danger)', maxWidth: 500, margin: '20px auto', textAlign: 'center' }}>
        <AlertCircle size={40} color="var(--danger)" style={{ marginBottom: 12 }} />
        <div style={{ fontWeight: 700, color: 'var(--danger)', fontSize: 16 }}>Something went wrong</div>
        <div style={{ fontSize: 13, marginTop: 8, color: 'var(--text-secondary)' }}>{error}</div>
        <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/')}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 500, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 32 }}>
        {STEPS.map((step, idx) => {
          const status = getStatus(idx);
          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ flexShrink: 0, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {status === 'done' && <CheckCircle2 size={20} color="var(--success)" />}
                {status === 'active' && <Loader2 size={18} color="var(--accent-blue)" className="spinning" />}
                {status === 'pending' && <Circle size={18} color="var(--border)" />}
              </div>
              <div style={{ 
                fontSize: '15px', 
                fontWeight: status === 'active' ? 700 : 500,
                color: status === 'done' ? 'var(--success)' : (status === 'active' ? 'var(--accent-blue)' : 'var(--text-muted)')
              }}>
                {step.label}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 40 }}>
        <div style={{ background: 'var(--border)', height: 6, borderRadius: 3, overflow: 'hidden' }}>
          <div 
            style={{ 
              background: 'var(--accent-blue)', 
              height: '100%', 
              width: `${progress}%`, 
              transition: 'width 0.8s ease',
              borderRadius: 3
            }} 
          />
        </div>
        <div style={{ textAlign: 'right', marginTop: 8, fontSize: '12px', fontWeight: 700, color: 'var(--accent-blue)' }}>
          {progress}%
        </div>
      </div>

      <div style={{ 
        marginTop: 40,
        background: '#EFF6FF',
        border: '1px solid #DBEAFE',
        borderRadius: '8px',
        padding: '14px',
        fontSize: '13px',
        color: 'var(--accent-blue)',
        lineHeight: '1.5',
        display: 'flex',
        gap: 10
      }}>
        <span>{FUN_FACTS[funFactIdx]}</span>
      </div>
    </div>
  );
}
