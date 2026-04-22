import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, Clock, Users, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '../services/supabase';
import SummaryTab from '../components/Results/SummaryTab';
import ScopeOfWorkTab from '../components/Results/ScopeOfWorkTab';
import ActionItemsTab from '../components/Results/ActionItemsTab';
import SlidesPreviewTab from '../components/Results/SlidesPreviewTab';
import TranscriptionTab from '../components/Results/TranscriptionTab';
import { ForgeChat } from '../components/ForgeChat';
import { generatePPT } from '../utils/pptGenerator';
import { generateSoWPDF } from '../utils/sowPdfGenerator';
import type { MeetingOutput } from '../types';

type TabType = 'summary' | 'sow' | 'actions' | 'slides' | 'transcription';

export default function ResultsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [output, setOutput] = useState<MeetingOutput | null>(null);
  const [meetingName, setMeetingName] = useState('');
  const [analyzedAt, setAnalyzedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('summary');

  const [pptLoading, setPptLoading] = useState(false);
  const [sowLoading, setSowLoading] = useState(false);

  const meetingId = id || sessionStorage.getItem('mf_current_meeting_id');

  useEffect(() => {
    if (!meetingId) {
      setError('Meeting ID not found. Please analyze a new meeting.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const { data: meeting, error: mError } = await supabase.from('meetings').select('*').eq('id', meetingId).single();
        const { data: out, error: oError } = await supabase.from('outputs').select('*').eq('meeting_id', meetingId).single();

        if (mError || oError || !out) {
          setError('Meeting results could not be found.');
        } else {
          setOutput(out as MeetingOutput);
          setMeetingName(meetingName);
          setMeetingName(meeting.name);
          setAnalyzedAt(new Date(meeting.created_at).toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          }));
        }
      } catch (err) {
        console.error('Error fetching meeting:', err);
        setError('Failed to load meeting results.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [meetingId]);

  const handleDownloadPPT = async () => {
    if (!output) return;
    setPptLoading(true);
    try { await generatePPT(output, meetingName); } finally { setPptLoading(false); }
  };

  const handleDownloadSoW = async () => {
    if (!output || !meetingId) return;
    setSowLoading(true);
    try { await generateSoWPDF(output, meetingId); } finally { setSowLoading(false); }
  };

  if (loading) {
    return (
      <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Loader2 className="spinning" size={32} style={{ marginBottom: 12 }} />
          <div>Retrieving intelligence...</div>
        </div>
      </div>
    );
  }

  if (error || !output) {
    return (
      <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <AlertCircle size={40} color="var(--danger)" style={{ marginBottom: 12 }} />
          <h2 style={{ marginBottom: 8 }}>Unable to load results</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{error || 'No data found.'}</p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            New Meeting
          </button>
        </div>
      </div>
    );
  }

  // Meeting Validation Safeguard
  if (output.is_meeting === false) {
    return (
      <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div className="card" style={{ textAlign: 'center', maxWidth: 500, padding: 40 }}>
          <AlertCircle size={48} color="var(--danger)" style={{ margin: '0 auto 20px auto' }} />
          <h2 style={{ marginBottom: 12 }}>Wait, this doesn't look like a meeting!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
            {output.validation_message || "MinuteForge only processes professional or collaborative meetings."}
          </p>
          <button className="btn-primary" style={{ margin: '0 auto' }} onClick={() => navigate('/')}>
            Try another file
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-body">
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, padding: '8px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24 }}>
          <button
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              width: 72,
              height: 72,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all var(--transition)',
              marginTop: 0
            }}
            className="btn-secondary"
            onClick={() => navigate('/past')}
            title="Back to Library"
          >
            <ArrowLeft size={48} strokeWidth={4} />
          </button>

          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{meetingName}</h1>
            <div style={{ display: 'flex', gap: 14, marginTop: 6, color: 'var(--text-secondary)', fontSize: 13 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={13} strokeWidth={2} /> ANALYZED: {analyzedAt}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={13} strokeWidth={2} /> {output.meeting_metadata.duration_estimate}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Users size={13} strokeWidth={2} /> {output.meeting_metadata.participants.length} Participants</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-primary" onClick={handleDownloadPPT} disabled={pptLoading}>
            <Download size={13} style={{ marginRight: 6 }} /> {pptLoading ? 'Generating...' : 'Download PPT'}
          </button>
          <button className="btn-secondary" onClick={handleDownloadSoW} disabled={sowLoading}>
            <Download size={13} style={{ marginRight: 6 }} /> {sowLoading ? 'Generating...' : 'Download SoW'}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="results-tabs">
        {[
          { id: 'summary', label: 'Summary' },
          { id: 'sow', label: 'Scope of Work' },
          { id: 'actions', label: 'Action Items' },
          { id: 'slides', label: 'Slides' },
          { id: 'transcription', label: 'Transcription' }
        ].map(tab => (
          <div
            key={tab.id}
            className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id as TabType)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ marginBottom: 48 }}>
        {activeTab === 'summary' && <SummaryTab output={output} />}
        {activeTab === 'sow' && <ScopeOfWorkTab output={output} />}
        {activeTab === 'actions' && <ActionItemsTab output={output} />}
        {activeTab === 'slides' && <SlidesPreviewTab output={output} />}
        {activeTab === 'transcription' && <TranscriptionTab output={output} />}
      </div>

      <ForgeChat output={output} meetingName={meetingName} />
    </div>
  );
}
