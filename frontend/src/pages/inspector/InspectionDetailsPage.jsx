import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Upload, FileSearch, ClipboardCheck, ShieldAlert, FileText } from 'lucide-react';
import { inspectionApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { formatDateTime } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import { BackendStatusBanner, EmptyState, LoadingState } from '../../components/FeedbackStates';

export default function InspectionDetailsPage() {
  const { id } = useParams();
  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await inspectionApi.getById(id);
      setInspection(data);
    } catch (err) {
      setError(extractApiError(err));
      setInspection(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold text-brand-blue">
            INSPECTION RECORD #{id}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {inspection?.productName || `Inspection #${id}`}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/inspector/upload?inspectionId=${id}`} className="gov-btn-secondary">
            <Upload className="h-4 w-4" />
            Images
          </Link>
          <Link to={`/inspector/inspections/${id}/ocr`} className="gov-btn-secondary">
            <FileSearch className="h-4 w-4" />
            OCR Results
          </Link>
          <Link to={`/inspector/inspections/${id}/verify`} className="gov-btn-secondary">
            <ClipboardCheck className="h-4 w-4" />
            Verify
          </Link>
          <Link to={`/inspector/inspections/${id}/compliance`} className="gov-btn-primary">
            <ShieldAlert className="h-4 w-4" />
            Compliance
          </Link>
          <Link to={`/inspector/inspections/${id}/report`} className="gov-btn-teal">
            <FileText className="h-4 w-4" />
            PDF Report
          </Link>
        </div>
      </div>

      <BackendStatusBanner error={error} onRetry={loadDetails} />

      {loading ? (
        <LoadingState message="Loading inspection dossier..." />
      ) : !inspection ? (
        <EmptyState
          icon={FileSearch}
          title="Inspection Details Unavailable"
          description="Could not load this inspection record from the backend API."
          actionLabel="Back to History"
          actionTo="/inspector/history"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="gov-card space-y-4 p-6 lg:col-span-2">
            <h2 className="text-base font-semibold text-slate-900">Inspection Overview</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Inspection Code</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                  {inspection.inspectionCode || `INSP-${inspection.id}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Current Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={inspection.finalStatus || inspection.preliminaryStatus || inspection.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Brand</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">{inspection.brandName || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Category</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">{inspection.categoryName || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Created At</dt>
                <dd className="mt-1 text-sm text-slate-700">{formatDateTime(inspection.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Location / Notes</dt>
                <dd className="mt-1 text-sm text-slate-700">{inspection.locationNotes || '—'}</dd>
              </div>
            </dl>
          </div>

          <div className="gov-card space-y-3 p-6">
            <h2 className="text-base font-semibold text-slate-900">Uploaded Evidence Images</h2>
            {Array.isArray(inspection.images) && inspection.images.length > 0 ? (
              <ul className="space-y-2 text-xs text-slate-600">
                {inspection.images.map((img) => (
                  <li key={img.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span className="font-semibold text-slate-800">{img.angleType}</span>
                    <span className="font-mono">{img.originalFilename}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No images uploaded for this inspection yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
