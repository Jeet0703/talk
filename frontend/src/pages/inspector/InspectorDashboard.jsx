import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ScanLine,
  ClipboardList,
  CheckCircle2,
  AlertOctagon,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { dashboardApi, inspectionApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { formatDateTime } from '../../utils/constants';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { BackendStatusBanner, LoadingState } from '../../components/FeedbackStates';

export default function InspectorDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, inspRes] = await Promise.allSettled([
        dashboardApi.getStatistics(),
        inspectionApi.list({ limit: 8 }),
      ]);
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
      } else {
        setError(extractApiError(statsRes.reason));
      }
      if (inspRes.status === 'fulfilled') {
        const list = Array.isArray(inspRes.value) ? inspRes.value : inspRes.value?.content || [];
        setInspections(list);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const columns = [
    {
      key: 'inspectionCode',
      label: 'Inspection ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-brand-blue">
          {row.inspectionCode || `INSP-${row.id}`}
        </span>
      ),
    },
    { key: 'productName', label: 'Product' },
    { key: 'brandName', label: 'Brand' },
    { key: 'categoryName', label: 'Category' },
    {
      key: 'preliminaryStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.finalStatus || row.preliminaryStatus || row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDateTime(row.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inspector Workbench</h1>
          <p className="mt-1 text-sm text-slate-500">
            Scan packaged commodities, verify OCR declarations, and finalize Legal Metrology findings.
          </p>
        </div>
        <Link to="/inspector/scan" className="gov-btn-primary">
          <ScanLine className="h-4 w-4" />
          New Product Inspection
        </Link>
      </div>

      <BackendStatusBanner error={error} onRetry={loadDashboard} />

      {loading ? (
        <LoadingState message="Loading inspector metrics and recent cases..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Inspections"
              value={stats?.totalInspections ?? 0}
              icon={ClipboardList}
              tone="blue"
            />
            <StatCard
              title="Preliminary Compliant"
              value={stats?.preliminaryCompliantProducts ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              title="Potential Non-Compliant"
              value={stats?.potentialNonCompliantProducts ?? 0}
              icon={AlertOctagon}
              tone="red"
            />
            <StatCard
              title="Pending Reviews"
              value={stats?.pendingReviews ?? 0}
              icon={Clock}
              tone="orange"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent Inspections</h2>
              <Link
                to="/inspector/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
              >
                View Full History
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <DataTable
              columns={columns}
              rows={inspections}
              onRowClick={(row) => navigate(`/inspector/inspections/${row.id}`)}
              emptyMessage="No inspections recorded yet. Click 'New Product Inspection' to begin."
            />
          </div>
        </>
      )}
    </div>
  );
}
