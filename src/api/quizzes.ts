import { apiClient } from './client';
import {
  cleanParams,
  isRecord,
  pickNumber,
  pickString,
  unwrapData,
} from './normalize';
import type {
  CreateQuizPayload,
  Quiz,
  QuizDetailResponse,
  QuizListParams,
  QuizListResponse,
  QuizOption,
  QuizQuestion,
  QuizStatus,
  UpdateQuizPayload,
} from '../types';

function normalizeOption(raw: unknown, index: number): QuizOption {
  const fallbackKey = String.fromCharCode(65 + index);
  if (!isRecord(raw)) {
    return { key: fallbackKey, text: String(raw ?? '') };
  }
  return {
    key: pickString(raw, ['key', 'label'], fallbackKey),
    text: pickString(raw, ['text', 'value', 'label'], ''),
  };
}

function normalizeQuestion(raw: unknown): QuizQuestion {
  if (!isRecord(raw)) {
    return {
      prompt: '',
      options: [],
      correctOption: 'A',
      marks: 1,
    };
  }
  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options = rawOptions.map((opt, idx) => normalizeOption(opt, idx));
  return {
    _id: pickString(raw, ['_id']) || undefined,
    id: pickString(raw, ['id', '_id']) || undefined,
    prompt: pickString(raw, ['prompt', 'question', 'text'], ''),
    options,
    correctOption: pickString(
      raw,
      ['correctOption', 'correctAnswer', 'answer'],
      options[0]?.key ?? 'A'
    ),
    marks: Math.max(0, pickNumber(raw, ['marks', 'points', 'score'], 1)),
  };
}

export function normalizeQuiz(raw: unknown): Quiz {
  const obj = isRecord(raw) ? raw : {};
  const rawQuestions = Array.isArray(obj.questions) ? obj.questions : [];
  const questions = rawQuestions.map(normalizeQuestion);

  const rawStatus = pickString(obj, ['status'], 'draft').toLowerCase();
  const status: QuizStatus = rawStatus === 'published' ? 'published' : 'draft';

  const computedMarks = questions.reduce((sum, q) => sum + q.marks, 0);
  const questionCount = pickNumber(
    obj,
    ['questionCount', 'questionsCount', 'totalQuestions'],
    questions.length
  );
  const totalMarks = pickNumber(obj, ['totalMarks'], computedMarks);

  return {
    id: pickString(obj, ['_id', 'id'], ''),
    title: pickString(obj, ['title'], 'Untitled quiz'),
    description: pickString(obj, ['description'], ''),
    subject: pickString(obj, ['subject'], ''),
    topic: pickString(obj, ['topic'], ''),
    instructions: pickString(obj, ['instructions'], ''),
    durationMinutes: Math.max(
      1,
      pickNumber(obj, ['durationMinutes', 'duration'], 20)
    ),
    passingPercentage: Math.min(
      100,
      Math.max(0, pickNumber(obj, ['passingPercentage', 'passPercentage'], 50))
    ),
    status,
    totalMarks,
    questionCount,
    questions,
    createdAt: pickString(obj, ['createdAt']) || undefined,
    updatedAt: pickString(obj, ['updatedAt']) || undefined,
  };
}

export async function fetchQuizzes(
  params?: QuizListParams
): Promise<QuizListResponse> {
  const response = await apiClient.get<unknown>('/api/admin/quizzes', {
    params: cleanParams(params),
  });
  const payload = response.data;
  const obj = isRecord(payload) ? payload : {};
  const rawList = Array.isArray(obj.data)
    ? obj.data
    : Array.isArray(payload)
      ? payload
      : [];
  const data = rawList.map(normalizeQuiz);

  return {
    success: obj.success !== false,
    total: pickNumber(obj, ['total', 'count'], data.length),
    page: pickNumber(obj, ['page'], params?.page ?? 1),
    limit: pickNumber(obj, ['limit'], params?.limit ?? 20),
    data,
  };
}

export async function fetchQuizById(
  quizId: string
): Promise<QuizDetailResponse> {
  const response = await apiClient.get<unknown>(
    `/api/admin/quizzes/${encodeURIComponent(quizId)}`
  );
  const payload = response.data;
  const obj = isRecord(payload) ? payload : {};
  const data = normalizeQuiz(unwrapData(payload));

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data,
  };
}

export async function createQuiz(
  payload: CreateQuizPayload
): Promise<QuizDetailResponse> {
  const response = await apiClient.post<unknown>('/api/admin/quizzes', payload);
  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data: normalizeQuiz(unwrapData(raw)),
  };
}

export async function updateQuiz(
  quizId: string,
  payload: UpdateQuizPayload
): Promise<QuizDetailResponse> {
  const response = await apiClient.patch<unknown>(
    `/api/admin/quizzes/${encodeURIComponent(quizId)}`,
    payload
  );
  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data: normalizeQuiz(unwrapData(raw)),
  };
}

export async function deleteQuiz(
  quizId: string
): Promise<{ success?: boolean; message?: string }> {
  const response = await apiClient.delete<{
    success?: boolean;
    message?: string;
  }>(`/api/admin/quizzes/${encodeURIComponent(quizId)}`);
  return response.data ?? { success: true };
}

