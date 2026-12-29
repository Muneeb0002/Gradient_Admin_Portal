import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileImage,
  FileText,
  FileUp,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiErrorMessage } from '../api/normalize';
import {
  ALLOWED_PAST_PAPER_MIME_TYPES,
  MAX_PAST_PAPER_SIZE_BYTES,
  PAST_PAPER_ACCEPT_ATTR,
} from '../api/papers';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import {
  useDeletePastPaper,
  usePastPapers,
  useUploadPastPaper,
} from '../hooks/usePapers';
import type { PastPaperListParams, UploadedPastPaper } from '../types';

const PAGE_SIZE = 20;

const SUBJECT_OPTIONS = [
  'Geography',
  'Maths',
  'History',
  'Economics',
] as const;

const YEAR_OPTIONS = Array.from({ length: 2026 - 1992 + 1 }, (_, i) =>
  String(2026 - i)
);

const SESSION_PRESETS = ['May June', 'Oct Nov', 'Feb March'];

const EXTENSION_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function getResolvedMimeType(file: File): string {
  if (file.type) return file.type.toLowerCase();
  const dotIndex = file.name.lastIndexOf('.');
  if (dotIndex === -1) return '';
  const ext = file.name.slice(dotIndex).toLowerCase();
  return EXTENSION_TO_MIME[ext] ?? '';
}

function isAllowedPastPaperFile(file: File): boolean {
  const mime = getResolvedMimeType(file);
  return (ALLOWED_PAST_PAPER_MIME_TYPES as readonly string[]).includes(mime);
}

function isImageFile(file: File): boolean {
  return getResolvedMimeType(file).startsWith('image/');
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileTypeLabel(mimeType: string, fileName: string): string {
  const lower = mimeType.toLowerCase();
  if (lower === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
    return 'PDF';
  }
  if (lower.startsWith('image/')) {
    return lower.replace('image/', '').toUpperCase();
  }
  return 'FILE';
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function PastPapersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState('');
  const [year, setYear] = useState('');
  const [session, setSession] = useState('');
  const [title, setTitle] = useState('');
  const [paperCode, setPaperCode] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [filterSubject, setFilterSubject] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<UploadedPastPaper | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadMutation = useUploadPastPaper();
  const deleteMutation = useDeletePastPaper();

  const listParams = useMemo<PastPaperListParams>(() => {
    const params: PastPaperListParams = {
      page: currentPage,
      limit: PAGE_SIZE,
    };
    if (filterSubject !== 'all') {
      params.subject = filterSubject;
    }
    if (filterYear !== 'all') {
      const parsedYear = Number(filterYear);
      if (Number.isInteger(parsedYear)) {
        params.year = parsedYear;
      }
    }
    return params;
  }, [currentPage, filterSubject, filterYear]);

  const papersQuery = usePastPapers(listParams);
  const papers = papersQuery.data?.data ?? [];
  const totalPapers = papersQuery.data?.total ?? papers.length;
  const totalPages = Math.max(1, Math.ceil(totalPapers / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const hasActiveFilters = filterSubject !== 'all' || filterYear !== 'all';

  const previewUrl = useMemo(() => {
    if (!file || !isImageFile(file)) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (candidate: File | null | undefined) => {
    if (!candidate) return;

    if (!isAllowedPastPaperFile(candidate)) {
      toast.error(
        'Invalid file type. Please upload a PDF, JPEG, PNG, WebP, or GIF file.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (candidate.size > MAX_PAST_PAPER_SIZE_BYTES) {
      toast.error('File exceeds the 10 MB size limit.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFile(candidate);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    validateAndSelectFile(e.target.files?.[0]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    validateAndSelectFile(e.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleResetAll = () => {
    clearSelectedFile();
    setSubject('');
    setYear('');
    setSession('');
    setTitle('');
    setPaperCode('');
    setUploadProgress(0);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!file) {
      toast.error('Please select a PDF or image file to upload.');
      return;
    }

    const trimmedSubject = subject.trim();
    if (!trimmedSubject) {
      toast.error('Please select a subject.');
      return;
    }

    const trimmedYear = year.trim();
    const numericYear = Number(trimmedYear);
    if (
      !/^\d{4}$/.test(trimmedYear) ||
      !Number.isInteger(numericYear) ||
      numericYear < 1992 ||
      numericYear > 2026
    ) {
      toast.error('Please select a valid year (1992–2026).');
      return;
    }

    const trimmedSession = session.trim();
    if (!trimmedSession) {
      toast.error('Session is required.');
      return;
    }
    if (trimmedSession.length > 80) {
      toast.error('Session must be 80 characters or fewer.');
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length > 160) {
      toast.error('Title must be 160 characters or fewer.');
      return;
    }

    const trimmedPaperCode = paperCode.trim();
    if (trimmedPaperCode.length > 80) {
      toast.error('Paper code must be 80 characters or fewer.');
      return;
    }

    setUploadProgress(0);

    uploadMutation.mutate(
      {
        payload: {
          file,
          subject: trimmedSubject,
          year: trimmedYear,
          session: trimmedSession,
          ...(trimmedTitle ? { title: trimmedTitle } : {}),
          ...(trimmedPaperCode ? { paperCode: trimmedPaperCode } : {}),
        },
        onUploadProgress: (percent) => {
          setUploadProgress(percent);
        },
      },
      {
        onSuccess: (res) => {
          toast.success(res.message || 'Past paper uploaded successfully');
          handleResetAll();
          setCurrentPage(1);
        },
        onError: (err) => {
          toast.error(
            getApiErrorMessage(err, 'Failed to upload past paper')
          );
          setUploadProgress(0);
        },
      }
    );
  };

  const handleClearFilters = () => {
    setFilterSubject('all');
    setFilterYear('all');
    setCurrentPage(1);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: (res) => {
        toast.success(res.message || 'Past paper deleted successfully.');
        setDeleteTarget(null);
        if (papers.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => Math.max(1, prev - 1));
        }
      },
      onError: (err) => {
        toast.error(getApiErrorMessage(err, 'Failed to delete past paper.'));
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row */}
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Upload Past Paper
        </h2>
        <p className="text-xs text-slate-500">
          Upload a PDF or image past paper directly to the admin paper store
          (GridFS).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Upload Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6 lg:col-span-3"
        >
          {/* File Dropzone */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Paper File <span className="text-rose-500">*</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept={PAST_PAPER_ACCEPT_ATTR}
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
                  isDragging
                    ? 'border-[#0070BB] bg-[#0070BB]/5'
                    : 'border-slate-300 bg-slate-50/60 hover:border-[#0070BB]/60 hover:bg-slate-50'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0070BB]/10 text-[#0070BB]">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-800">
                  Drag and drop your past paper here, or{' '}
                  <span className="text-[#0070BB] underline underline-offset-2">
                    browse
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  PDF, JPEG, PNG, WebP, or GIF &middot; Max 10 MB
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DCE4EE] bg-[#EDF2F7] p-3.5">
                <div className="flex items-start gap-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={file.name}
                      className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-[#DCE4EE] bg-white text-[#0070BB]">
                      {isImageFile(file) ? (
                        <FileImage className="h-6 w-6" />
                      ) : (
                        <FileText className="h-6 w-6" />
                      )}
                      <span className="mt-0.5 text-[10px] font-semibold text-slate-500">
                        {getFileTypeLabel(getResolvedMimeType(file), file.name)}
                      </span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {file.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="rounded bg-white px-1.5 py-0.5 font-medium text-slate-600 ring-1 ring-slate-200">
                        {getFileTypeLabel(getResolvedMimeType(file), file.name)}
                      </span>
                      <span className="tabular-nums">
                        {formatFileSize(file.size)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadMutation.isPending}
                      className="mt-2 cursor-pointer text-xs font-medium text-[#0070BB] hover:text-[#005A99] disabled:opacity-50"
                    >
                      Replace file
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    disabled={uploadMutation.isPending}
                    aria-label="Remove selected file"
                    className="cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Required Metadata */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="paperSubject"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Subject <span className="text-rose-500">*</span>
              </label>
              <select
                id="paperSubject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none ${
                  subject ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                <option value="">Select subject</option>
                {SUBJECT_OPTIONS.map((item) => (
                  <option key={item} value={item} className="text-slate-900">
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="paperYear"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Year <span className="text-rose-500">*</span>
              </label>
              <select
                id="paperYear"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none ${
                  year ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                <option value="">Select year</option>
                {YEAR_OPTIONS.map((item) => (
                  <option key={item} value={item} className="text-slate-900">
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="paperSession"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Session <span className="text-rose-500">*</span>
            </label>
            <input
              id="paperSession"
              type="text"
              maxLength={80}
              value={session}
              onChange={(e) => setSession(e.target.value)}
              placeholder="e.g. May June"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SESSION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSession(preset)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    session.trim() === preset
                      ? 'border-[#0070BB] bg-[#0070BB]/10 text-[#005A99]'
                      : 'border-[#DCE4EE] bg-[#EDF2F7] text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Metadata */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="paperTitle"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Title <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                id="paperTitle"
                type="text"
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AS Level Paper 2"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="paperCode"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Paper Code <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                id="paperCode"
                type="text"
                maxLength={80}
                value={paperCode}
                onChange={(e) => setPaperCode(e.target.value)}
                placeholder="e.g. 9700/21"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
              />
            </div>
          </div>

          {/* Progress Bar */}
          {uploadMutation.isPending && (
            <div className="space-y-1.5 rounded-lg border border-[#DCE4EE] bg-[#EDF2F7] p-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Uploading paper...</span>
                <span className="tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#0070BB] transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleResetAll}
              disabled={uploadMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0070BB] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#005A99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileUp className="h-3.5 w-3.5" />
              )}
              <span>
                {uploadMutation.isPending ? 'Uploading...' : 'Upload Past Paper'}
              </span>
            </button>
          </div>
        </form>

        {/* Right Column: Specifications & Summary */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-[#DCE4EE] bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-[#0070BB]" />
              <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Upload Specifications
              </h3>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Allowed Formats</dt>
                <dd className="text-right font-medium text-slate-800">
                  PDF, JPEG, PNG, WebP, GIF
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Max File Size</dt>
                <dd className="text-right font-medium text-slate-800">10 MB</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Required Fields</dt>
                <dd className="text-right font-medium text-slate-800">
                  Subject, Year, Session
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Optional Fields</dt>
                <dd className="text-right font-medium text-slate-800">
                  Title, Paper Code
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#DCE4EE] bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Total Matching Papers
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
              {papersQuery.isLoading ? '—' : totalPapers}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasActiveFilters
                ? 'Matching the selected subject and year filters.'
                : 'Stored past papers available across all subjects and years.'}
            </p>
          </div>
        </div>
      </div>

      {/* Uploaded Past Papers Table */}
      <section className="overflow-hidden rounded-xl border border-[#DCE4EE] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Uploaded Past Papers ({papersQuery.isLoading ? '—' : totalPapers})
              </h3>
              {papersQuery.isFetching && !papersQuery.isLoading && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0070BB]" />
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Filter by subject or year, and delete papers when needed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="filter-paper-subject" className="sr-only">
              Filter by subject
            </label>
            <select
              id="filter-paper-subject"
              value={filterSubject}
              onChange={(e) => {
                setFilterSubject(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#0070BB] focus:outline-none"
            >
              <option value="all">All subjects</option>
              {SUBJECT_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label htmlFor="filter-paper-year" className="sr-only">
              Filter by year
            </label>
            <select
              id="filter-paper-year"
              value={filterYear}
              onChange={(e) => {
                setFilterYear(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#0070BB] focus:outline-none"
            >
              <option value="all">All years</option>
              {YEAR_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                Clear filters
              </button>
            )}

            <button
              type="button"
              onClick={() => papersQuery.refetch()}
              disabled={papersQuery.isFetching}
              aria-label="Refresh past papers"
              title="Refresh past papers"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  papersQuery.isFetching ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {papersQuery.isLoading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0070BB]" />
            Loading past papers...
          </div>
        ) : papersQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center text-sm text-rose-600">
            <p>
              {getApiErrorMessage(
                papersQuery.error,
                'Failed to load past papers.'
              )}
            </p>
            <button
              type="button"
              onClick={() => papersQuery.refetch()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : papers.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileText className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              {hasActiveFilters
                ? 'No past papers match your filters'
                : 'No past papers uploaded yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasActiveFilters
                ? 'Try changing the subject or year filter.'
                : 'Use the form above to upload your first past paper.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Paper</th>
                    <th className="px-5 py-3">Subject</th>
                    <th className="px-5 py-3">Year</th>
                    <th className="px-5 py-3">File</th>
                    <th className="px-5 py-3">Uploaded</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {papers.map((item) => {
                    const isImg = item.mimeType
                      .toLowerCase()
                      .startsWith('image/');
                    const metaParts = [item.session, item.paperCode].filter(
                      Boolean
                    );
                    return (
                      <tr
                        key={item.id || item.fileName}
                        className="transition hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE4EE] bg-[#EDF2F7] text-[#0070BB]">
                              {isImg ? (
                                <FileImage className="h-4 w-4" />
                              ) : (
                                <FileText className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-xs truncate font-medium text-slate-900">
                                {item.title || item.fileName}
                              </p>
                              <p className="max-w-xs truncate text-xs text-slate-500">
                                {item.fileName}
                                {metaParts.length > 0
                                  ? ` · ${metaParts.join(' · ')}`
                                  : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-700">
                          {item.subject || '—'}
                        </td>
                        <td className="px-5 py-3 text-slate-700 tabular-nums">
                          {item.year || '—'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                              {getFileTypeLabel(item.mimeType, item.fileName)}
                            </span>
                            <span className="tabular-nums">
                              {formatFileSize(item.size)}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            disabled={!item.id || deleteMutation.isPending}
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCE4EE] bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:flex-row">
              <p className="text-xs text-slate-500">
                Showing{' '}
                <span className="font-medium text-slate-700">
                  {(safePage - 1) * PAGE_SIZE + 1}
                </span>
                –
                <span className="font-medium text-slate-700">
                  {Math.min(safePage * PAGE_SIZE, totalPapers)}
                </span>{' '}
                of{' '}
                <span className="font-medium text-slate-700">
                  {totalPapers}
                </span>{' '}
                papers
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1 || papersQuery.isFetching}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DCE4EE] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>

                <span className="px-2 text-xs font-medium text-slate-600 tabular-nums">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage === totalPages || papersQuery.isFetching}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DCE4EE] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete past paper"
        targetLabel={deleteTarget?.title || deleteTarget?.fileName || 'this paper'}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
