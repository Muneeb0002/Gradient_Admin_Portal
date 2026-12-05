import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Trash2, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { Modal } from '../components/common/Modal';
import { mockAdmins } from '../data/mockData';
import type { AdminUser } from '../types';

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function AdminsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>(mockAdmins);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
  };

  const handleCreateAdmin = (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    const exists = admins.some(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      toast.error('An admin with this email already exists');
      return;
    }

    const newAdmin: AdminUser = {
      id: `adm-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      createdAt: new Date().toISOString(),
    };

    setAdmins((prev) => [newAdmin, ...prev]);
    toast.success(`Admin ${newAdmin.firstName} created`);
    resetForm();
    setCreateOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setAdmins((prev) => prev.filter((a) => a.email !== deleteTarget.email));
    toast.success(`Admin ${deleteTarget.email} deleted`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <UserCog className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Admins ({admins.length})
            </h2>
            <p className="text-xs text-slate-500">
              Create new admins or remove existing admin accounts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:from-teal-700 hover:to-cyan-700"
        >
          <Plus className="h-4 w-4" />
          <span>Create Admin</span>
        </button>
      </div>

      {/* Admins Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Created Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No admins found. Click &quot;Create Admin&quot; to add one.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => {
                  const fullName =
                    [admin.firstName, admin.lastName].filter(Boolean).join(' ') ||
                    admin.name ||
                    '—';
                  return (
                    <tr
                      key={admin.id ?? admin.email}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {fullName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {admin.email}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatDate(admin.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(admin)}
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

      {/* Create Admin Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          resetForm();
          setCreateOpen(false);
        }}
        title="Create New Admin"
        description="Add a new administrator account to the portal."
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ayesha"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="lastName"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Khan"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="adminEmail"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="adminEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gradiant.app"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="adminPassword"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="adminPassword"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setCreateOpen(false);
              }}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:from-teal-700 hover:to-cyan-700"
            >
              Create Admin
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Admin"
        targetLabel={deleteTarget?.email ?? ''}
      />
    </div>
  );
}
