import { useNavigate } from 'react-router-dom';
import { StepTrackerUI } from '../components/Processing/StepTracker';

export default function ProcessingPage() {
  const navigate = useNavigate();
  const meetingName = sessionStorage.getItem('mf_meeting_name') ?? 'Your Meeting';

  const handleComplete = () => {
    const meetingId = sessionStorage.getItem('mf_current_meeting_id');
    navigate(`/result/${meetingId}`);
  };

  return (
    <div className="page-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>{meetingName}</div>
        <div style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: 4 }}>Analyzing your meeting</div>
      </div>

      <StepTrackerUI onComplete={handleComplete} />
    </div>
  );
}
