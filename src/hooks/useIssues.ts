import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  assignIssue,
  fetchIssueById,
  fetchIssues,
  resolveIssue,
  updateIssueStatus,
} from '../api/issues';
import type {
  AssignIssuePayload,
  Issue,
  IssueListParams,
  ResolveIssuePayload,
  UpdateIssueStatusPayload,
} from '../types';

function mergeIssueDetail(
  previous: { success: boolean; data: Issue } | undefined,
  res: { success: boolean; data: Issue }
): { success: boolean; data: Issue } {
  if (!previous?.data) {
    return { success: res.success, data: res.data };
  }

  const prevIssue = previous.data;
  const nextIssue = res.data;

  const isUnpopulatedStudent =
    !nextIssue.student.email &&
    (nextIssue.student.name === 'Student' ||
      nextIssue.student.name === 'Unknown') &&
    (!nextIssue.student.id || nextIssue.student.id === prevIssue.student.id);

  const isUnpopulatedAssignee =
    nextIssue.assignee !== null &&
    prevIssue.assignee !== null &&
    nextIssue.assignee.id === prevIssue.assignee.id &&
    !nextIssue.assignee.email &&
    (nextIssue.assignee.name === 'Assigned admin' ||
      nextIssue.assignee.name === 'Unknown');

  return {
    success: res.success,
    data: {
      ...nextIssue,
      student: isUnpopulatedStudent ? prevIssue.student : nextIssue.student,
      assignee:
        nextIssue.assignee === null
          ? null
          : isUnpopulatedAssignee
            ? prevIssue.assignee
            : nextIssue.assignee,
    },
  };
}

export const ISSUE_KEYS = {
  all: ['issues'] as const,
  list: (params: IssueListParams) => ['issues', 'list', params] as const,
  detail: (issueId: string) => ['issues', 'detail', issueId] as const,
};

export function useIssues(params: IssueListParams) {
  return useQuery({
    queryKey: ISSUE_KEYS.list(params),
    queryFn: () => fetchIssues(params),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
}

export function useIssueDetail(issueId?: string) {
  return useQuery({
    queryKey: ISSUE_KEYS.detail(issueId ?? ''),
    queryFn: () => fetchIssueById(issueId!),
    enabled: Boolean(issueId),
    staleTime: 30 * 1000,
  });
}

export function useAssignIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      issueId,
      payload,
    }: {
      issueId: string;
      payload: AssignIssuePayload;
    }) => assignIssue(issueId, payload),
    onSuccess: (res, variables) => {
      queryClient.setQueryData<{ success: boolean; data: Issue }>(
        ISSUE_KEYS.detail(variables.issueId),
        (previous) => mergeIssueDetail(previous, res)
      );
      queryClient.invalidateQueries({ queryKey: ISSUE_KEYS.all });
    },
  });
}

export function useUpdateIssueStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      issueId,
      payload,
    }: {
      issueId: string;
      payload: UpdateIssueStatusPayload;
    }) => updateIssueStatus(issueId, payload),
    onSuccess: (res, variables) => {
      queryClient.setQueryData<{ success: boolean; data: Issue }>(
        ISSUE_KEYS.detail(variables.issueId),
        (previous) => mergeIssueDetail(previous, res)
      );
      queryClient.invalidateQueries({ queryKey: ISSUE_KEYS.all });
    },
  });
}

export function useResolveIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      issueId,
      payload,
    }: {
      issueId: string;
      payload: ResolveIssuePayload;
    }) => resolveIssue(issueId, payload),
    onSuccess: (res, variables) => {
      queryClient.setQueryData<{ success: boolean; data: Issue }>(
        ISSUE_KEYS.detail(variables.issueId),
        (previous) => mergeIssueDetail(previous, res)
      );
      queryClient.invalidateQueries({ queryKey: ISSUE_KEYS.all });
    },
  });
}

