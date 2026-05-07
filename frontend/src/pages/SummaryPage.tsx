import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiClient, getAuthToken } from '../services/api';

const extractText = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (!value) return '';
  if (Array.isArray(value)) return value.map((item) => extractText(item)).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    const candidate = value as Record<string, unknown>;
    return extractText(candidate.text ?? candidate.summary ?? candidate.title ?? candidate.content ?? '');
  }
  return '';
};

const normalizeBullets = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => extractText(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\d.)\s]+/, '').trim())
      .filter(Boolean);
  }
  const asText = extractText(value);
  return asText ? [asText] : [];
};

const cleanFormatting = (text: string): string =>
  text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`{1,3}/g, '')
    .trim();

const parseStructuredSummary = (raw: string): { summaryText: string; bullets: string[] } => {
  const cleaned = raw.replace(/```(?:json)?/gi, '').trim();

  // Try to parse as JSON (or JSON-like slice inside text)
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    const jsonSlice = cleaned.slice(jsonStart, jsonEnd + 1);
    try {
      const parsed = JSON.parse(jsonSlice) as Record<string, unknown>;
      const summaryText =
        extractText(parsed.shortSummary ?? parsed.summary ?? parsed.overview ?? parsed.description) || cleanFormatting(cleaned);
      const bullets = normalizeBullets(parsed.bullets ?? parsed.keyPoints ?? parsed.points ?? parsed.keyConcepts).map(cleanFormatting);
      return { summaryText, bullets };
    } catch {
      // Fall through to plain-text parsing
    }
  }

  const lines = cleaned.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const bulletLines = lines
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => cleanFormatting(line.replace(/^[-*]\s+/, '')))
    .filter(Boolean);

  const summaryLines = lines
    .filter((line) => !/^[-*]\s+/.test(line) && !/^#{1,6}\s*/.test(line))
    .map(cleanFormatting)
    .filter(Boolean);

  return {
    summaryText: summaryLines.join(' ').trim() || cleanFormatting(cleaned),
    bullets: bulletLines,
  };
};

export const SummaryPage = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [selected, setSelected] = useState('');
  const [summary, setSummary] = useState<any>(null);

  if (!getAuthToken()) return <Navigate to="/login" replace />;

  useEffect(() => {
    apiClient.listDocuments().then((response) => {
      const docs = response.data.data || [];
      setDocuments(docs);
      setSelected(docs[0]?._id || '');
    });
  }, []);

  const generate = async () => {
    if (!selected) return;
    const response = await apiClient.summary(selected);
    setSummary(response.data.data);
  };

  const parsed = parseStructuredSummary(extractText(summary?.summary || summary?.shortSummary || summary));
  const summaryText = parsed.summaryText;
  const bulletItems = parsed.bullets.length ? parsed.bullets : normalizeBullets(summary?.bullets || summary?.keyPoints || summary?.points).map(cleanFormatting);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="rounded-3xl border border-orange-200/30 bg-white/50 p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-orange-600/75">Summary</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Generate a concise study summary</h2>
        <select value={selected} onChange={(event) => setSelected(event.target.value)} className="mt-6 w-full rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm text-slate-900">
          {documents.map((doc) => (
            <option key={doc._id} value={doc._id}>
              {doc.originalName}
            </option>
          ))}
        </select>
        <button onClick={generate} className="mt-4 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-600">
          Generate summary
        </button>
      </div>
      <div className="rounded-3xl border border-orange-200/30 bg-white/40 p-6">
        {summary ? (
          <div className="space-y-4 text-sm text-slate-600">
            <div>
              <p className="text-base font-medium text-slate-900">Short summary</p>
              <p className="mt-2 leading-6">{summaryText || 'No summary text returned.'}</p>
            </div>
            <div>
              <p className="text-base font-medium text-slate-900">Bullet points</p>
              {bulletItems.length ? (
                <ul className="mt-2 space-y-2 rounded-2xl bg-orange-50/50 p-4 text-sm leading-6 text-slate-700">
                  {bulletItems.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-600/80">No bullet points were returned.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600/80">Generate a summary to see the output here.</p>
        )}
      </div>
    </div>
  );
};
