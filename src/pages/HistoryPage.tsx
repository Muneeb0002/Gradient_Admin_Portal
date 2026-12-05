import { useMemo, useState } from 'react';
import { Eye, MessageSquareText, Search } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { mockHistory } from '../data/mockData';
import type { ChatHistoryItem } from '../types';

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
  const [selectedChat, setSelectedChat] = useState<ChatHistoryItem | null>(
    null
  );

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mockHistory.filter((item) => {
      const matchesMode =
        modeFilter === 'all' || item.mode.toLowerCase() === modeFilter;
      if (!matchesMode) return false;
      if (!q) return true;
      return (
        item.username.toLowerCase().includes(q) ||
        item.query.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [search, modeFilter]);

  return (
    <div className="space-y-5">
      {/* Top Bar + Search + Mode Filter */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              AI Chat History ({filteredHistory.length})
            </h2>
            <p className="text-xs text-slate-500">
              Filter by mode or search student questions and AI responses
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {(['all', 'chat', 'quiz'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setModeFilter(mode)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                  modeFilter === mode
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search username or query..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Mode</th>
                <th className="px-5 py-3.5">Marks</th>
                <th className="px-5 py-3.5">Query Preview</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Details</th>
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
                filteredHistory.map((item) => (
                  <tr
                    key={item.id ?? item.createdAt}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      @{item.username}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          item.mode === 'quiz'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {item.mode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {item.marks ?? '—'}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 text-slate-600">
                      {item.query}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedChat(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5 text-teal-600" />
                        <span>View Full Chat</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Full Chat Modal */}
      <Modal
        open={Boolean(selectedChat)}
        onClose={() => setSelectedChat(null)}
        title="Full AI Chat Log"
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
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  selectedChat.mode === 'quiz'
                    ? 'bg-purple-50 text-purple-700'
                    : 'bg-sky-50 text-sky-700'
                }`}
              >
                Mode: {selectedChat.mode}
              </span>
              {selectedChat.marks !== null &&
                selectedChat.marks !== undefined && (
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    Marks: {selectedChat.marks}
                  </span>
                )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Student Question
              </p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-900">
                {selectedChat.query}
              </p>
            </div>

            <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-teal-700 uppercase">
                AI Answer
              </p>
              <div className="max-h-72 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                {selectedChat.answer}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setSelectedChat(null)}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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
