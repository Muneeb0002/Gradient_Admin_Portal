import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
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
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Administrators ({admins.length})
          </h2>
          <p className="text-xs text-slate-500">
            Create new administrator accounts or revoke access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create Admin</span>
        </button>
      </div>

      {/* Admins Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No administrators found.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => {
                  const fullName =
                    [admin.firstName, admin.lastName]
                      .filter(Boolean)
                      .join(' ') ||
                    admin.name ||
                    '—';
                  return (
                    <tr
                      key={admin.id ?? admin.email}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {fullName}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {admin.email}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500 tabular-nums">
                        {formatDate(admin.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(admin)}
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

      {/* Create Admin Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          resetForm();
          setCreateOpen(false);
        }}
        title="Create administrator"
        description="Add a new administrator account to the console."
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
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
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
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="adminEmail"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="adminEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gradiant.app"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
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
                className="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setCreateOpen(false);
              }}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e]"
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
        title="Delete administrator"
        targetLabel={deleteTarget?.email ?? ''}
      />
    </div>
  );
}
