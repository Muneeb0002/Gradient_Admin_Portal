import {
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  Award,
  BookOpenCheck,
  Check,
  CircleHelp,
  Clock3,
  Eye,
  Loader2,
  type LucideIcon,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiErrorMessage } from '../api/normalize';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { LogoLoader } from '../components/common/LogoLoader';
import { Modal } from '../components/common/Modal';
import { useAnalyticsSubjects } from '../hooks/useAnalytics';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  useCreateQuiz,
  useDeleteQuiz,
  useQuizDetail,
  useQuizzes,
  useUpdateQuiz,
} from '../hooks/useQuizzes';
import type {
  CreateQuizPayload,
  Quiz,
  QuizOption,
  QuizQuestion,
  QuizStatus,
  UpdateQuizPayload,
} from '../types';

type QuizFormState = CreateQuizPayload;

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

const createQuestion = (): QuizQuestion => ({
  prompt: '',
  options: [
    { key: 'A', text: '' },
    { key: 'B', text: '' },
    { key: 'C', text: '' },
    { key: 'D', text: '' },
  ],
  correctOption: 'A',
  marks: 1,
});

const createEmptyForm = (): QuizFormState => ({
  title: '',
  description: '',
  subject: '',
  topic: '',
  instructions: '',
  durationMinutes: 20,
  passingPercentage: 50,
  status: 'draft',
  questions: [createQuestion()],
});

function quizToFormState(quiz: Quiz): QuizFormState {
  const mappedQuestions: QuizQuestion[] =
    quiz.questions.length > 0
      ? quiz.questions.map((question) => {
          const rekeyedOptions: QuizOption[] =
            question.options.length >= 2
              ? question.options.map((opt, idx) => ({
                  key: opt.key || OPTION_KEYS[idx] || String(idx + 1),
                  text: opt.text,
                }))
              : [
                  { key: 'A', text: question.options[0]?.text ?? '' },
                  { key: 'B', text: question.options[1]?.text ?? '' },
                ];
          const validCorrect = rekeyedOptions.some(
            (o) => o.key === question.correctOption
          )
            ? question.correctOption
            : rekeyedOptions[0].key;
          return {
            prompt: question.prompt,
            options: rekeyedOptions,
            correctOption: validCorrect,
            marks: question.marks || 1,
          };
        })
      : [createQuestion()];

  return {
    title: quiz.title,
    description: quiz.description,
    subject: quiz.subject,
    topic: quiz.topic,
    instructions: quiz.instructions,
    durationMinutes: quiz.durationMinutes,
    passingPercentage: quiz.passingPercentage,
    status: quiz.status,
    questions: mappedQuestions,
  };
}

function normalizeQuestionsForSubmit(
  questions: QuizQuestion[]
): CreateQuizPayload['questions'] {
  return questions.map((q) => ({
    prompt: q.prompt.trim(),
    options: q.options.map((opt, idx) => ({
      key: opt.key || OPTION_KEYS[idx] || String(idx + 1),
      text: opt.text.trim(),
    })),
    correctOption: q.correctOption,
    marks: Number(q.marks),
  }));
}

function areQuestionsEqual(
  a: CreateQuizPayload['questions'],
  b: QuizQuestion[]
): boolean {
  if (a.length !== b.length) return false;
  return a.every((qa, idx) => {
    const qb = b[idx];
    if (!qb) return false;
    if (
      qa.prompt !== qb.prompt.trim() ||
      qa.correctOption !== qb.correctOption ||
      qa.marks !== Number(qb.marks) ||
      qa.options.length !== qb.options.length
    ) {
      return false;
    }
    return qa.options.every(
      (opt, optIdx) =>
        opt.key === qb.options[optIdx]?.key &&
        opt.text === qb.options[optIdx]?.text.trim()
    );
  });
}

function QuizStatusBadge({ status }: { status: QuizStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
        status === 'published'
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-amber-50 text-amber-700'
      }`}
    >
      {status}
    </span>
  );
}

export function QuizzesPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [statusFilter, setStatusFilter] = useState<'all' | QuizStatus>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [formMode, setFormMode] = useState<'closed' | 'create' | 'edit'>(
    'closed'
  );
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [previewQuizId, setPreviewQuizId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);
  const [togglingQuizId, setTogglingQuizId] = useState<string | null>(null);

  const listParams = useMemo(
    () => ({
      status: statusFilter === 'all' ? undefined : statusFilter,
      subject: subjectFilter === 'all' ? undefined : subjectFilter,
      search: debouncedSearch || undefined,
      page,
      limit,
    }),
    [statusFilter, subjectFilter, debouncedSearch, page, limit]
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    useQuizzes(listParams);
  const { data: analyticsSubjects } = useAnalyticsSubjects({});

  const previewDetailQuery = useQuizDetail(previewQuizId ?? undefined);
  const editDetailQuery = useQuizDetail(
    formMode === 'edit' && editingQuizId ? editingQuizId : undefined
  );

  const createQuizMutation = useCreateQuiz();
  const updateQuizMutation = useUpdateQuiz();
  const deleteQuizMutation = useDeleteQuiz();

  const quizzes = useMemo(() => data?.data ?? [], [data?.data]);
  const totalCount = data?.total ?? quizzes.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const safePage = Math.min(page, totalPages);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const q of quizzes) {
      if (q.subject) set.add(q.subject);
    }
    for (const item of analyticsSubjects ?? []) {
      if (item.subject && item.subject !== 'Unknown') {
        set.add(item.subject);
      }
    }
    if (subjectFilter !== 'all') {
      set.add(subjectFilter);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [quizzes, analyticsSubjects, subjectFilter]);

  const publishedCount = quizzes.filter(
    (quiz) => quiz.status === 'published'
  ).length;
  const draftCount = quizzes.length - publishedCount;
  const totalMarksSum = quizzes.reduce(
    (sum, quiz) => sum + (quiz.totalMarks || 0),
    0
  );

  const openCreateForm = () => {
    setEditingQuizId(null);
    setFormMode('create');
  };

  const openEditForm = (quiz: Quiz) => {
    setPreviewQuizId(null);
    setEditingQuizId(quiz.id);
    setFormMode('edit');
  };

  const closeFormModal = () => {
    setFormMode('closed');
    setEditingQuizId(null);
  };

  const toggleQuizStatus = (quiz: Quiz) => {
    const nextStatus: QuizStatus =
      quiz.status === 'published' ? 'draft' : 'published';

    if (nextStatus === 'published' && quiz.questionCount === 0) {
      toast.error(
        'Add at least one question with a correct answer before publishing.'
      );
      return;
    }

    setTogglingQuizId(quiz.id);
    updateQuizMutation.mutate(
      { quizId: quiz.id, payload: { status: nextStatus } },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              (nextStatus === 'published'
                ? 'Quiz published successfully.'
                : 'Quiz moved to draft.')
          );
        },
        onError: (err) => {
          toast.error(getApiErrorMessage(err, 'Failed to update quiz status.'));
        },
        onSettled: () => {
          setTogglingQuizId(null);
        },
      }
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    deleteQuizMutation.mutate(targetId, {
      onSuccess: (res) => {
        toast.success(res.message || 'Quiz deleted successfully.');
        if (previewQuizId === targetId) {
          setPreviewQuizId(null);
        }
        setDeleteTarget(null);
      },
      onError: (err) => {
        toast.error(getApiErrorMessage(err, 'Failed to delete quiz.'));
      },
    });
  };

  if (isLoading) {
    return <LogoLoader />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{getApiErrorMessage(error, 'Failed to load quizzes.')}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100/50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const previewQuiz = previewDetailQuery.data?.data;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Quiz Management
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Create, edit, publish, and manage quizzes and answer keys.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create quiz
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total quizzes"
          value={totalCount}
          icon={BookOpenCheck}
        />
        <SummaryCard
          label="Published (page)"
          value={publishedCount}
          icon={Check}
        />
        <SummaryCard
          label="Drafts (page)"
          value={draftCount}
          icon={CircleHelp}
        />
        <SummaryCard
          label="Total marks (page)"
          value={totalMarksSum}
          icon={Award}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between lg:px-5">
          <div className="flex items-center gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Quizzes ({totalCount})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Search quizzes or narrow the list by status and subject.
              </p>
            </div>
            {isFetching && (
              <Loader2 className="h-4 w-4 animate-spin text-[#0d9488]" />
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-nowrap">
            <div className="relative min-w-0 sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search quizzes..."
                aria-label="Search quizzes"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
            </div>
            <label className="sr-only" htmlFor="quiz-status-filter">
              Filter by status
            </label>
            <select
              id="quiz-status-filter"
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === 'all' ||
                  value === 'draft' ||
                  value === 'published'
                ) {
                  setStatusFilter(value);
                  setPage(1);
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0d9488] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <label className="sr-only" htmlFor="quiz-subject-filter">
              Filter by subject
            </label>
            <select
              id="quiz-subject-filter"
              value={subjectFilter}
              onChange={(event) => {
                setSubjectFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0d9488] focus:outline-none"
            >
              <option value="all">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3 p-3 lg:hidden">
          {quizzes.length ? (
            quizzes.map((quiz) => {
              const isToggling =
                togglingQuizId === quiz.id && updateQuizMutation.isPending;
              return (
                <article
                  key={quiz.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setPreviewQuizId(quiz.id)}
                        className="block max-w-full cursor-pointer truncate text-left text-sm font-semibold text-slate-900"
                      >
                        {quiz.title}
                      </button>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {quiz.subject}
                        {quiz.topic ? ` · ${quiz.topic}` : ''}
                      </p>
                    </div>
                    <QuizStatusBadge status={quiz.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>{quiz.questionCount} questions</span>
                    <span>{quiz.totalMarks} marks</span>
                    <span>{quiz.durationMinutes} minutes</span>
                    <span>Pass {quiz.passingPercentage}%</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewQuizId(quiz.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(quiz)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => toggleQuizStatus(quiz)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isToggling && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {quiz.status === 'draft' ? 'Publish' : 'Move to draft'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(quiz)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="px-2 py-8 text-center text-sm text-slate-500">
              {search || statusFilter !== 'all' || subjectFilter !== 'all'
                ? 'No quizzes match these filters.'
                : 'No quizzes yet. Create your first quiz to get started.'}
            </p>
          )}
        </div>

        <div className="hidden lg:block">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="w-[28%] px-5 py-3">Quiz</th>
                <th className="w-[15%] px-5 py-3">Subject</th>
                <th className="w-[15%] px-5 py-3">Questions / Marks</th>
                <th className="w-[12%] px-5 py-3">Duration</th>
                <th className="w-[14%] px-5 py-3">Status</th>
                <th className="w-[16%] px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quizzes.length ? (
                quizzes.map((quiz) => {
                  const isToggling =
                    togglingQuizId === quiz.id && updateQuizMutation.isPending;
                  return (
                    <tr
                      key={quiz.id}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => setPreviewQuizId(quiz.id)}
                          className="block max-w-full cursor-pointer truncate text-left font-medium text-slate-900 hover:text-[#0d9488]"
                        >
                          {quiz.title}
                        </button>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {quiz.topic || '—'}
                        </p>
                      </td>
                      <td className="truncate px-5 py-3 text-slate-600">
                        {quiz.subject || '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-600 tabular-nums">
                        <span>{quiz.questionCount} Qs</span>
                        <span className="ml-1.5 text-xs text-slate-400">
                          · {quiz.totalMarks} marks
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-600 tabular-nums">
                        {quiz.durationMinutes} min
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col items-start gap-1.5">
                          <QuizStatusBadge status={quiz.status} />
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => toggleQuizStatus(quiz)}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#0d9488] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isToggling && (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            )}
                            {quiz.status === 'draft'
                              ? 'Publish'
                              : 'Move to draft'}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <IconButton
                            label={`View ${quiz.title}`}
                            onClick={() => setPreviewQuizId(quiz.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </IconButton>
                          <IconButton
                            label={`Edit ${quiz.title}`}
                            onClick={() => openEditForm(quiz)}
                          >
                            <Pencil className="h-4 w-4" />
                          </IconButton>
                          <IconButton
                            label={`Delete ${quiz.title}`}
                            onClick={() => setDeleteTarget(quiz)}
                            danger
                          >
                            <Trash2 className="h-4 w-4" />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    {search || statusFilter !== 'all' || subjectFilter !== 'all'
                      ? 'No quizzes match these filters.'
                      : 'No quizzes yet. Create your first quiz to get started.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalCount > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:px-5">
            <p className="text-xs text-slate-500">
              Showing {(safePage - 1) * limit + 1}–
              {Math.min(safePage * limit, totalCount)} of {totalCount} quizzes
            </p>
            <div className="flex items-center gap-2">
              <label
                htmlFor="quiz-page-size"
                className="text-xs text-slate-500"
              >
                Rows
              </label>
              <select
                id="quiz-page-size"
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={formMode !== 'closed'}
        onClose={closeFormModal}
        title={formMode === 'edit' ? 'Edit quiz' : 'Create quiz'}
        description="Set quiz details, questions, answer options, and correct answers."
        maxWidthClass="max-w-3xl"
      >
        {formMode === 'create' && (
          <QuizFormBody
            key="create-new"
            mode="create"
            isPending={createQuizMutation.isPending}
            onCancel={closeFormModal}
            onCreate={(payload) => {
              createQuizMutation.mutate(payload, {
                onSuccess: (res) => {
                  toast.success(res.message || 'Quiz created successfully.');
                  closeFormModal();
                },
                onError: (err) => {
                  toast.error(getApiErrorMessage(err, 'Failed to create quiz.'));
                },
              });
            }}
          />
        )}

        {formMode === 'edit' && (
          <>
            {editDetailQuery.isLoading ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0d9488]" />
                Loading quiz details...
              </div>
            ) : editDetailQuery.isError || !editDetailQuery.data?.data ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700">
                <div className="flex items-center justify-between gap-3">
                  <span>
                    {getApiErrorMessage(
                      editDetailQuery.error,
                      'Failed to load quiz details.'
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => editDetailQuery.refetch()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                  </button>
                </div>
              </div>
            ) : (
              <QuizFormBody
                key={editDetailQuery.data.data.id}
                mode="edit"
                initialQuiz={editDetailQuery.data.data}
                isPending={updateQuizMutation.isPending}
                onCancel={closeFormModal}
                onUpdate={(quizId, payload) => {
                  updateQuizMutation.mutate(
                    { quizId, payload },
                    {
                      onSuccess: (res) => {
                        toast.success(
                          res.message || 'Quiz updated successfully.'
                        );
                        closeFormModal();
                      },
                      onError: (err) => {
                        toast.error(
                          getApiErrorMessage(err, 'Failed to update quiz.')
                        );
                      },
                    }
                  );
                }}
              />
            )}
          </>
        )}
      </Modal>

      <Modal
        open={Boolean(previewQuizId)}
        onClose={() => setPreviewQuizId(null)}
        title={previewQuiz?.title ?? 'Quiz details'}
        description={
          previewQuiz
            ? `${previewQuiz.subject}${previewQuiz.topic ? ` · ${previewQuiz.topic}` : ''}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {previewDetailQuery.isLoading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0d9488]" />
            Loading quiz details...
          </div>
        ) : previewDetailQuery.isError || !previewQuiz ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700">
            <div className="flex items-center justify-between gap-3">
              <span>
                {getApiErrorMessage(
                  previewDetailQuery.error,
                  'Failed to load quiz details.'
                )}
              </span>
              <button
                type="button"
                onClick={() => previewDetailQuery.refetch()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <QuizStatusBadge status={previewQuiz.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                <Clock3 className="h-3.5 w-3.5" />
                {previewQuiz.durationMinutes} minutes
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                Pass mark: {previewQuiz.passingPercentage}%
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                Total marks: {previewQuiz.totalMarks}
              </span>
            </div>
            {previewQuiz.description && (
              <p className="text-sm leading-relaxed text-slate-600">
                {previewQuiz.description}
              </p>
            )}
            {previewQuiz.instructions && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  Instructions
                </p>
                <p className="text-sm text-slate-700">
                  {previewQuiz.instructions}
                </p>
              </div>
            )}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Questions ({previewQuiz.questions.length})
              </h3>
              {previewQuiz.questions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                  No questions added yet.
                </p>
              ) : (
                previewQuiz.questions.map((question, index) => (
                  <div
                    key={question.id ?? `${previewQuiz.id}-question-${index}`}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <p className="text-sm font-medium text-slate-900">
                        {index + 1}. {question.prompt}
                      </p>
                      <span className="shrink-0 text-xs text-slate-500">
                        {question.marks}{' '}
                        {question.marks === 1 ? 'mark' : 'marks'}
                      </span>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {question.options.map((option) => {
                        const correct = option.key === question.correctOption;
                        return (
                          <div
                            key={option.key}
                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                              correct
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-slate-200 text-slate-600'
                            }`}
                          >
                            <span className="font-medium">{option.key}.</span>
                            <span className="min-w-0 flex-1">{option.text}</span>
                            {correct && <Check className="h-4 w-4 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={
                  togglingQuizId === previewQuiz.id &&
                  updateQuizMutation.isPending
                }
                onClick={() => toggleQuizStatus(previewQuiz)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {togglingQuizId === previewQuiz.id &&
                  updateQuizMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                {previewQuiz.status === 'draft'
                  ? 'Publish quiz'
                  : 'Move to draft'}
              </button>
              <button
                type="button"
                onClick={() => openEditForm(previewQuiz)}
                className="cursor-pointer rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e]"
              >
                Edit quiz
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete quiz"
        targetLabel={deleteTarget?.title ?? ''}
        isLoading={deleteQuizMutation.isPending}
      >
        <p className="text-xs text-slate-500">
          This permanently deletes the quiz and its questions from the system.
        </p>
      </ConfirmDeleteModal>
    </div>
  );
}

interface QuizFormBodyProps {
  mode: 'create' | 'edit';
  initialQuiz?: Quiz;
  isPending: boolean;
  onCancel: () => void;
  onCreate?: (payload: CreateQuizPayload) => void;
  onUpdate?: (quizId: string, payload: UpdateQuizPayload) => void;
}

function QuizFormBody({
  mode,
  initialQuiz,
  isPending,
  onCancel,
  onCreate,
  onUpdate,
}: QuizFormBodyProps) {
  const [form, setForm] = useState<QuizFormState>(() =>
    initialQuiz ? quizToFormState(initialQuiz) : createEmptyForm()
  );

  const updateQuestion = (
    index: number,
    updates: Partial<QuizQuestion>
  ) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...updates } : question
      ),
    }));
  };

  const updateOptionText = (
    questionIndex: number,
    optionIndex: number,
    text: string
  ) => {
    const question = form.questions[questionIndex];
    updateQuestion(questionIndex, {
      options: question.options.map((option, currentIndex) =>
        currentIndex === optionIndex ? { ...option, text } : option
      ),
    });
  };

  const addOption = (questionIndex: number) => {
    const question = form.questions[questionIndex];
    if (question.options.length >= OPTION_KEYS.length) return;
    const nextKey = OPTION_KEYS[question.options.length];
    updateQuestion(questionIndex, {
      options: [...question.options, { key: nextKey, text: '' }],
    });
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const question = form.questions[questionIndex];
    if (question.options.length <= 2) return;
    const remaining = question.options.filter((_, idx) => idx !== optionIndex);
    const rekeyed = remaining.map((opt, idx) => ({
      ...opt,
      key: OPTION_KEYS[idx] ?? String(idx + 1),
    }));
    const oldSelectedIdx = question.options.findIndex(
      (opt) => opt.key === question.correctOption
    );
    const nextCorrect =
      oldSelectedIdx === optionIndex
        ? rekeyed[0].key
        : oldSelectedIdx > optionIndex
          ? rekeyed[oldSelectedIdx - 1]?.key ?? rekeyed[0].key
          : rekeyed[oldSelectedIdx]?.key ?? rekeyed[0].key;

    updateQuestion(questionIndex, {
      options: rekeyed,
      correctOption: nextCorrect,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim() || !form.subject.trim() || !form.topic.trim()) {
      toast.error('Title, subject, and topic are required.');
      return;
    }

    if (!Number.isFinite(form.durationMinutes) || form.durationMinutes < 1) {
      toast.error('Duration must be at least 1 minute.');
      return;
    }

    if (
      !Number.isFinite(form.passingPercentage) ||
      form.passingPercentage < 0 ||
      form.passingPercentage > 100
    ) {
      toast.error('Passing percentage must be between 0 and 100.');
      return;
    }

    if (!form.questions.length) {
      toast.error(
        form.status === 'published'
          ? 'At least one question with a correct answer is required to publish.'
          : 'Add at least one question.'
      );
      return;
    }

    const hasInvalidQuestion = form.questions.some((question) => {
      if (!question.prompt.trim()) return true;
      if (question.options.length < 2) return true;
      if (question.options.some((opt) => !opt.text.trim())) return true;
      if (!question.options.some((opt) => opt.key === question.correctOption)) {
        return true;
      }
      if (!Number.isFinite(question.marks) || question.marks < 1) return true;
      return false;
    });

    if (hasInvalidQuestion) {
      toast.error(
        'Complete every question prompt, at least 2 options, a valid correct option, and marks (>= 1).'
      );
      return;
    }

    const normalizedQuestions = normalizeQuestionsForSubmit(form.questions);

    if (mode === 'create') {
      const payload: CreateQuizPayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        subject: form.subject.trim(),
        topic: form.topic.trim(),
        instructions: form.instructions.trim(),
        durationMinutes: Number(form.durationMinutes),
        passingPercentage: Number(form.passingPercentage),
        status: form.status,
        questions: normalizedQuestions,
      };
      onCreate?.(payload);
      return;
    }

    if (!initialQuiz) return;

    const patch: UpdateQuizPayload = {};
    const title = form.title.trim();
    const description = form.description.trim();
    const subject = form.subject.trim();
    const topic = form.topic.trim();
    const instructions = form.instructions.trim();
    const durationMinutes = Number(form.durationMinutes);
    const passingPercentage = Number(form.passingPercentage);

    if (title !== initialQuiz.title) patch.title = title;
    if (description !== initialQuiz.description) patch.description = description;
    if (subject !== initialQuiz.subject) patch.subject = subject;
    if (topic !== initialQuiz.topic) patch.topic = topic;
    if (instructions !== initialQuiz.instructions) {
      patch.instructions = instructions;
    }
    if (durationMinutes !== initialQuiz.durationMinutes) {
      patch.durationMinutes = durationMinutes;
    }
    if (passingPercentage !== initialQuiz.passingPercentage) {
      patch.passingPercentage = passingPercentage;
    }
    if (form.status !== initialQuiz.status) {
      patch.status = form.status;
    }
    if (!areQuestionsEqual(normalizedQuestions, initialQuiz.questions)) {
      patch.questions = normalizedQuestions;
    }

    if (Object.keys(patch).length === 0) {
      toast.info('No changes to save.');
      onCancel();
      return;
    }

    onUpdate?.(initialQuiz.id, patch);
  };

  const calculatedMarks = form.questions.reduce(
    (sum, q) => sum + (Number.isFinite(q.marks) ? q.marks : 0),
    0
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Quiz title" required>
          <input
            required
            maxLength={120}
            value={form.title}
            onChange={(event) =>
              setForm((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="e.g. Algebra Basics"
            className={inputClass}
          />
        </FormField>
        <FormField label="Subject" required>
          <input
            required
            maxLength={100}
            value={form.subject}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                subject: event.target.value,
              }))
            }
            placeholder="e.g. Maths"
            className={inputClass}
          />
        </FormField>
        <FormField label="Topic" required>
          <input
            required
            maxLength={120}
            value={form.topic}
            onChange={(event) =>
              setForm((current) => ({ ...current, topic: event.target.value }))
            }
            placeholder="e.g. Algebra"
            className={inputClass}
          />
        </FormField>
        <FormField label="Status">
          <select
            value={form.status}
            onChange={(event) => {
              const value = event.target.value;
              if (value === 'draft' || value === 'published') {
                setForm((current) => ({
                  ...current,
                  status: value,
                }));
              }
            }}
            className={inputClass}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </FormField>
        <FormField label="Duration (minutes)" required>
          <input
            required
            type="number"
            min={1}
            max={600}
            value={form.durationMinutes}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                durationMinutes: Number(event.target.value),
              }))
            }
            className={inputClass}
          />
        </FormField>
        <FormField label="Passing percentage" required>
          <input
            required
            type="number"
            min={0}
            max={100}
            value={form.passingPercentage}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                passingPercentage: Number(event.target.value),
              }))
            }
            className={inputClass}
          />
        </FormField>
        <FormField label="Description" className="sm:col-span-2">
          <textarea
            rows={2}
            maxLength={500}
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            placeholder="What does this quiz cover?"
            className={inputClass}
          />
        </FormField>
        <FormField label="Instructions" className="sm:col-span-2">
          <textarea
            rows={2}
            maxLength={500}
            value={form.instructions}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                instructions: event.target.value,
              }))
            }
            placeholder="Instructions shown before the quiz begins"
            className={inputClass}
          />
        </FormField>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Questions ({form.questions.length}) · Total marks: {calculatedMarks}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Add at least two options and select the correct answer for each
              question.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm((current) => ({
                ...current,
                questions: [...current.questions, createQuestion()],
              }))
            }
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add question
          </button>
        </div>

        {form.questions.map((question, questionIndex) => (
          <fieldset
            key={questionIndex}
            aria-label={`Question ${questionIndex + 1}`}
            className="space-y-3 rounded-xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">
                Question {questionIndex + 1}
              </p>
              <div className="flex items-center gap-2">
                {question.options.length < OPTION_KEYS.length && (
                  <button
                    type="button"
                    onClick={() => addOption(questionIndex)}
                    className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    + Add option
                  </button>
                )}
                <button
                  type="button"
                  disabled={form.questions.length === 1}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      questions: current.questions.filter(
                        (_, index) => index !== questionIndex
                      ),
                    }))
                  }
                  className="cursor-pointer rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Remove question ${questionIndex + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <FormField label="Question prompt" required>
              <textarea
                required
                rows={2}
                maxLength={1000}
                value={question.prompt}
                onChange={(event) =>
                  updateQuestion(questionIndex, {
                    prompt: event.target.value,
                  })
                }
                placeholder="Write the question..."
                className={inputClass}
              />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <div key={option.key} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Option {option.key}
                      <span className="ml-0.5 text-rose-600">*</span>
                    </span>
                    {question.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(questionIndex, optionIndex)}
                        className="cursor-pointer text-[11px] font-medium text-slate-400 hover:text-rose-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    required
                    maxLength={300}
                    value={option.text}
                    onChange={(event) =>
                      updateOptionText(
                        questionIndex,
                        optionIndex,
                        event.target.value
                      )
                    }
                    placeholder={`Answer ${option.key}`}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Correct option" required>
                <select
                  value={question.correctOption}
                  onChange={(event) =>
                    updateQuestion(questionIndex, {
                      correctOption: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {question.options.map((option) => (
                    <option key={option.key} value={option.key}>
                      Option {option.key}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Marks" required>
                <input
                  required
                  type="number"
                  min={1}
                  max={100}
                  value={question.marks}
                  onChange={(event) =>
                    updateQuestion(questionIndex, {
                      marks: Number(event.target.value),
                    })
                  }
                  className={inputClass}
                />
              </FormField>
            </div>
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          disabled={isPending}
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending
            ? mode === 'edit'
              ? 'Saving...'
              : 'Creating...'
            : mode === 'edit'
              ? 'Save changes'
              : 'Create quiz'}
        </button>
      </div>
    </form>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none';

function FormField({
  label,
  required = false,
  className = '',
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="block text-xs font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-600">*</span>}
      </span>
      {children}
    </label>
  );
}

function IconButton({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`cursor-pointer rounded-md border p-1.5 transition ${
        danger
          ? 'border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
          : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {children}
    </button>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <Icon className="h-4 w-4 text-slate-400" />
      </div>
      <p className="mt-2 text-xl font-semibold text-slate-900 tabular-nums">
        {value}
      </p>
    </div>
  );
}
