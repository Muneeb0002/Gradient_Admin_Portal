import { useState, type FormEvent } from 'react';
import {
  Bell,
  CheckCircle2,
  Megaphone,
  Send,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { BroadcastResponse } from '../types';

export function BroadcastPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [dataJson, setDataJson] = useState('{\n  "screen": "home"\n}');
  const [report, setReport] = useState<BroadcastResponse | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !body.trim()) {
      toast.error('Title and Body are required');
      return;
    }

    if (dataJson.trim()) {
      try {
        const parsed = JSON.parse(dataJson);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          toast.error('Optional Data must be a valid JSON object');
          return;
        }
      } catch {
        toast.error('Invalid JSON format in Optional Data');
        return;
      }
    }

    // Simulated delivery report (no API call in UI phase)
    const simulatedReport: BroadcastResponse = {
      savedCount: 142,
      successCount: 138,
      failureCount: 4,
      message: 'Simulated broadcast completed (UI Preview Mode)',
    };

    setReport(simulatedReport);
    toast.success('Broadcast preview sent');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
          <Megaphone className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Broadcast Push Notification
          </h2>
          <p className="text-xs text-slate-500">
            Compose a notification and preview how it appears on student devices
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Compose Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3"
        >
          <div>
            <label
              htmlFor="notifTitle"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Notification Title
            </label>
            <input
              id="notifTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., New Physics Quiz Available!"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="notifBody"
                className="block text-sm font-medium text-slate-700"
              >
                Message Body
              </label>
              <span className="text-xs text-slate-400">
                {body.length} chars
              </span>
            </div>
            <textarea
              id="notifBody"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the notification message for all students..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="notifData"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Optional Data Payload (JSON)
            </label>
            <textarea
              id="notifData"
              rows={3}
              value={dataJson}
              onChange={(e) => setDataJson(e.target.value)}
              placeholder='{"screen": "quiz"}'
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:from-teal-700 hover:to-cyan-700"
            >
              <Send className="h-4 w-4" />
              <span>Send Broadcast</span>
            </button>
          </div>
        </form>

        {/* Right Column: Mobile Preview + Delivery Report */}
        <div className="space-y-6 lg:col-span-2">
          {/* Mobile Preview Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Smartphone className="h-4 w-4 text-teal-600" />
              <span>Mobile Preview</span>
            </div>

            <div className="rounded-2xl bg-[#162032] p-4">
              <div className="mb-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>9:41</span>
                <span>5G • 100%</span>
              </div>

              <div className="rounded-xl bg-white/95 p-3.5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 text-white">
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
                        'Your notification message will appear here in real time.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Report Card */}
          {report && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">
                Delivery Report
              </h3>
              {report.message && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {report.message}
                </p>
              )}

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <p className="text-xs font-medium text-slate-500">Saved</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {report.savedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-center">
                  <div className="flex items-center justify-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Success</span>
                  </div>
                  <p className="mt-1 text-xl font-bold text-emerald-700">
                    {report.successCount}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3 text-center">
                  <div className="flex items-center justify-center gap-1 text-xs font-medium text-rose-700">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Failed</span>
                  </div>
                  <p className="mt-1 text-xl font-bold text-rose-700">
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
