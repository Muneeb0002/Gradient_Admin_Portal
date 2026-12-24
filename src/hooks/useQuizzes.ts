import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createQuiz,
  deleteQuiz,
  fetchQuizById,
  fetchQuizzes,
  updateQuiz,
} from '../api/quizzes';
import type {
  CreateQuizPayload,
  QuizListParams,
  UpdateQuizPayload,
} from '../types';

export const QUIZ_KEYS = {
  all: ['quizzes'] as const,
  list: (params: QuizListParams) => ['quizzes', 'list', params] as const,
  detail: (quizId: string) => ['quizzes', 'detail', quizId] as const,
};

export function useQuizzes(params: QuizListParams) {
  return useQuery({
    queryKey: QUIZ_KEYS.list(params),
    queryFn: () => fetchQuizzes(params),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useQuizDetail(quizId?: string) {
  return useQuery({
    queryKey: QUIZ_KEYS.detail(quizId ?? ''),
    queryFn: () => fetchQuizById(quizId!),
    enabled: Boolean(quizId),
    staleTime: 60 * 1000,
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateQuizPayload) => createQuiz(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.all });
    },
  });
}

export function useUpdateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      quizId,
      payload,
    }: {
      quizId: string;
      payload: UpdateQuizPayload;
    }) => updateQuiz(quizId, payload),
    onSuccess: (res, variables) => {
      queryClient.setQueryData(QUIZ_KEYS.detail(variables.quizId), res);
      queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.all });
    },
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quizId: string) => deleteQuiz(quizId),
    onSuccess: (_res, quizId) => {
      queryClient.removeQueries({ queryKey: QUIZ_KEYS.detail(quizId) });
      queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.all });
    },
  });
}

