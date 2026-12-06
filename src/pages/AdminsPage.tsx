import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Eye, EyeOff, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ADMIN_EMAIL_KEY } from '../api/client';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { LogoLoader } from '../components/common/LogoLoader';
import { Modal } from '../components/common/Modal';
import type { AdminUser } from '../types';
import { useCreateAdmin, useDeleteAdmin } from '../hooks/useAdminMutations';
import { useFetchAdminList } from '../hooks/useFetchList';

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}




export function AdminsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [createdBy, setCreatedBy] = useState(
    () => localStorage.getItem(ADMIN_EMAIL_KEY) ?? ''
  );
  const [createdByPass, setCreatedByPass] = useState('');
  const [showCreatedByPass, setShowCreatedByPass] = useState(false);

  const [deleteCreatedBy, setDeleteCreatedBy] = useState(
    () => localStorage.getItem(ADMIN_EMAIL_KEY) ?? ''
  );
  const [deleteCreatedByPass, setDeleteCreatedByPass] = useState('');
  const [showDeleteCreatedByPass, setShowDeleteCreatedByPass] = useState(false);

  const { data, isLoading, isError, error } = useFetchAdminList();
  const createAdminMutation = useCreateAdmin();
  const deleteAdminMutation = useDeleteAdmin();

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setCreatedBy(localStorage.getItem(ADMIN_EMAIL_KEY) ?? '');
    setCreatedByPass('');
    setShowCreatedByPass(false);
  };

  const getErrorMessage = (err: unknown, fallback: string) => {
    if (isAxiosError<{ message?: string; error?: string }>(err)) {
      return (
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        fallback
      );
    }
    return err instanceof Error ? err.message : fallback;
  };

  const handleCreateAdmin = (e: FormEvent) => {
    e.preventDefault();
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !createdBy.trim() ||
      !createdByPass
    ) {
      toast.error('Please fill in all fields');
      return;
    }

    const exists = (data?.data ?? []).some(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      toast.error('An admin with this email already exists');
      return;
    }

    createAdminMutation.mutate(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        createdBy: createdBy.trim(),
        createdByPass,
      },
      {
        onSuccess: () => {
          toast.success(`Admin ${firstName.trim()} created`);
          resetForm();
          setCreateOpen(false);
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, 'Failed to create administrator'));
        },
      }
    );
  };

  const closeDeleteModal = () => {
    setDeleteTarget(null);
    setDeleteCreatedBy(localStorage.getItem(ADMIN_EMAIL_KEY) ?? '');
    setDeleteCreatedByPass('');
    setShowDeleteCreatedByPass(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (!deleteCreatedBy.trim() || !deleteCreatedByPass) {
      toast.error('Super Admin email and password are required');
      return;
    }

    deleteAdminMutation.mutate(
      {
        createdBy: deleteCreatedBy.trim(),
        createdByPass: deleteCreatedByPass,
        email: deleteTarget.email,
      },
      {
        onSuccess: () => {
          toast.success(`Admin ${deleteTarget.email} deleted`);
          closeDeleteModal();
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, 'Failed to delete administrator'));
        },
      }
    );
  };

  if (isLoading) {
    return <LogoLoader />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        {error?.message || 'Failed to load administrators.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Administrators ({data?.total})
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
                <th className="px-5 py-3">data</th>
                <th className="px-5 py-3">email</th>
                <th className="px-5 py-3">createdAt</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!data?.data?.length ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No administrators found.
                  </td>
                </tr>
              ) : (
                data?.data.map((admin) => {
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

            <div className="grid gap-4 border-t border-slate-100 pt-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="createdBy"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Super Admin Email
                </label>
                <input
                  id="createdBy"
                  type="email"
                  value={createdBy}
                  onChange={(e) => setCreatedBy(e.target.value)}
                  placeholder="superadmin@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="createdByPass"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Super Admin Password
                </label>
                <div className="relative">
                  <input
                    id="createdByPass"
                    type={showCreatedByPass ? 'text' : 'password'}
                    value={createdByPass}
                    onChange={(e) => setCreatedByPass(e.target.value)}
                    placeholder="Your password"
                    className="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatedByPass((prev) => !prev)}
                    aria-label={
                      showCreatedByPass ? 'Hide password' : 'Show password'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                  >
                    {showCreatedByPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={createAdminMutation.isPending}
              onClick={() => {
                resetForm();
                setCreateOpen(false);
              }}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createAdminMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createAdminMutation.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                {createAdminMutation.isPending ? 'Creating...' : 'Create Admin'}
              </span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete administrator"
        targetLabel={deleteTarget?.email ?? ''}
        isLoading={deleteAdminMutation.isPending}
      >
        <div className="space-y-3">
          <div>
            <label
              htmlFor="deleteCreatedBy"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Super Admin Email
            </label>
            <input
              id="deleteCreatedBy"
              type="email"
              value={deleteCreatedBy}
              onChange={(e) => setDeleteCreatedBy(e.target.value)}
              placeholder="superadmin@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="deleteCreatedByPass"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Super Admin Password
            </label>
            <div className="relative">
              <input
                id="deleteCreatedByPass"
                type={showDeleteCreatedByPass ? 'text' : 'password'}
                value={deleteCreatedByPass}
                onChange={(e) => setDeleteCreatedByPass(e.target.value)}
                placeholder="Your password"
                className="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowDeleteCreatedByPass((prev) => !prev)}
                aria-label={
                  showDeleteCreatedByPass ? 'Hide password' : 'Show password'
                }
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                {showDeleteCreatedByPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </ConfirmDeleteModal>
    </div>
  );
}
