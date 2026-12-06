import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { LogoLoader } from '../components/common/LogoLoader';
import { mockUsers } from '../data/mockData';
import type { StudentUser } from '../types';
import { useFetchUsersList } from '../hooks/useFetchList';

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function UsersPage() {
  const [users, setUsers] = useState<StudentUser[]>(mockUsers);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<StudentUser | null>(null);
  
  const { data, isLoading, isError, error } = useFetchUsersList();

  const filteredUsers = useMemo(() => {
    const list = data?.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((u) => {
      const fullName = `${u.firstName ?? ''} ${u.lastName ?? ''}`.toLowerCase();
      return (
        fullName.includes(q) ||
        (u.firstName ?? '').toLowerCase().includes(q) ||
        (u.lastName ?? '').toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [data?.data, search]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setUsers((prev) => prev.filter((u) => u.email !== deleteTarget.email));
    toast.success(`User ${deleteTarget.email} removed`);
    setDeleteTarget(null);
  };

  if (isLoading) {
    return <LogoLoader />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        {error?.message || 'Failed to load students.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row with Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Students ({data?.total})
          </h2>
          <p className="text-xs text-slate-500">
            Search registered students by name, username, or email.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Username</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    {search.trim()
                      ? `No students match "${search}".`
                      : 'No students found.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const fullName =
                    [user.firstName, user.lastName]
                      .filter(Boolean)
                      .join(' ') ||
                    user.firstName ||
                    '—';
                  return (
                    <tr
                      key={user.id ?? user.email}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {fullName}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {user.firstName ? `@${user.lastName}` : '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {user.email}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500 tabular-nums">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(user)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remove student"
        targetLabel={deleteTarget?.email ?? ''}
      />
    </div>
  );
}
