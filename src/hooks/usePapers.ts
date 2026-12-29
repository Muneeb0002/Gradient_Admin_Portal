import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deletePastPaper,
  fetchPastPapers,
  uploadPastPaper,
} from '../api/papers';
import type { PastPaperListParams, UploadPastPaperPayload } from '../types';

export const PAPER_KEYS = {
  all: ['papers'] as const,
  list: (params: PastPaperListParams) => ['papers', 'list', params] as const,
};

export interface UploadPastPaperVariables {
  payload: UploadPastPaperPayload;
  onUploadProgress?: (percent: number) => void;
}

export const usePastPapers = (params: PastPaperListParams) => {
  return useQuery({
    queryKey: PAPER_KEYS.list(params),
    queryFn: () => fetchPastPapers(params),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
};

export const useUploadPastPaper = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, onUploadProgress }: UploadPastPaperVariables) =>
      uploadPastPaper(payload, onUploadProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAPER_KEYS.all });
    },
  });
};

export const useDeletePastPaper = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (paperId: string) => deletePastPaper(paperId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAPER_KEYS.all });
    },
  });
};
