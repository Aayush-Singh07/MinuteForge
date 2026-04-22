export type InputType = 'audio' | 'video' | 'text';
export type MeetingStatus = 'processing' | 'done' | 'failed';
export type MeetingType = 'Planning' | 'Review' | 'Standup' | 'Kickoff' | 'Other';
export type Priority = 'High' | 'Medium' | 'Low';
export type TemplateType = 'SoW' | 'MOM' | 'Sprint Plan';
export type Confidence = 'High' | 'Medium' | 'Low';
export type RiskType = 'Technical' | 'Financial' | 'Resource' | 'Timeline' | 'Scope';
export type IntentType = 'decision' | 'concern' | 'question' | 'commitment' | 'suggestion' | 'general';
export type MoodType = 'engaged' | 'tension' | 'confusion' | 'productive';

/* ── CORE OUTPUTS ── */
export interface ActionItem {
  task: string;
  owner: string;
  deadline: string;
  priority: Priority;
  status: string; // "Pending" | "Done"
}

export interface ScopeOfWork {
  project_title: string;
  objective: string;
  deliverables: string[];
  out_of_scope: string[];
  timeline: string;
  stakeholders: string[];
  assumptions: string[];
  budget?: string;
  dependencies?: string[];
  
  // New detailed fields for professional SoW
  company_name?: string;
  project_sponsor?: string;
  project_manager?: string;
  milestones?: { name: string; description: string; date: string }[];
  constraints?: { type: string; description: string }[];
  acceptance_criteria?: { deliverable: string; criteria: string }[];
  roles_responsibilities?: { role: string; responsibility: string }[];
  resource_requirements?: { type: string; description: string; quantity: string }[];
  payment_terms?: string;
  approvals?: {
    client: { name: string; title: string };
    vendor: { name: string; title: string };
  };
}

export interface MeetingMetadata {
  date: string;
  duration_estimate: string;
  participants: string[];
  meeting_type: MeetingType;
}

/* ── INTELLIGENCE FIELDS ── */
export interface DecisionDNA {
  what: string;
  who: string;
  why: string;
  confidence: Confidence;
  conflicts: string; // "None" or description
}

export interface Risk {
  statement: string;
  type: RiskType;
  severity: Priority;
  owner: string;
}

export interface MeetingScore {
  productivity: number;    // 0-100
  clarity: number;         // 0-100
  actionability: number;   // 0-100
  time_wasted_pct: number; // 0-100 (lower is better)
  overall: number;         // 0-100 composite
}

export interface MoodSegment {
  start_pct: number;
  end_pct: number;
  mood: MoodType;
}

export interface TranscriptSegment {
  id: string;
  timestamp: string;       // "00:45"
  start_seconds: number;
  speaker: string;
  text: string;
  intent: IntentType;
}

export interface FollowUpDrafts {
  email: string;
  slack: string;
  client: string;
}

/* ── FULL OUTPUT ── */
export interface MeetingOutput {
  is_meeting: boolean;
  validation_message?: string;
  summary: string;
  decisions: string[];
  action_items: ActionItem[];
  scope_of_work: ScopeOfWork;
  meeting_metadata: MeetingMetadata;

  // Intelligence (Phase 2)
  catchup_summary: string;
  decisions_dna: DecisionDNA[];
  risks: Risk[];
  unresolved_items: string[];
  meeting_score: MeetingScore;
  mood_timeline: MoodSegment[];
  transcript_segments: TranscriptSegment[];
  followup_drafts: FollowUpDrafts;
}

export interface Meeting {
  id: string;
  created_at: string;
  input_type: InputType;
  raw_transcript?: string;
  file_url?: string;
  status: MeetingStatus;
  name: string;
  template: TemplateType;
  output?: MeetingOutput;
}

export type ProcessingStep =
  | 'uploading'
  | 'transcribing'
  | 'extracting'
  | 'generating_sow'
  | 'building_ppt';

export type StepStatus = 'done' | 'active' | 'pending';

export interface Step {
  id: ProcessingStep;
  label: string;
  description: string;
  status: StepStatus;
}