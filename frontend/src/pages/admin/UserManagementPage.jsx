import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { userApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { BackendStatusBanner, LoadingState } from '../../components/FeedbackStates';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userApi.listUsers();
      setUsers(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      setError(extractApiError(err));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleStatus = async (userRow) => {
    setError('');
    try {
      await userApi.updateUserStatus(userRow.id, { active: !userRow.active });
      await loadUsers();
    } catch (err) {
      setError(extractApiError(err, 'Unable to update user status.'));
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.badgeNumber || '').toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const columns = [
    { key: 'fullName', label: 'Full Name', cellClassName: 'font-semibold text-slate-900' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (u) => (
        <span className="rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-brand-blue">
          {u.role}
        </span>
      ),
    },
    { key: 'department', label: 'Department' },
    { key: 'badgeNumber', label: 'Badge ID', cellClassName: 'font-mono text-xs' },
    {
      key: 'active',
      label: 'Status',
      render: (u) => <StatusBadge status={u.active === false ? 'INACTIVE' : 'ACTIVE'} />,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (u) => (
        <button
          type="button"
          onClick={() => toggleStatus(u)}
          className="gov-btn-secondary px-3 py-1 text-xs"
        >
          {u.active === false ? 'Activate' : 'Deactivate'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review registered administrators, Legal Metrology inspectors, and consumer accounts.
        </p>
      </div>

      <BackendStatusBanner error={error} onRetry={loadUsers} />

      <div className="gov-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or badge ID..."
            className="gov-input pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="gov-input w-auto"
        >
          <option value="ALL">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="INSPECTOR">Inspector</option>
          <option value="CONSUMER">Consumer</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading users from METRALENS directory..." />
      ) : (
        <DataTable columns={columns} rows={filtered} emptyMessage="No matching users found." />
      )}
    </div>
  );
}
