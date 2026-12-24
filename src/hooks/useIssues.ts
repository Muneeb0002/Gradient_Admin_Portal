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
  IssueListParams,
  ResolveIssuePayload,
  UpdateIssueStatusPayload,
} from '../types';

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
      queryClient.setQueryData(ISSUE_KEYS.detail(variables.issueId), {
        success: res.success,
        data: res.data,
      });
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
      queryClient.setQueryData(ISSUE_KEYS.detail(variables.issueId), {
        success: res.success,
        data: res.data,
      });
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
      queryClient.setQueryData(ISSUE_KEYS.detail(variables.issueId), {
        success: res.success,
        data: res.data,
      });
      queryClient.invalidateQueries({ queryKey: ISSUE_KEYS.all });
    },
  });
}

