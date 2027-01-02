import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, Search } from 'lucide-react';
import { toast } from 'sonner';
import { LogoLoader } from '../components/common/LogoLoader';
import { Modal } from '../components/common/Modal';
import type { ChatHistoryItem } from '../types';
import { useFetchHistoryList } from '../hooks/useFetchList';
import { exportRowsToCsv, formatCsvDateTime } from '../utils/exportCsv';

const PAGE_SIZE = 10;

function formatDateTime(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function HistoryPage() {
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'chat' | 'quiz'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedChat, setSelectedChat] = useState<ChatHistoryItem | null>(
    null
  );

  const { data, isLoading, isError, error } = useFetchHistoryList();

  const filteredHistory = useMemo(() => {
    const list = data?.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const matchesMode =
        modeFilter === 'all' ||
        (item.mode ?? '').toLowerCase() === modeFilter;
      if (!matchesMode) return false;
      if (!q) return true;
      return (
        (item.username ?? '').toLowerCase().includes(q) ||
        (item.query ?? '').toLowerCase().includes(q) ||
        (item.answer ?? '').toLowerCase().includes(q)
      );
    });
  }, [data?.data, search, modeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedHistory = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredHistory.slice(start, start + PAGE_SIZE);
  }, [filteredHistory, safePage]);

  const handleExportCsv = () => {
    const rows = filteredHistory.map((item) => ({
      username: item.username ?? '',
      mode: item.mode ?? '',
      marks: item.marks ?? '',
      query: item.query ?? '',
      answer: item.answer ?? '',
      createdAt: formatCsvDateTime(item.createdAt),
    }));

    const exported = exportRowsToCsv(rows, {
      filename: 'ai-chat-logs',
      headers: [
        { key: 'username', displayLabel: 'Username' },
        { key: 'mode', displayLabel: 'Mode' },
        { key: 'marks', displayLabel: 'Marks' },
        { key: 'query', displayLabel: 'Query' },
        { key: 'answer', displayLabel: 'Answer' },
        { key: 'createdAt', displayLabel: 'Timestamp' },
      ],
    });

    if (exported) {
      toast.success(`Exported ${rows.length} chat logs to CSV.`);
    } else {
      toast.info('No chat logs to export.');
    }
  };

  if (isLoading) {
    return <LogoLoader />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        {error?.message || 'Failed to load AI chat history.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row + Filters */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            AI Chat Logs ({filteredHistory.length})
          </h2>
          <p className="text-xs text-slate-500">
            Filter interactions by mode or search student questions.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-lg border border-[#DCE4EE] bg-white p-0.5">
            {(['all', 'chat', 'quiz'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setModeFilter(mode);
                  setCurrentPage(1);
                }}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                  modeFilter === mode
                    ? 'bg-[#0070BB] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search logs..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={filteredHistory.length === 0}
            onClick={handleExportCsv}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-xl border border-[#DCE4EE] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Marks</th>
                <th className="px-5 py-3">Query</th>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No AI chat logs match your current filter.
                  </td>
                </tr>
              ) : (
                paginatedHistory.map((item) => (
                  <tr
                    key={item._id ?? item.id ?? item.createdAt}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900">
                      @{item.username}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex rounded-md border border-[#DCE4EE] bg-[#EDF2F7] px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
                        {item.mode}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 tabular-nums">
                      {item.marks ?? '—'}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3 text-slate-600">
                      {item.query}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedChat(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCE4EE] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-500" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredHistory.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:flex-row">
            <p className="text-xs text-slate-500">
              Showing{' '}
              <span className="font-medium text-slate-700">
                {(safePage - 1) * PAGE_SIZE + 1}
              </span>
              –
              <span className="font-medium text-slate-700">
                {Math.min(safePage * PAGE_SIZE, filteredHistory.length)}
              </span>{' '}
              of{' '}
              <span className="font-medium text-slate-700">
                {filteredHistory.length}
              </span>{' '}
              logs
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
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
                disabled={safePage === totalPages}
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
        )}
      </div>

      {/* View Full Chat Modal */}
      <Modal
        open={Boolean(selectedChat)}
        onClose={() => setSelectedChat(null)}
        title="Chat Log Detail"
        description={
          selectedChat
            ? `@${selectedChat.username} • ${formatDateTime(selectedChat.createdAt)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedChat && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-md border border-[#DCE4EE] bg-[#EDF2F7] px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                Mode: {selectedChat.mode}
              </span>
              {selectedChat.marks !== null &&
                selectedChat.marks !== undefined && (
                  <span className="inline-flex rounded-md border border-[#DCE4EE] bg-[#EDF2F7] px-2.5 py-0.5 text-xs font-medium text-slate-700 tabular-nums">
                    Marks: {selectedChat.marks}
                  </span>
                )}
            </div>

            <div className="rounded-lg border border-[#DCE4EE] bg-[#EDF2F7] p-4">
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Student Question
              </p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-900">
                {selectedChat.query}
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE4EE] bg-white p-4">
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                AI Response
              </p>
              <div className="max-h-72 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                {selectedChat.answer}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setSelectedChat(null)}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
