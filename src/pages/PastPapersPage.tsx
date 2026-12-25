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
  CheckCircle2,
  FileImage,
  FileText,
  FileUp,
  Info,
  Loader2,
  RotateCcw,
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
import { useUploadPastPaper } from '../hooks/usePapers';
import type { UploadedPastPaper } from '../types';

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

export function PastPapersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState('');
  const [year, setYear] = useState('');
  const [session, setSession] = useState('');
  const [title, setTitle] = useState('');
  const [paperCode, setPaperCode] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [recentUploads, setRecentUploads] = useState<UploadedPastPaper[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadMutation = useUploadPastPaper();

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
          setRecentUploads((prev) => [res.data, ...prev]);
          handleResetAll();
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
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-3"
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
                    ? 'border-[#0d9488] bg-[#0d9488]/5'
                    : 'border-slate-300 bg-slate-50/60 hover:border-[#0d9488]/60 hover:bg-slate-50'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#162032]/5 text-[#0d9488]">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-800">
                  Drag and drop your past paper here, or{' '}
                  <span className="text-[#0d9488] underline underline-offset-2">
                    browse
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  PDF, JPEG, PNG, WebP, or GIF &middot; Max 10 MB
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-start gap-3">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={file.name}
                      className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0d9488]">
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
                      className="mt-2 cursor-pointer text-xs font-medium text-[#0d9488] hover:text-[#0f766e] disabled:opacity-50"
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
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none ${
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
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none ${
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
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SESSION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSession(preset)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    session.trim() === preset
                      ? 'border-[#0d9488] bg-[#0d9488]/10 text-[#0f766e]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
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
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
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
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
            </div>
          </div>

          {/* Progress Bar */}
          {uploadMutation.isPending && (
            <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Uploading paper...</span>
                <span className="tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#0d9488] transition-all duration-150"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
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

        {/* Right Column: Specifications & Session Upload Log */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <Info className="h-4 w-4 text-[#0d9488]" />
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

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Uploaded This Session
              </h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                {recentUploads.length}
              </span>
            </div>

            {recentUploads.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
                <p className="text-xs font-medium text-slate-600">
                  No papers uploaded yet
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Papers you upload during this session will appear here.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {recentUploads.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0d9488]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {item.title || item.fileName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {item.subject} &middot; {item.session} {item.year}
                          {item.paperCode ? ` · ${item.paperCode}` : ''}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                          <span className="truncate">{item.fileName}</span>
                          <span>&middot;</span>
                          <span className="tabular-nums">
                            {formatFileSize(item.size)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
