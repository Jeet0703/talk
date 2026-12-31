import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  CheckCircle2,
  AlertOctagon,
  Clock,
  PackageSearch,
  BookOpenCheck,
  Users,
} from 'lucide-react';
import { dashboardApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import StatCard from '../../components/StatCard';
import { BackendStatusBanner, LoadingState } from '../../components/FeedbackStates';
import {
  InspectionsTrendChart,
  ComplianceDistributionChart,
  MissingDeclarationsChart,
  CategoryStatsChart,
} from '../../components/AnalyticsCharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getStatistics();
      setStats(data);
    } catch (err) {
      setError(extractApiError(err));
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Compliance Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            System-wide Legal Metrology inspection metrics, rule governance, and analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/rules" className="gov-btn-secondary">
            <BookOpenCheck className="h-4 w-4" />
            Manage Rules
          </Link>
          <Link to="/admin/users" className="gov-btn-primary">
            <Users className="h-4 w-4" />
            Manage Users
          </Link>
        </div>
      </div>

      <BackendStatusBanner error={error} onRetry={loadStats} />

      {loading ? (
        <LoadingState message="Fetching real-time dashboard statistics..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Inspections"
              value={stats?.totalInspections ?? 0}
              subtitle="All recorded inspections"
              icon={ClipboardList}
              tone="blue"
            />
            <StatCard
              title="Preliminary Compliant"
              value={stats?.preliminaryCompliantProducts ?? 0}
              subtitle="Passed rule checks"
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              title="Potential Non-Compliant"
              value={stats?.potentialNonCompliantProducts ?? 0}
              subtitle="Failed mandatory rules"
              icon={AlertOctagon}
              tone="red"
            />
            <StatCard
              title="Pending Reviews"
              value={stats?.pendingReviews ?? 0}
              subtitle="Awaiting inspector sign-off"
              icon={Clock}
              tone="orange"
            />
            <StatCard
              title="Products Scanned"
              value={stats?.totalProductsScanned ?? 0}
              subtitle="Unique commodities"
              icon={PackageSearch}
              tone="teal"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <InspectionsTrendChart data={stats?.inspectionsOverTime || []} />
            <ComplianceDistributionChart data={stats?.complianceDistribution || []} />
            <MissingDeclarationsChart data={stats?.commonMissingDeclarations || []} />
            <CategoryStatsChart data={stats?.categoryStatistics || []} />
          </div>
        </>
      )}
    </div>
  );
}
