import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  fetchAnalyticsOverview,
  fetchAnalyticsPassRate,
  fetchAnalyticsPerformance,
  fetchAnalyticsSubjects,
  fetchStudentPerformance,
  fetchWeakStudents,
} from '../api/analytics';
import type { AnalyticsFilterParams, AnalyticsInterval } from '../types';

export const ANALYTICS_KEYS = {
  all: ['analytics'] as const,
  overview: (params: AnalyticsFilterParams) =>
    ['analytics', 'overview', params] as const,
  performance: (
    params: AnalyticsFilterParams & { interval: AnalyticsInterval }
  ) => ['analytics', 'performance', params] as const,
  subjects: (params: AnalyticsFilterParams) =>
    ['analytics', 'subjects', params] as const,
  passRate: (params: AnalyticsFilterParams) =>
    ['analytics', 'pass-rate', params] as const,
  weakStudents: (params: AnalyticsFilterParams & { limit?: number }) =>
    ['analytics', 'weak-students', params] as const,
  student: (studentId: string, params: AnalyticsFilterParams) =>
    ['analytics', 'student', studentId, params] as const,
};

export function useAnalyticsOverview(params: AnalyticsFilterParams) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.overview(params),
    queryFn: () => fetchAnalyticsOverview(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export function useAnalyticsPerformance(
  params: AnalyticsFilterParams & { interval: AnalyticsInterval }
) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.performance(params),
    queryFn: () => fetchAnalyticsPerformance(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export function useAnalyticsSubjects(params: AnalyticsFilterParams = {}) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.subjects(params),
    queryFn: () => fetchAnalyticsSubjects(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export function useAnalyticsPassRate(params: AnalyticsFilterParams) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.passRate(params),
    queryFn: () => fetchAnalyticsPassRate(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export function useWeakStudents(
  params: AnalyticsFilterParams & { limit?: number }
) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.weakStudents(params),
    queryFn: () => fetchWeakStudents(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

export function useStudentPerformance(
  studentId: string | undefined,
  params: AnalyticsFilterParams
) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.student(studentId ?? '', params),
    queryFn: () => fetchStudentPerformance(studentId!, params),
    enabled: Boolean(studentId),
    staleTime: 2 * 60 * 1000,
  });
}

