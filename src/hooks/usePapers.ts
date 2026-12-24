import { useMutation } from '@tanstack/react-query';
import { uploadPastPaper } from '../api/papers';
import type { UploadPastPaperPayload } from '../types';

export interface UploadPastPaperVariables {
  payload: UploadPastPaperPayload;
  onUploadProgress?: (percent: number) => void;
}

export const useUploadPastPaper = () => {
  return useMutation({
    mutationFn: ({ payload, onUploadProgress }: UploadPastPaperVariables) =>
      uploadPastPaper(payload, onUploadProgress),
  });
};
