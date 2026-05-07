import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiClient, getAuthToken } from '../services/api';

type QuizQuestion = {
  question: string;
  options: string[];
  answer?: string;
};

const asText = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (!value) return '';
  if (typeof value === 'object') {
    const item = value as Record<string, unknown>;
    return asText(item.question ?? item.text ?? item.prompt ?? item.content ?? '');
  }
  return '';
};

const asOptions = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => asText(item)).filter(Boolean);
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).map((item) => asText(item)).filter(Boolean);
  }
  return [];
};

const cleanText = (value: string): string =>
  value
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`{1,3}/g, '')
    .trim();

const parseQuestionsFromText = (rawText: string): QuizQuestion[] => {
  const text = rawText.replace(/```(?:json)?/gi, '').trim();

  // Try JSON array/object first
  const arrStart = text.indexOf('[');
  const arrEnd = text.lastIndexOf(']');
  if (arrStart >= 0 && arrEnd > arrStart) {
    const slice = text.slice(arrStart, arrEnd + 1);
    try {
      const parsed = JSON.parse(slice);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => {
            const q = item as Record<string, unknown>;
            return {
              question: cleanText(asText(q.question ?? q.prompt ?? q.text)),
              options: asOptions(q.options ?? q.choices ?? q.answers).map(cleanText),
              answer: cleanText(asText(q.answer ?? q.correctAnswer ?? q.correct_option)),
            };
          })
          .filter((item) => item.question);
      }
    } catch {
      // Ignore and continue with text parsing
    }
  }

  // Parse plaintext format: questions + A/B/C/D options
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const questions: QuizQuestion[] = [];
  let current: QuizQuestion | null = null;

  for (const line of lines) {
    const isOption = /^[A-D][\).:-]\s+/.test(line);
    const isQuestion = /^(Q\d+|Question\s*\d+|\d+[\).])\s*/i.test(line) || (!isOption && /\?$/.test(line));

    if (isQuestion) {
      if (current?.question) {
        questions.push(current);
      }
      current = {
        question: cleanText(line.replace(/^(Q\d+|Question\s*\d+|\d+[\).])\s*/i, '')),
        options: [],
      };
      continue;
    }

    if (isOption && current) {
      current.options.push(cleanText(line.replace(/^[A-D][\).:-]\s+/, '')));
      continue;
    }

    if (current && !current.options.length) {
      current.question = cleanText(`${current.question} ${line}`);
    }
  }

  if (current?.question) {
    questions.push(current);
  }

  return questions;
};

const normalizeQuestions = (quiz: unknown): QuizQuestion[] => {
  if (!quiz) return [];

  const raw = quiz as Record<string, unknown>;
  const candidate = raw.questions ?? raw.quiz ?? raw.items ?? quiz;

  if (typeof candidate === 'string') {
    return parseQuestionsFromText(candidate);
  }

  if (Array.isArray(candidate)) {
    return candidate
      .map((item) => {
        const q = item as Record<string, unknown>;
        const question = cleanText(asText(q.question ?? q.prompt ?? q.text ?? item));
        const options = asOptions(q.options ?? q.choices ?? q.answers).map(cleanText);
        const answer = cleanText(asText(q.answer ?? q.correctAnswer ?? q.correct_option));
        return { question, options, answer };
      })
      .filter((item) => item.question);
  }

  return [];
};

export const QuizPage = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [selected, setSelected] = useState('');
  const [quiz, setQuiz] = useState<any>(null);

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
    const response = await apiClient.quiz(selected, 5);
    setQuiz(response.data.data);
  };

  const questions = normalizeQuestions(quiz);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="rounded-3xl border border-orange-200/30 bg-white/50 p-6">
        <p className="text-xs uppercase tracking-[0.35em] text-orange-600/75">Quiz</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Generate MCQs from your notes</h2>
        <select value={selected} onChange={(event) => setSelected(event.target.value)} className="mt-6 w-full rounded-2xl border border-orange-200/30 bg-white/60 px-4 py-3 text-sm text-slate-900">
          {documents.map((doc) => (
            <option key={doc._id} value={doc._id}>
              {doc.originalName}
            </option>
          ))}
        </select>
        <button onClick={generate} className="mt-4 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-600">
          Generate quiz
        </button>
      </div>
      <div className="rounded-3xl border border-orange-200/30 bg-white/40 p-6">
        {quiz ? (
          questions.length ? (
            <div className="space-y-4">
              {questions.map((item, index) => (
                <div key={`${item.question}-${index}`} className="rounded-2xl border border-orange-200/30 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-900">Q{index + 1}. {item.question}</p>
                  <div className="mt-3 space-y-2">
                    {item.options.map((option, optionIndex) => (
                      <p key={`${option}-${optionIndex}`} className="rounded-xl bg-orange-50/50 px-3 py-2 text-sm text-slate-700">
                        {String.fromCharCode(65 + optionIndex)}. {option}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600/80">Quiz generated, but question format is not recognized yet.</p>
          )
        ) : (
          <p className="text-sm text-slate-600/80">Generate quiz questions from the selected document.</p>
        )}
      </div>
    </div>
  );
};
