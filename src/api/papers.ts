import { apiClient } from './client';
import {
  isRecord,
  pickNumber,
  pickString,
  unwrapData,
} from './normalize';
import type {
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
  const candidate =
    isRecord(obj.paper) ? obj.paper : unwrapData(raw);
  const paperObj = isRecord(candidate) ? candidate : {};

  const fallbackId = `${Date.now()}-${payload.file.name}`;
  const data: UploadedPastPaper = {
    id: pickString(paperObj, ['_id', 'id', 'paperId'], fallbackId),
    title: pickString(
      paperObj,
      ['title'],
      trimmedTitle || payload.file.name
    ),
    subject: pickString(paperObj, ['subject'], payload.subject.trim()),
    year: pickString(paperObj, ['year'], payload.year.trim()),
    session: pickString(paperObj, ['session'], payload.session.trim()),
    paperCode:
      pickString(paperObj, ['paperCode', 'code'], trimmedPaperCode || '') ||
      undefined,
    fileName: pickString(
      paperObj,
      ['fileName', 'filename', 'originalName', 'originalname'],
      payload.file.name
    ),
    mimeType: pickString(
      paperObj,
      ['mimeType', 'mimetype', 'contentType'],
      payload.file.type || 'application/octet-stream'
    ),
    size: pickNumber(
      paperObj,
      ['length', 'size', 'fileSize'],
      payload.file.size
    ),
    createdAt:
      pickString(paperObj, ['uploadDate', 'createdAt', 'uploadedAt']) ||
      new Date().toISOString(),
  };

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data,
  };
}
