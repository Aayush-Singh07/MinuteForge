import { useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';

interface Props {
  onFileSelected: (file: File) => void;
  file: File | null;
}

export default function DropZone({ onFileSelected, file }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) onFileSelected(f);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onFileSelected(f);
  };

  return (
    <div
      className={`dropzone-box ${dragging ? 'active' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".mp3,.wav,.m4a,.mp4"
        style={{ display: 'none' }}
        onChange={handleChange}
      />

      {file ? (
        <>
          <CheckCircle2 size={32} color="var(--success)" />
          <div className="dropzone-main">{file.name}</div>
          <div className="dropzone-sub" style={{ color: 'var(--success)' }}>File ready</div>
        </>
      ) : (
        <>
          <Upload size={32} color="var(--accent-blue)" />
          <div className="dropzone-main">Drag & drop your file here</div>
          <div className="dropzone-sub">Audio, Video (MP3, WAV, M4A, MP4)</div>
          <button 
            className="btn-secondary" 
            style={{ marginTop: 16 }}
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
          >
            + Browse Files
          </button>
        </>
      )}
    </div>
  );
}
