import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import coreURL from '@ffmpeg/core?url';
import wasmURL from '@ffmpeg/core/wasm?url';

const SYSTEM_PROMPT = `
You are an expert Strategic Project Manager and Business Analyst. 
Your goal is to transform a meeting transcript OR audio/video recording into EXTREMELY HIGH-FIDELITY, COMPREHENSIVE actionable intelligence.

CRITICAL INSTRUCTIONS FOR HIGH DETAIL:
- Do NOT provide brief or surface-level summaries.
- You must provide an exhaustive, in-depth breakdown of the topics discussed.
- Identify specific characters/speakers and detail their exact contributions, concerns, questions, and decisions.
- Every single topic, tangent, and decision must be thoroughly documented.
- Treat this as a formal, highly detailed review of a long-duration meeting.

You MUST return a valid JSON object with the following structure:
{
  "is_meeting": true,
  "validation_message": "Reason if not a meeting",
  "summary": "Highly detailed, comprehensive review of the entire meeting, mentioning specific speakers, exact arguments, contexts, and outcomes. Write as much detail as possible.",
  "decisions": ["Detailed Decision 1 with context", "Detailed Decision 2 with context"],
  "action_items": [
    { "task": "Task string", "owner": "Name or Unassigned", "deadline": "Date or Not specified", "priority": "High|Medium|Low", "status": "Pending" }
  ],
  "scope_of_work": {
    "project_title": "Short title",
    "company_name": "Company or 'N/A'",
    "project_sponsor": "Sponsor or 'N/A'",
    "project_manager": "Manager or 'N/A'",
    "objective": "Detailed objective",
    "deliverables": ["Detailed Deliv 1"],
    "out_of_scope": ["Item 1"],
    "timeline": "Timeline summary",
    "stakeholders": ["Name (Role)"],
    "assumptions": ["Assumption 1"],
    "budget": "Mentioned budget or 'Not discussed'",
    "dependencies": ["What depends on what"],
    "milestones": [ { "name": "Milestone 1", "description": "Desc", "date": "Date or TBD" } ],
    "constraints": [ { "type": "Type", "description": "Desc" } ],
    "acceptance_criteria": [ { "deliverable": "Deliv", "criteria": "Criteria" } ],
    "roles_responsibilities": [ { "role": "Role", "responsibility": "Resp" } ],
    "resource_requirements": [ { "type": "Type", "description": "Desc", "quantity": "Quantity" } ],
    "payment_terms": "Terms or 'N/A'",
    "approvals": { "client": { "name": "Name", "title": "Title" }, "vendor": { "name": "Name", "title": "Title" } }
  },
  "unresolved_items": ["Open question 1", "Unresolved item 2"],
  "meeting_metadata": {
    "date": "Extracted date or today",
    "duration_estimate": "Based on length",
    "participants": ["Name 1"],
    "meeting_type": "Planning|Review|Standup|Kickoff|Other"
  },
  "catchup_summary": "Detailed rapid briefing for latecomers.",
  "decisions_dna": [
    { "what": "Decision", "who": "Name", "why": "Comprehensive Rationale/The 'Why'", "confidence": "High|Medium|Low", "conflicts": "None or description" }
  ],
  "risks": [
    { "statement": "Detailed risk description", "type": "Technical|Financial|Timeline|Resource|Scope", "severity": "High|Medium|Low", "owner": "Name" }
  ],
  "meeting_score": {
    "productivity": 0,
    "clarity": 0,
    "actionability": 0,
    "time_wasted_pct": 0,
    "overall": 0
  },
  "mood_timeline": [
    { "start_pct": 0, "end_pct": 100, "mood": "engaged|tension|confusion|productive" }
  ],
  "transcript_segments": [
    { "id": "t1", "timestamp": "MM:SS", "speaker": "Name", "text": "...", "intent": "decision|concern|question|commitment|suggestion|general" }
  ],
  "followup_drafts": {
    "email": "Highly detailed professional email body...",
    "slack": "Detailed slack update...",
    "client": "Detailed client-facing summary..."
  }
}

CRITICAL RULES:
1. Return ONLY the JSON object. No markdown, no prefixes.
2. Set "is_meeting" to false ONLY IF the audio/video is clearly NOT a meeting.
3. If "is_meeting" is false, you can leave other fields as empty strings/arrays, but "validation_message" MUST explain why.
4. Be extremely specific. Identify exact owners and deadlines if mentioned.
`;

let ffmpeg: FFmpeg | null = null;

async function loadFfmpeg() {
  if (ffmpeg) return ffmpeg;
  ffmpeg = new FFmpeg();
  await ffmpeg.load({
    coreURL,
    wasmURL,
  });
  return ffmpeg;
}

const CHUNK_SIZE = 24 * 1024 * 1024; // 24 MB

async function transcribeChunk(file: File, apiKey: string): Promise<{text: string, segments: any[]}> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('model', 'whisper-large-v3');
  formData.append('response_format', 'verbose_json');

  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}` },
    body: formData
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq Whisper Error: ${errText}`);
  }

  const data = await response.json();
  return {
    text: data.text || '',
    segments: data.segments || []
  };
}

async function processMediaFile(file: File, apiKey: string): Promise<{text: string, segments: any[]}> {
  // If it's a small audio file, send it directly without FFmpeg overhead
  if (file.size <= CHUNK_SIZE && !file.type.startsWith('video/')) {
    console.log('[Groq] Small audio file detected. Sending directly...');
    return transcribeChunk(file, apiKey);
  }

  console.log('[Groq] File is large or a video. Initializing FFmpeg to extract & chunk audio...');
  const ff = await loadFfmpeg();
  
  const ext = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')) : '.mp4';
  const inputName = 'input' + ext;
  await ff.writeFile(inputName, await fetchFile(file));

  console.log('[Groq] Extracting audio to 32kbps MP3...');
  // Extract to a highly compressed MP3 (32kbps mono) to drastically reduce size.
  // A 1-hour audio at 32kbps is ~14MB, which fits easily in a single Groq request!
  const outputName = 'output.mp3';
  await ff.exec(['-i', inputName, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '32k', outputName]);

  const outputData = await ff.readFile(outputName);
  const audioBlob = new Blob([outputData as any], { type: 'audio/mp3' });
  
  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);

  if (audioBlob.size <= CHUNK_SIZE) {
     console.log('[Groq] Extracted audio fits in one chunk. Sending...');
     const chunkFile = new File([audioBlob], 'audio.mp3', { type: 'audio/mp3' });
     return transcribeChunk(chunkFile, apiKey);
  } else {
     console.log('[Groq] Extracted audio still > 24MB. Chunking into 30-minute segments...');
     await ff.writeFile('big_audio.mp3', await fetchFile(audioBlob));
     // segment into 30 minute chunks
     await ff.exec(['-i', 'big_audio.mp3', '-f', 'segment', '-segment_time', '1800', '-c', 'copy', 'chunk_%03d.mp3']);
     
     let fullText = '';
     let fullSegments: any[] = [];
     for (let i = 0; i < 100; i++) {
        const chunkName = `chunk_${i.toString().padStart(3, '0')}.mp3`;
        try {
           const chunkData = await ff.readFile(chunkName);
           const cFile = new File([chunkData as any], chunkName, { type: 'audio/mp3' });
           console.log(`[Groq] Sending ${chunkName}...`);
           const { text, segments } = await transcribeChunk(cFile, apiKey);
           fullText += text + '\n';
           
           const timeOffset = i * 1800;
           segments.forEach(seg => {
               seg.start += timeOffset;
               seg.end += timeOffset;
           });
           fullSegments = fullSegments.concat(segments);

           await ff.deleteFile(chunkName);
        } catch (e) {
           // File doesn't exist, we reached the end of chunks
           break;
        }
     }
     await ff.deleteFile('big_audio.mp3');
     return { text: fullText, segments: fullSegments };
  }
}

export async function analyzeMeeting(transcript: string, meetingName: string, file?: File | null, onProgress?: (step: number) => void) {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
  let fullTranscript = transcript || '';
  let realSegments: any[] = [];

  const formatTimestamp = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (file) {
    if (onProgress) onProgress(1); // 1 = Transcribing
    const { text: whisperText, segments } = await processMediaFile(file, GROQ_API_KEY);
    fullTranscript = `${transcript}\n\n[Auto-Transcription]:\n${whisperText}`;
    
    realSegments = segments.map((seg, i) => ({
      id: `t${i}`,
      timestamp: formatTimestamp(seg.start || 0),
      speaker: "Speaker",
      text: seg.text.trim(),
      intent: "general"
    }));
  } else if (transcript) {
    if (onProgress) onProgress(1);
    realSegments = transcript.split('\n').filter(l => l.trim()).map((line, i) => ({
      id: `t${i}`,
      timestamp: "00:00",
      speaker: "Speaker",
      text: line.trim(),
      intent: "general"
    }));
  }

  if (onProgress) onProgress(2); // 2 = Extracting insights
  console.log('[Groq] Analyzing meeting with Llama-3.3-70b...');
  const prompt = `Meeting Name: ${meetingName}\n\nTranscript:\n${fullTranscript}`;

  const llamaResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    })
  });

  if (!llamaResponse.ok) {
    const errText = await llamaResponse.text();
    throw new Error(`Groq Llama Error: ${errText}`);
  }

  const data = await llamaResponse.json();
  const rawContent = data.choices[0].message.content;

  let intel;
  try {
    intel = JSON.parse(rawContent);
  } catch (e: any) {
    throw new Error(`AI generated invalid JSON: ${e.message}\n\nRaw: ${rawContent}`);
  }

  // Inject the fully detailed actual transcript segments
  intel.transcript_segments = realSegments;

  return intel;
}

export async function chatWithForge(
  meetingData: any,
  meetingName: string,
  history: { role: string; content: string }[],
  newMessage: string
) {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  const systemPrompt = `
You are FORGE, an AI meeting intelligence 
assistant built into MinuteForge.

You have been given the complete analysis 
of a meeting. Answer questions ONLY based 
on this meeting data. Be concise, direct, 
and professional.

If asked to draft emails or messages, 
do so based on the meeting context.

If something is not in the meeting data, 
say "That wasn't covered in this meeting."

Never make up information.

Current Meeting Data:
─────────────────────
Meeting Name: ${meetingName}
Date: ${meetingData.meeting_metadata?.date || 'Unknown'}
Participants: ${(meetingData.meeting_metadata?.participants || []).join(', ')}

SUMMARY:
${meetingData.summary}

KEY DECISIONS:
${meetingData.decisions?.join('\n') || 'None'}

ACTION ITEMS:
${meetingData.action_items?.map((a: any) => `- ${a.task} (Owner: ${a.owner}, Due: ${a.deadline})`).join('\n') || 'None'}

SCOPE OF WORK:
${JSON.stringify(meetingData.scope_of_work, null, 2)}

RISKS:
${meetingData.risks?.map((r: any) => `- ${r.statement} (Severity: ${r.severity})`).join('\n') || 'None'}

OPEN QUESTIONS:
${meetingData.unresolved_items?.join('\n') || 'None'}
─────────────────────

Keep responses under 4 sentences unless 
drafting a document. Use bullet points 
only when listing multiple items.
`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: newMessage }
  ];

  const llamaResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
    })
  });

  if (!llamaResponse.ok) {
    const errText = await llamaResponse.text();
    throw new Error(`FORGE Error: ${errText}`);
  }

  const data = await llamaResponse.json();
  return data.choices[0].message.content;
}
