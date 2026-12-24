import { apiClient } from './client';
import {
  cleanParams,
  formatPersonName,
  isRecord,
  pickBoolean,
  pickNumber,
  pickOptionalNumber,
  pickString,
  unwrapData,
} from './normalize';
import type {
  AnalyticsFilterParams,
  AnalyticsInterval,
  AnalyticsOverview,
  PassRateAnalytics,
  PerformanceTrendPoint,
  StudentPerformanceAttempt,
  StudentPerformanceDetail,
  SubjectAnalyticsItem,
  WeakStudentItem,
} from '../types';

function normalizeOverview(raw: unknown): AnalyticsOverview {
  const obj = isRecord(raw) ? raw : {};
  const totalAttempts = pickNumber(obj, [
    'totalAttempts',
    'attemptsCount',
    'total',
  ]);
  const passedAttempts = pickNumber(obj, [
    'passedAttempts',
    'passedCount',
    'passed',
  ]);
  const failedAttempts = pickNumber(obj, [
    'failedAttempts',
    'failedCount',
    'failed',
  ]);
  const ungradedAttempts = pickNumber(obj, [
    'ungradedAttempts',
    'ungradedCount',
    'ungraded',
  ]);
  const passRate = pickNumber(obj, ['passRate', 'passPercentage'], 0);
  const averagePercentage = pickNumber(
    obj,
    ['averagePercentage', 'avgPercentage', 'averageScore', 'avgScore'],
    0
  );
  const averageMarks = pickOptionalNumber(obj, [
    'averageMarks',
    'avgMarks',
    'meanMarks',
  ]);
  const studentsWithAttempts = pickNumber(obj, [
    'studentsWithAttempts',
    'uniqueStudents',
    'studentCount',
    'studentsCount',
  ]);

  return {
    totalAttempts,
    passedAttempts,
    failedAttempts,
    ungradedAttempts,
    passRate,
    averagePercentage,
    averageMarks,
    studentsWithAttempts,
  };
}

function formatTrendPeriod(
  rawPeriod: string,
  interval: AnalyticsInterval
): string {
  if (!rawPeriod) return '—';
  // Match YYYY-MM
  if (/^\d{4}-\d{2}$/.test(rawPeriod)) {
    const [year, month] = rawPeriod.split('-').map(Number);
    const d = new Date(year, month - 1, 1);
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  }
  // Match YYYY-MM-DD or ISO timestamp
  const parsed = new Date(rawPeriod);
  if (!Number.isNaN(parsed.getTime())) {
    if (interval === 'month') {
      return parsed.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
    }
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }
  return rawPeriod;
}

function normalizeSubjectItem(raw: unknown): SubjectAnalyticsItem {
  const obj = isRecord(raw) ? raw : {};
  return {
    subject: pickString(obj, ['subject', '_id', 'name'], 'Unknown'),
    attemptCount: pickNumber(obj, [
      'attemptCount',
      'totalAttempts',
      'attempts',
      'count',
    ]),
    passedCount: pickNumber(obj, [
      'passedCount',
      'passedAttempts',
      'passed',
    ]),
    failedCount: pickNumber(obj, [
      'failedCount',
      'failedAttempts',
      'failed',
    ]),
    passRate: pickNumber(obj, ['passRate', 'passPercentage'], 0),
    averagePercentage: pickNumber(
      obj,
      ['averagePercentage', 'averageScore', 'avgPercentage', 'avgScore'],
      0
    ),
  };
}

export async function fetchAnalyticsOverview(
  params?: AnalyticsFilterParams
): Promise<AnalyticsOverview> {
  const response = await apiClient.get<unknown>(
    '/api/admin/analytics/overview',
    { params: cleanParams(params) }
  );
  return normalizeOverview(unwrapData(response.data));
}

export async function fetchAnalyticsPerformance(
  params?: AnalyticsFilterParams & { interval?: AnalyticsInterval }
): Promise<PerformanceTrendPoint[]> {
  const interval: AnalyticsInterval = params?.interval ?? 'day';
  const response = await apiClient.get<unknown>(
    '/api/admin/analytics/performance',
    { params: cleanParams({ ...params, interval }) }
  );
  const unwrapped = unwrapData(response.data);
  const rawList = Array.isArray(unwrapped)
    ? unwrapped
    : isRecord(unwrapped) && Array.isArray(unwrapped.trend)
      ? unwrapped.trend
      : isRecord(unwrapped) && Array.isArray(unwrapped.items)
        ? unwrapped.items
        : [];

  return rawList.map((item) => {
    const obj = isRecord(item) ? item : {};
    const rawPeriod = pickString(
      obj,
      ['period', 'date', 'bucket', 'label', '_id'],
      ''
    );
    return {
      rawPeriod,
      period: formatTrendPeriod(rawPeriod, interval),
      attemptCount: pickNumber(obj, [
        'attemptCount',
        'totalAttempts',
        'attempts',
        'count',
      ]),
      passRate: pickNumber(obj, ['passRate', 'passPercentage'], 0),
      averagePercentage: pickNumber(
        obj,
        ['averagePercentage', 'avgPercentage', 'averageScore', 'avgScore'],
        0
      ),
    };
  });
}

export async function fetchAnalyticsSubjects(
  params?: AnalyticsFilterParams
): Promise<SubjectAnalyticsItem[]> {
  const response = await apiClient.get<unknown>(
    '/api/admin/analytics/subjects',
    { params: cleanParams(params) }
  );
  const unwrapped = unwrapData(response.data);
  const rawList = Array.isArray(unwrapped)
    ? unwrapped
    : isRecord(unwrapped) && Array.isArray(unwrapped.subjects)
      ? unwrapped.subjects
      : [];

  return rawList.map(normalizeSubjectItem);
}

export async function fetchAnalyticsPassRate(
  params?: AnalyticsFilterParams
): Promise<PassRateAnalytics> {
  const response = await apiClient.get<unknown>(
    '/api/admin/analytics/pass-rate',
    { params: cleanParams(params) }
  );
  const obj = isRecord(unwrapData(response.data))
    ? (unwrapData(response.data) as Record<string, unknown>)
    : {};

  return {
    totalAttempts: pickNumber(obj, ['totalAttempts', 'total', 'attempts']),
    passedAttempts: pickNumber(obj, ['passedAttempts', 'passedCount', 'passed']),
    failedAttempts: pickNumber(obj, ['failedAttempts', 'failedCount', 'failed']),
    ungradedAttempts: pickNumber(obj, [
      'ungradedAttempts',
      'ungradedCount',
      'ungraded',
    ]),
    passRate: pickNumber(obj, ['passRate', 'passPercentage'], 0),
  };
}

export async function fetchWeakStudents(
  params?: AnalyticsFilterParams & { limit?: number }
): Promise<WeakStudentItem[]> {
  const response = await apiClient.get<unknown>(
    '/api/admin/analytics/weak-students',
    { params: cleanParams({ limit: 10, ...params }) }
  );
  const unwrapped = unwrapData(response.data);
  const rawList = Array.isArray(unwrapped)
    ? unwrapped
    : isRecord(unwrapped) && Array.isArray(unwrapped.students)
      ? unwrapped.students
      : [];

  return rawList.map((item) => {
    const obj = isRecord(item) ? item : {};
    const studentObj = isRecord(obj.student) ? obj.student : obj;
    const studentId = pickString(obj, ['studentId', '_id', 'id'], '') ||
      pickString(studentObj, ['_id', 'id'], '');

    return {
      studentId,
      studentName: formatPersonName(
        studentObj,
        formatPersonName(obj, 'Student')
      ),
      email: pickString(studentObj, ['email', 'studentEmail'], '') ||
        pickString(obj, ['email', 'studentEmail'], ''),
      averagePercentage: pickNumber(
        obj,
        ['averagePercentage', 'avgPercentage', 'averageScore', 'avgScore'],
        0
      ),
      attemptCount: pickNumber(obj, [
        'attemptCount',
        'totalAttempts',
        'attempts',
        'count',
      ]),
      passedCount: pickOptionalNumber(obj, ['passedCount', 'passedAttempts']) ?? undefined,
      failedCount: pickOptionalNumber(obj, ['failedCount', 'failedAttempts']) ?? undefined,
    };
  });
}

export async function fetchStudentPerformance(
  studentId: string,
  params?: AnalyticsFilterParams
): Promise<StudentPerformanceDetail> {
  const response = await apiClient.get<unknown>(
    `/api/admin/analytics/student/${encodeURIComponent(studentId)}`,
    { params: cleanParams(params) }
  );
  const unwrapped = unwrapData(response.data);
  const obj = isRecord(unwrapped) ? unwrapped : {};
  const studentObj = isRecord(obj.student) ? obj.student : obj;

  const rawSummary = isRecord(obj.summary) ? obj.summary : obj;
  const summary = normalizeOverview(rawSummary);

  const rawSubjects = Array.isArray(obj.subjects)
    ? obj.subjects
    : Array.isArray(obj.subjectResults)
      ? obj.subjectResults
      : Array.isArray(obj.subjectWiseResults)
        ? obj.subjectWiseResults
        : [];
  const subjects = rawSubjects.map(normalizeSubjectItem);

  const rawAttempts = Array.isArray(obj.recentAttempts)
    ? obj.recentAttempts
    : Array.isArray(obj.attempts)
      ? obj.attempts
      : [];

  const recentAttempts: StudentPerformanceAttempt[] = rawAttempts.map(
    (item, idx) => {
      const a = isRecord(item) ? item : {};
      const quizObj = isRecord(a.quiz) ? a.quiz : null;
      const attemptId = pickString(a, ['_id', 'id', 'attemptId'], `attempt-${idx}`);
      const status = pickString(a, ['status'], '');
      const passedVal = pickBoolean(a, ['passed', 'isPassed']);

      return {
        id: attemptId,
        quizTitle:
          pickString(a, ['quizTitle', 'title']) ||
          pickString(quizObj, ['title'], 'Quiz attempt'),
        subject:
          pickString(a, ['subject']) ||
          pickString(quizObj, ['subject'], ''),
        percentage: pickNumber(a, ['percentage', 'scorePercentage', 'score'], 0),
        marksObtained: pickOptionalNumber(a, ['marksObtained', 'obtainedMarks', 'marks']),
        totalMarks: pickOptionalNumber(a, ['totalMarks', 'maxMarks']),
        passed:
          passedVal !== null
            ? passedVal
            : status === 'passed'
              ? true
              : status === 'failed'
                ? false
                : null,
        status: status || undefined,
        submittedAt:
          pickString(a, ['submittedAt', 'completedAt', 'createdAt']) ||
          undefined,
      };
    }
  );

  return {
    studentId:
      pickString(studentObj, ['_id', 'id', 'studentId'], studentId) ||
      studentId,
    studentName: formatPersonName(studentObj, 'Student'),
    email: pickString(studentObj, ['email', 'studentEmail'], ''),
    summary,
    subjects,
    recentAttempts,
  };
}

