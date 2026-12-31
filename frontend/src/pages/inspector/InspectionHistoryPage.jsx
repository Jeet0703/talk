import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ScanLine } from 'lucide-react';
import { inspectionApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { formatDateTime } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { BackendStatusBanner, LoadingState } from '../../components/FeedbackStates';

export default function InspectionHistoryPage() {
  const navigate = useNavigate();
  const [inspections, setInspections] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await inspectionApi.list();
      setInspections(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      setError(extractApiError(err));
      setInspections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = inspections.filter((item) => {
    const status = item.finalStatus || item.preliminaryStatus || item.status || '';
    const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.inspectionCode || '').toLowerCase().includes(q) ||
      (item.productName || '').toLowerCase().includes(q) ||
      (item.brandName || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const columns = [
    {
      key: 'inspectionCode',
      label: 'Inspection ID',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-brand-blue">
          {r.inspectionCode || `INSP-${r.id}`}
        </span>
      ),
    },
    { key: 'productName', label: 'Product Name', cellClassName: 'font-medium text-slate-900' },
    { key: 'brandName', label: 'Brand' },
    { key: 'categoryName', label: 'Category' },
    {
      key: 'status',
      label: 'Compliance Status',
      render: (r) => <StatusBadge status={r.finalStatus || r.preliminaryStatus || r.status} />,
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (r) => formatDateTime(r.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inspection History</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse, filter, and audit all packaged commodity inspection records.
          </p>
        </div>
        <Link to="/inspector/scan" className="gov-btn-primary">
          <ScanLine className="h-4 w-4" />
          New Inspection
        </Link>
      </div>

      <BackendStatusBanner error={error} onRetry={loadHistory} />

      <div className="gov-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Inspection ID, product, or brand..."
            className="gov-input pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="gov-input w-auto"
        >
          <option value="ALL">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PRELIMINARY_COMPLIANT">Preliminary Compliant</option>
          <option value="NON_COMPLIANT">Potential Non-Compliant</option>
          <option value="NEEDS_REVIEW">Needs Review</option>
          <option value="FINALIZED_COMPLIANT">Finalized Compliant</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading inspection history..." />
      ) : (
        <DataTable
          columns={columns}
          rows={filtered}
          onRowClick={(row) => navigate(`/inspector/inspections/${row.id}`)}
          emptyMessage="No inspections found matching your filters."
        />
      )}
    </div>
  );
}
