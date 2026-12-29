import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#DCE4EE] bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0070BB]/10 text-[#0070BB]">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
          {value}
        </p>
        {subtitle && (
          <span className="text-xs text-[#64748B]">{subtitle}</span>
        )}
      </div>
    </div>
  );
}
