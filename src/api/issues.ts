import { apiClient } from './client';
import {
  cleanParams,
  formatPersonName,
  isRecord,
  pickNumber,
  pickString,
  unwrapData,
} from './normalize';
import type {
  AssignIssuePayload,
  Issue,
  IssueListParams,
  IssueListResponse,
  IssuePerson,
  IssuePriority,
  IssueStatus,
  ResolveIssuePayload,
  UpdateIssueStatusPayload,
} from '../types';

const VALID_STATUSES: IssueStatus[] = [
  'open',
  'assigned',
  'in_progress',
  'resolved',
  'closed',
];

const VALID_PRIORITIES: IssuePriority[] = ['low', 'medium', 'high', 'urgent'];

function normalizePerson(
  rawPerson: unknown,
  fallbackId: string,
  fallbackName: string,
  fallbackEmail: string
): IssuePerson | null {
  if (isRecord(rawPerson)) {
    const id = pickString(rawPerson, ['_id', 'id', 'userId'], fallbackId);
    const name = formatPersonName(rawPerson, fallbackName || 'Unknown');
    const email = pickString(rawPerson, ['email'], fallbackEmail);
    if (!id && !name && !email) return null;
    return { id, name, email };
  }
  if (typeof rawPerson === 'string' && rawPerson.trim() !== '') {
    return {
      id: rawPerson.trim(),
      name: fallbackName || 'Assigned admin',
      email: fallbackEmail,
    };
  }
  if (fallbackId || fallbackName || fallbackEmail) {
    return {
      id: fallbackId,
      name: fallbackName || 'Unknown',
      email: fallbackEmail,
    };
  }
  return null;
}

export function normalizeIssue(raw: unknown): Issue {
  const obj = isRecord(raw) ? raw : {};
  const id = pickString(obj, ['_id', 'id'], '');
  const code = pickString(obj, ['issueCode', 'ticketNumber', 'code', 'key']);
  const displayId = code || (id ? `#${id.slice(-6).toUpperCase()}` : 'ISSUE');

  const rawStatus = pickString(obj, ['status'], 'open').toLowerCase();
  const status: IssueStatus = VALID_STATUSES.includes(rawStatus as IssueStatus)
    ? (rawStatus as IssueStatus)
    : 'open';

  const rawPriority = pickString(obj, ['priority'], 'medium').toLowerCase();
  const priority: IssuePriority = VALID_PRIORITIES.includes(
    rawPriority as IssuePriority
  )
    ? (rawPriority as IssuePriority)
    : 'medium';

  const rawStudent =
    obj.student ?? obj.reportedBy ?? obj.user ?? obj.studentId ?? obj.userId;
  const student = normalizePerson(
    rawStudent,
    pickString(obj, ['studentId', 'userId']),
    pickString(obj, ['studentName', 'reporterName'], 'Student'),
    pickString(obj, ['studentEmail', 'reporterEmail'])
  ) ?? { id: '', name: 'Student', email: '' };

  const rawAssignee =
    obj.assignee ?? obj.assignedTo ?? obj.assigneeId ?? obj.assignedToId;
  const assignee = normalizePerson(
    rawAssignee,
    pickString(obj, ['assigneeId', 'assignedToId']),
    pickString(obj, ['assigneeName'], ''),
    pickString(obj, ['assigneeEmail'], '')
  );

  const resolutionObj = isRecord(obj.resolution) ? obj.resolution : null;
  const resolutionNote =
    pickString(obj, ['resolutionNote', 'resolutionNotes']) ||
    pickString(resolutionObj, ['note', 'resolutionNote'], '');

  return {
    id,
    displayId,
    title: pickString(obj, ['title', 'subject'], 'Untitled issue'),
    description: pickString(obj, ['description', 'details', 'message'], ''),
    category: pickString(obj, ['category', 'type'], 'other'),
    priority,
    status,
    student,
    assignee,
    resolutionNote,
    resolvedAt:
      pickString(obj, ['resolvedAt']) ||
      pickString(resolutionObj, ['resolvedAt']) ||
      undefined,
    createdAt: pickString(obj, ['createdAt']) || undefined,
    updatedAt: pickString(obj, ['updatedAt']) || undefined,
  };
}

export async function fetchIssues(
  params?: IssueListParams
): Promise<IssueListResponse> {
  const response = await apiClient.get<unknown>('/api/admin/issues', {
    params: cleanParams(params),
  });
  const payload = response.data;
  const obj = isRecord(payload) ? payload : {};
  const rawList = Array.isArray(obj.data)
    ? obj.data
    : Array.isArray(payload)
      ? payload
      : [];
  const data = rawList.map(normalizeIssue);

  return {
    success: obj.success !== false,
    total: pickNumber(obj, ['total', 'count'], data.length),
    page: pickNumber(obj, ['page'], params?.page ?? 1),
    limit: pickNumber(obj, ['limit'], params?.limit ?? 20),
    data,
  };
}

export async function fetchIssueById(
  issueId: string
): Promise<{ success: boolean; data: Issue }> {
  const response = await apiClient.get<unknown>(
    `/api/admin/issues/${encodeURIComponent(issueId)}`
  );
  const payload = response.data;
  const obj = isRecord(payload) ? payload : {};

  return {
    success: obj.success !== false,
    data: normalizeIssue(unwrapData(payload)),
  };
}

export async function assignIssue(
  issueId: string,
  payload: AssignIssuePayload
): Promise<{ success: boolean; message?: string; data: Issue }> {
  const response = await apiClient.patch<unknown>(
    `/api/admin/issues/${encodeURIComponent(issueId)}/assign`,
    payload
  );
  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data: normalizeIssue(unwrapData(raw)),
  };
}

export async function updateIssueStatus(
  issueId: string,
  payload: UpdateIssueStatusPayload
): Promise<{ success: boolean; message?: string; data: Issue }> {
  const response = await apiClient.patch<unknown>(
    `/api/admin/issues/${encodeURIComponent(issueId)}/status`,
    payload
  );
  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data: normalizeIssue(unwrapData(raw)),
  };
}

export async function resolveIssue(
  issueId: string,
  payload: ResolveIssuePayload
): Promise<{ success: boolean; message?: string; data: Issue }> {
  const response = await apiClient.post<unknown>(
    `/api/admin/issues/${encodeURIComponent(issueId)}/resolution`,
    payload
  );
  const raw = response.data;
  const obj = isRecord(raw) ? raw : {};

  return {
    success: obj.success !== false,
    message: pickString(obj, ['message']) || undefined,
    data: normalizeIssue(unwrapData(raw)),
  };
}

