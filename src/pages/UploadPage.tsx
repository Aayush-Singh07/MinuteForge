import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight } from 'lucide-react';
import DropZone from '../components/Upload/DropZone';
import { supabase } from '../services/supabase';
import { analyzeMeeting } from '../services/gemini';
import { ProcessingScreen } from '../components/Processing/ProcessingScreen';

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState('');
  const [meetingName, setMeetingName] = useState('');
  
  // -1 means not processing. 0-4 are processing steps.
  const [processingStep, setProcessingStep] = useState(-1);

  const canAnalyze = (file !== null || transcript.trim().length > 20) && processingStep === -1;

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
    setProcessingStep(0); // Step 0: Uploading

    try {
      const meetingId = crypto.randomUUID();
      const fallbackName = meetingName || (file?.name ?? 'Untitled Meeting');

      // Call Gemini Native Flash Interface, reporting progress
      const intel = await analyzeMeeting(transcript, fallbackName, file, (step) => {
        setProcessingStep(step); // Step 1: Transcribing, Step 2: Extracting
      });

      // Step 3: Generating Scope of Work (simulated for UI)
      setProcessingStep(3);
      await new Promise(r => setTimeout(r, 1500));

      // Step 4: Building presentation (simulated for UI)
      setProcessingStep(4);
      await new Promise(r => setTimeout(r, 1500));

      // Create Meeting Record
      await supabase.from('meetings').insert({
        id: meetingId,
        name: fallbackName,
        status: 'done',
        input_type: file ? 'audio' : 'text',
        file_url: null,
        raw_transcript: transcript || 'Transcribed natively by Gemini 2.0 on Client.'
      });

      // Create Output Record
      await supabase.from('outputs').insert({
        meeting_id: meetingId,
        summary: intel.summary,
        decisions: intel.decisions,
        action_items: intel.action_items,
        scope_of_work: intel.scope_of_work,
        meeting_metadata: intel.meeting_metadata,
        catchup_summary: intel.catchup_summary,
        decisions_dna: intel.decisions_dna,
        risks: intel.risks,
        meeting_score: intel.meeting_score,
        mood_timeline: intel.mood_timeline,
        transcript_segments: intel.transcript_segments,
        followup_drafts: intel.followup_drafts,
        is_meeting: intel.is_meeting ?? true,
        validation_message: intel.validation_message ?? '',
        unresolved_items: intel.unresolved_items ?? []
      });

      navigate(`/result/${meetingId}`);
    } catch (error: any) {
      console.error('Upload failed:', error);
      alert('Analysis Failed: ' + error.message);
      setProcessingStep(-1);
    }
  };

  if (processingStep > -1) {
    return (
      <div className="page-body">
        <ProcessingScreen 
          meetingName={meetingName || (file?.name ?? 'Untitled Meeting')} 
          stepIndex={processingStep} 
        />
      </div>
    );
  }

  return (
    <div className="page-body">
      <div className="upload-container">
        <h1 className="upload-title">
          Let's turn your meeting into <span className="accent">actionable deliverables</span>
        </h1>
        <p className="upload-subtitle">Upload audio, video, or paste your transcript below</p>

        <div className="upload-grid-2">
          <DropZone file={file} onFileSelected={setFile} />

          <div className="upload-or-divider">
            <div className="upload-or-text">OR</div>
          </div>

          <div className="paste-box">
            <label className="input-label">Paste your transcript here</label>
            <textarea
              className="paste-textarea"
              placeholder="Type or paste your meeting transcript..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <label className="input-label">Meeting Name</label>
          <input
            className="input-field"
            placeholder="e.g. Q4 Planning Call"
            value={meetingName}
            onChange={(e) => setMeetingName(e.target.value)}
          />
        </div>

        <button
          className="btn-primary"
          style={{ width: '100%', height: 48, marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          disabled={!canAnalyze}
          onClick={handleAnalyze}
        >
          <Zap size={18} />
          Analyze Meeting
        </button>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button 
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13 }}
            onClick={() => navigate('/past')}
          >
            View Past Meetings <ArrowRight size={13} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          </button>
        </div>
      </div>
    </div>
  );
}
