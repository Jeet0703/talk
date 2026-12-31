import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

const STATUS_COLORS = {
  PASS: '#16A34A',
  COMPLIANT: '#16A34A',
  FAIL: '#DC2626',
  NON_COMPLIANT: '#DC2626',
  NEEDS_REVIEW: '#D97706',
  PENDING_REVIEW: '#D97706',
  NOT_APPLICABLE: '#64748B',
};

function ChartEmpty({ label }) {
  return (
    <div className="flex h-60 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center">
      <BarChart3 className="h-6 w-6 text-slate-400" />
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

export function InspectionsTrendChart({ data = [] }) {
  return (
    <div className="gov-card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Inspections Over Time</h3>
      <p className="mb-4 text-xs text-slate-500">Database-recorded inspection volume</p>
      {data.length === 0 ? (
        <ChartEmpty label="No inspection timeline records in database yet." />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="Inspections"
                stroke="#0F4C81"
                fill="#0284C7"
                fillOpacity={0.18}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function ComplianceDistributionChart({ data = [] }) {
  return (
    <div className="gov-card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Compliance Distribution</h3>
      <p className="mb-4 text-xs text-slate-500">Preliminary &amp; reviewed inspection outcomes</p>
      {data.length === 0 ? (
        <ChartEmpty label="No compliance results recorded yet." />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
              >
                {data.map((entry, idx) => (
                  <Cell
                    key={entry.status || idx}
                    fill={STATUS_COLORS[entry.status] || '#0D9488'}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function MissingDeclarationsChart({ data = [] }) {
  return (
    <div className="gov-card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Common Missing Declarations</h3>
      <p className="mb-4 text-xs text-slate-500">Most frequent missing or uncertain label fields</p>
      {data.length === 0 ? (
        <ChartEmpty label="No missing declaration statistics available yet." />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis
                type="category"
                dataKey="field"
                width={130}
                tick={{ fontSize: 11, fill: '#334155' }}
              />
              <Tooltip />
              <Bar dataKey="count" name="Occurrences" fill="#D97706" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function CategoryStatsChart({ data = [] }) {
  return (
    <div className="gov-card p-5">
      <h3 className="text-sm font-semibold text-slate-900">Category-Wise Inspection Statistics</h3>
      <p className="mb-4 text-xs text-slate-500">Inspected commodities grouped by category</p>
      {data.length === 0 ? (
        <ChartEmpty label="No category inspection metrics available yet." />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="compliant" name="Compliant" stackId="a" fill="#16A34A" />
              <Bar dataKey="nonCompliant" name="Non-Compliant" stackId="a" fill="#DC2626" />
              <Bar dataKey="pendingReview" name="Needs Review" stackId="a" fill="#D97706" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
