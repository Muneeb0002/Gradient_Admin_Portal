import { useMemo, useState } from 'react';
import { Search, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { mockUsers } from '../data/mockData';
import type { StudentUser } from '../types';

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

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const fullName = `${u.firstName ?? ''} ${u.lastName ?? ''}`.toLowerCase();
      return (
        fullName.includes(q) ||
        (u.username ?? '').toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setUsers((prev) => prev.filter((u) => u.email !== deleteTarget.email));
    toast.success(`User ${deleteTarget.email} removed`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar with Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Students / Users ({filteredUsers.length})
            </h2>
            <p className="text-xs text-slate-500">
              Search students by name, username, or email
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Joining Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No students match &quot;{search}&quot;.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const fullName =
                    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
                    user.name ||
                    '—';
                  return (
                    <tr
                      key={user.id ?? user.email}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {fullName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {user.username ? `@${user.username}` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {user.email}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(user)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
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
        title="Remove Student"
        targetLabel={deleteTarget?.email ?? ''}
      />
    </div>
  );
}
