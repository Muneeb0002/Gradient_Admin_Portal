import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Bell, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useBroadcastNotification } from '../hooks/useAdminMutations';
import type { BroadcastResponse } from '../types';

export function BroadcastPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [dataJson, setDataJson] = useState('{\n  "screen": "home"\n}');
  const [report, setReport] = useState<BroadcastResponse | null>(null);

  const broadcastMutation = useBroadcastNotification();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !body.trim()) {
      toast.error('Title and Body are required');
      return;
    }

    let parsedData: Record<string, string> | undefined;
    if (dataJson.trim()) {
      try {
        const parsed = JSON.parse(dataJson);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          toast.error('Optional Data must be a valid JSON object');
          return;
        }
        parsedData = parsed as Record<string, string>;
      } catch {
        toast.error('Invalid JSON format in Optional Data');
        return;
      }
    }

    broadcastMutation.mutate(
      {
        title: title.trim(),
        body: body.trim(),
        ...(parsedData ? { data: parsedData } : {}),
      },
      {
        onSuccess: (res) => {
          setReport(res);
          toast.success(res.message || 'Broadcast notification sent');
        },
        onError: (err) => {
          const message = isAxiosError<{ message?: string }>(err)
            ? err.response?.data?.message || err.message
            : err instanceof Error
              ? err.message
              : 'Failed to send broadcast';
          toast.error(message);
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row */}
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Push Broadcasts
        </h2>
        <p className="text-xs text-slate-500">
          Compose a push notification and preview its appearance on student
          devices.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Compose Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-3"
        >
          <div>
            <label
              htmlFor="notifTitle"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="notifTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="New Physics Quiz Available"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="notifBody"
                className="block text-xs font-medium text-slate-700"
              >
                Message Body
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {body.length} chars
              </span>
            </div>
            <textarea
              id="notifBody"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the notification message for all students..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="notifData"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Data Payload (Optional JSON)
            </label>
            <textarea
              id="notifData"
              rows={3}
              value={dataJson}
              onChange={(e) => setDataJson(e.target.value)}
              placeholder='{"screen": "quiz"}'
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:bg-white focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={broadcastMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {broadcastMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>
                {broadcastMutation.isPending ? 'Sending...' : 'Send Broadcast'}
              </span>
            </button>
          </div>
        </form>

        {/* Right Column: Mobile Preview + Delivery Report */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Device Preview
            </h3>

            <div className="rounded-xl bg-[#162032] p-4">
              <div className="mb-3 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                <span>9:41</span>
                <span>5G</span>
              </div>

              <div className="rounded-lg bg-white p-3.5 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#162032] text-[#2dd4bf]">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase">
                        Gradiant
                      </span>
                      <span className="text-[10px] text-slate-400">now</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                      {title.trim() || 'Notification Title'}
                    </p>
                    <p className="mt-0.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {body.trim() ||
                        'Your notification message will appear here.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {report && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Delivery Report
              </h3>
              {report.message && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {report.message}
                </p>
              )}

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                  <p className="text-[11px] font-medium text-slate-500 uppercase">
                    Saved
                  </p>
                  <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    {report.savedCount}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                  <p className="text-[11px] font-medium text-slate-500 uppercase">
                    Success
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[#0d9488] tabular-nums">
                    {report.successCount}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                  <p className="text-[11px] font-medium text-slate-500 uppercase">
                    Failed
                  </p>
                  <p className="mt-1 text-lg font-semibold text-rose-600 tabular-nums">
                    {report.failureCount}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
