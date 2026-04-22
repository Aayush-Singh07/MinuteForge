import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Circle, Sparkles } from 'lucide-react';
import { FUN_FACTS } from '../../data/constants';

const STEPS = [
  { id: 'uploading',      label: 'Uploading file',               sub: 'File uploaded successfully' },
  { id: 'transcribing',   label: 'Transcribing audio',           sub: 'Converting speech to text' },
  { id: 'extracting',     label: 'Extracting insights',          sub: 'Identifying decisions and action items' },
  { id: 'generating_sow', label: 'Generating Scope of Work',     sub: 'Creating structured SoW document' },
  { id: 'building_ppt',   label: 'Building presentation',        sub: 'Preparing slides for download' },
];

interface Props {
  meetingName: string;
  stepIndex: number;
}

export function ProcessingScreen({ meetingName, stepIndex }: Props) {
  const [funFactIdx, setFunFactIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45); // Start at 45 seconds

  useEffect(() => {
    const t = setInterval(() => setFunFactIdx((i) => (i + 1) % FUN_FACTS.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Calculate progress % based on step
  const getProgress = (idx: number) => {
    if (idx === 0) return 10;
    if (idx === 1) return 30;
    if (idx === 2) return 60;
    if (idx === 3) return 85;
    if (idx >= 4) return 98;
    return 0;
  };

  const progress = getProgress(stepIndex);

  return (
    <div className="processing-container">
      <div className="processing-header">
        <h1>Analyzing your meeting</h1>
        <h2>{meetingName || 'Untitled Meeting'}</h2>
        <p>Estimated time remaining: <strong>{timeLeft}s</strong></p>
      </div>

      <div className="processing-main-card">
        <div className="processing-left">
          <div className="processing-steps">
            {STEPS.map((step, idx) => {
              const isCompleted = stepIndex > idx;
              const isActive = stepIndex === idx;
              const isPending = stepIndex < idx;

              return (
                <div key={step.id} className={`process-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                  <div className="step-icon">
                    {isCompleted && <CheckCircle2 size={24} className="icon-success" />}
                    {isActive && (
                      <div className="icon-active-wrapper">
                        <Loader2 size={24} className="icon-active spinning" />
                        <Sparkles size={10} className="icon-sparkle" />
                      </div>
                    )}
                    {isPending && <Circle size={24} className="icon-pending" />}
                  </div>
                  
                  <div className="step-content">
                    <div className="step-title">{step.label}</div>
                    <div className="step-sub">{isActive || isCompleted ? step.sub : 'Waiting...'}</div>
                  </div>

                  {idx !== STEPS.length - 1 && (
                    <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>

          <div className="processing-progress-wrapper">
            <div className="processing-progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="progress-text">{progress}%</div>
          </div>
        </div>

        <div className="processing-right">
          <div className="animated-graphic">
            <div className="layer layer-1"></div>
            <div className="layer layer-2"></div>
            <div className="layer layer-3"></div>
            <div className="soundwave">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="fun-fact-box">
        <Sparkles size={18} className="fun-fact-icon" />
        <span>{FUN_FACTS[funFactIdx]}</span>
      </div>
    </div>
  );
}
