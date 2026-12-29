import { apiClient } from './client';
import {
  isRecord,
  pickNumber,
  pickString,
  unwrapData,
} from './normalize';
import type {
  DeletePastPaperResponse,
  PastPaperListParams,
  PastPaperListResponse,
  UploadedPastPaper,
  UploadPastPaperPayload,
  UploadPastPaperResponse,
} from '../types';

export const MAX_PAST_PAPER_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_PAST_PAPER_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const PAST_PAPER_ACCEPT_ATTR =
  '.pdf,.jpg,.jpeg,.png,.webp,.gif,application/pdf,image/jpeg,image/png,image/webp,image/gif';

export function normalizePastPaper(
  raw: unknown,
  fallbacks?: Partial<UploadedPastPaper>
): UploadedPastPaper {
  const obj = isRecord(raw) ? raw : {};
  const fileName = pickString(
    obj,
    ['filename', 'fileName', 'originalName', 'originalname'],
    fallbacks?.fileName ?? 'Untitled file'
  );
  const title =
    pickString(obj, ['title'], fallbacks?.title ?? '') || fileName;

  return {
    id: pickString(obj, ['_id', 'id', 'paperId'], fallbacks?.id ?? ''),
    title,
    subject: pickString(obj, ['subject'], fallbacks?.subject ?? ''),
    year: pickString(obj, ['year'], fallbacks?.year ?? ''),
    session:
      pickString(obj, ['session'], fallbacks?.session ?? '') || undefined,
    paperCode:
      pickString(obj, ['paperCode', 'code'], fallbacks?.paperCode ?? '') ||
      undefined,
    fileName,
    mimeType: pickString(
      obj,
      ['contentType', 'mimeType', 'mimetype'],
      fallbacks?.mimeType ?? 'application/octet-stream'
    ),
    size: pickNumber(obj, ['size', 'length', 'fileSize'], fallbacks?.size ?? 0),
    fileUrl: pickString(obj, ['fileUrl'], fallbacks?.fileUrl ?? '') || undefined,
    createdAt:
      pickString(
        obj,
        ['uploadedAt', 'uploadDate', 'createdAt'],
        fallbacks?.createdAt ?? ''
      ) || undefined,
  };
}

export async function fetchPastPapers(
  params?: PastPaperListParams
): Promise<PastPaperListResponse> {
  const query: Record<string, string | number> = {};
  if (params?.subject && params.subject !== 'all') {
    const trimmedSubject = params.subject.trim();
    if (trimmedSubject) {
      query.subject = trimmedSubject;
    }
  }
  if (
    typeof params?.year === 'number' &&
    Number.isInteger(params.year) &&
    params.year >= 1900
  ) {
    query.year = params.year;
  }
  if (typeof params?.page === 'number' && params.page >= 1) {
    query.page = Math.floor(params.page);
  }
  if (
    typeof params?.limit === 'number' &&
    params.limit >= 1 &&
    params.limit <= 100
  ) {
    query.limit = Math.floor(params.limit);
  }

  const response = await apiClient.get<unknown>('/api/admin/papers', {
    params: query,
  });
  const payload = response.data;
  const obj = isRecord(payload) ? payload : {};
  const rawList = Array.isArray(obj.data)
    ? obj.data
    : Array.isArray(payload)
      ? payload
      : [];
  const data = rawList.map((item) => normalizePastPaper(item));

  return {
    success: obj.success !== false,
    total: pickNumber(obj, ['total', 'count'], data.length),
    page: pickNumber(obj, ['page'], params?.page ?? 1),
    limit: pickNumber(obj, ['limit'], params?.limit ?? 20),
    data,
  };
}

export async function uploadPastPaper(
  payload: UploadPastPaperPayload,
  onUploadProgress?: (percent: number) => void
): Promise<UploadPastPaperResponse> {
  const formData = new FormData();
  formData.append('file', payload.file);
  formData.append('subject', payload.subject.trim());
  formData.append('year', payload.year.trim());
  formData.append('session', payload.session.trim());

  const trimmedTitle = payload.title?.trim();
  if (trimmedTitle) {
    formData.append('title', trimmedTitle);
  }

  const trimmedPaperCode = payload.paperCode?.trim();
  if (trimmedPaperCode) {
    formData.append('paperCode', trimmedPaperCode);
  }

  const response = await apiClient.post<unknown>(
    '/api/admin/papers',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (evt) => {
        if (onUploadProgress && evt.total) {
          onUploadProgress(
            Math.min(100, Math.round((evt.loaded * 100) / evt.total))
          );
        }
      },
    }
  );

  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};
  const candidate = isRecord(obj.paper) ? obj.paper : unwrapData(raw);

  const data = normalizePastPaper(candidate, {
    id: `${Date.now()}-${payload.file.name}`,
    title: trimmedTitle || payload.file.name,
    subject: payload.subject.trim(),
    year: payload.year.trim(),
    session: payload.session.trim(),
    paperCode: trimmedPaperCode || undefined,
    fileName: payload.file.name,
    mimeType: payload.file.type || 'application/octet-stream',
    size: payload.file.size,
    createdAt: new Date().toISOString(),
  });

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data,
  };
}

export async function deletePastPaper(
  paperId: string
): Promise<DeletePastPaperResponse> {
  const response = await apiClient.delete<DeletePastPaperResponse>(
    `/api/admin/papers/${encodeURIComponent(paperId)}`
  );
  return response.data ?? { success: true };
}
