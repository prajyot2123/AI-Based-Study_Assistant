import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiClient, getActiveSessionId, getAuthToken } from '../services/api';

export const UploadPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'error'>('success');
  const [uploading, setUploading] = useState(false);

  if (!getAuthToken()) return <Navigate to="/login" replace />;

  const label = useMemo(() => file?.name || 'Drop a file here or click to browse', [file]);

  const handleUpload = async () => {
    if (!file) return;
    const sessionId = getActiveSessionId();
    if (!sessionId) {
      setMessageTone('error');
      setMessage('Open or create a chat from dashboard first.');
      return;
    }
    setUploading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('sessionId', sessionId);
      formData.append('file', file);
      formData.append('originalName', file.name);
      formData.append('mimeType', file.type || 'application/octet-stream');
      formData.append('size', String(file.size));
      await apiClient.uploadDocument(formData);
      setMessageTone('success');
      setMessage('Document uploaded and indexed successfully.');
      setFile(null);
    } catch (error: any) {
      const serverMessage = error?.response?.data?.message;
      setMessageTone('error');
      setMessage(serverMessage || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-dashed border-orange-300/40 bg-gradient-to-b from-white/60 to-white/40 p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-orange-600/75">Upload</p>
        <h2 className="mt-3 text-3xl font-semibold text-slate-900">Add study material</h2>
        <p className="mt-3 text-sm text-slate-600/85">Upload a PDF, DOCX, or TXT file and the backend will extract text, chunk it, generate embeddings, and index it for retrieval.</p>
        <label className="mt-8 flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-orange-200/30 bg-orange-50/40 p-10 text-center transition hover:-translate-y-0.5 hover:bg-orange-100/40">
          <input className="hidden" type="file" accept=".pdf,.docx,.txt" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          <span className="text-sm text-slate-600/85">{label}</span>
          <span className="mt-2 text-xs uppercase tracking-[0.25em] text-slate-600/65">Click to browse</span>
        </label>
        <button
          disabled={!file || uploading}
          onClick={handleUpload}
          className="mt-6 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? 'Uploading...' : 'Upload and index'}
        </button>
        {message && <p className={`mt-4 text-sm ${messageTone === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>{message}</p>}
      </div>
      <div className="space-y-4 rounded-3xl border border-orange-200/30 bg-white/40 p-6 text-sm text-slate-600">
        <p className="text-base font-medium text-slate-900">Processing flow</p>
        <div className="space-y-3 leading-6">
          <p>1. File lands in the backend as a multipart upload.</p>
          <p>2. Node parses the raw text and stores metadata in MongoDB.</p>
          <p>3. FastAPI chunks the content and persists a FAISS index per session.</p>
          <p>4. Chat, summary, and quiz calls reuse the stored vectors.</p>
        </div>
      </div>
    </div>
  );
};
