import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cpu, ArrowRight, FileSearch } from 'lucide-react';
import { inspectionApi, ocrApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { formatConfidence } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { BackendStatusBanner, EmptyState, LoadingState } from '../../components/FeedbackStates';

export default function OcrResultsPage() {
  const { id } = useParams();
  const [inspectionId, setInspectionId] = useState(id || '');
  const [declarations, setDeclarations] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [runningOcr, setRunningOcr] = useState(false);
  const [error, setError] = useState('');

  const loadDeclarations = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const data = await inspectionApi.getDeclarations(targetId);
      setDeclarations(Array.isArray(data) ? data : data?.declarations || []);
    } catch (err) {
      setError(extractApiError(err));
      setDeclarations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      setInspectionId(id);
      loadDeclarations(id);
    }
  }, [id, loadDeclarations]);

  const handleRunOcr = async () => {
    if (!inspectionId.trim()) {
      setError('Enter an Inspection ID to run or view OCR extraction.');
      return;
    }
    setRunningOcr(true);
    setError('');
    try {
      await ocrApi.extract({ inspectionId: Number(inspectionId) || inspectionId });
      await loadDeclarations(inspectionId.trim());
    } catch (err) {
      setError(extractApiError(err, 'OCR extraction request failed.'));
    } finally {
      setRunningOcr(false);
    }
  };

  const columns = [
    { key: 'fieldName', label: 'Declaration Field', cellClassName: 'font-semibold text-slate-900' },
    {
      key: 'extractedValue',
      label: 'Extracted Value',
      render: (r) => r.verifiedValue || r.extractedValue || <span className="text-slate-400">Not detected</span>,
    },
    {
      key: 'confidence',
      label: 'OCR Confidence',
      cellClassName: 'font-mono text-xs',
      render: (r) => formatConfidence(r.confidence),
    },
    { key: 'sourceAngle', label: 'Source Image' },
    {
      key: 'extractionStatus',
      label: 'Status',
      render: (r) => <StatusBadge status={r.extractionStatus || 'UNCERTAIN'} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">OCR Extraction Results</h1>
          <p className="mt-1 text-sm text-slate-500">
            Structured fields extracted by OpenCV + Tesseract OCR with per-field confidence and source panel attribution.
          </p>
        </div>
        {inspectionId && (
          <Link to={`/inspector/inspections/${inspectionId}/verify`} className="gov-btn-primary">
            Verify &amp; Edit Declarations
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <BackendStatusBanner error={error} onRetry={() => loadDeclarations(inspectionId)} />

      <div className="gov-card flex flex-wrap items-end gap-3 p-4">
        <div className="w-48">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Inspection ID
          </label>
          <input
            type="text"
            value={inspectionId}
            onChange={(e) => setInspectionId(e.target.value)}
            placeholder="e.g. 1"
            className="gov-input font-mono"
          />
        </div>
        <button
          type="button"
          onClick={() => loadDeclarations(inspectionId)}
          className="gov-btn-secondary"
        >
          Load Results
        </button>
        <button type="button" disabled={runningOcr} onClick={handleRunOcr} className="gov-btn-teal">
          <Cpu className="h-4 w-4" />
          {runningOcr ? 'Extracting...' : 'Re-Run OCR Extraction'}
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading OCR extraction records..." />
      ) : !inspectionId ? (
        <EmptyState
          icon={FileSearch}
          title="Select an Inspection ID"
          description="Enter an Inspection ID above or upload product packaging images first."
          actionLabel="Go to Image Upload"
          actionTo="/inspector/upload"
        />
      ) : (
        <DataTable
          columns={columns}
          rows={declarations}
          emptyMessage="No OCR fields extracted yet for this inspection."
        />
      )}
    </div>
  );
}
