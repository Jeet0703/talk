import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  FileText,
  Edit3,
  MessageSquarePlus,
  ShieldCheck,
} from 'lucide-react';
import { complianceApi, inspectionApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/StatCard';
import { BackendStatusBanner, EmptyState, LoadingState } from '../../components/FeedbackStates';

export default function ComplianceResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [inspectionId, setInspectionId] = useState(id || '');
  const [resultsData, setResultsData] = useState(null);
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadResults = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const data = await complianceApi.getResults(targetId);
      setResultsData(data);
    } catch (err) {
      setError(extractApiError(err));
      setResultsData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      setInspectionId(id);
      loadResults(id);
    }
  }, [id, loadResults]);

  const handleRevalidate = async () => {
    if (!inspectionId.trim()) return;
    setProcessing(true);
    setError('');
    setFeedback('');
    try {
      const updated = await complianceApi.validate(inspectionId.trim());
      setResultsData(updated);
      setFeedback('Compliance rules re-evaluated against verified declarations.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to run compliance validation.'));
    } finally {
      setProcessing(false);
    }
  };

  const handleAddRemarkAndFinalize = async (finalize) => {
    if (!inspectionId.trim()) return;
    setProcessing(true);
    setError('');
    setFeedback('');
    try {
      if (remark.trim()) {
        await inspectionApi.addRemark(inspectionId.trim(), { remark: remark.trim() });
      }
      if (finalize) {
        await inspectionApi.update(inspectionId.trim(), {
          finalStatus: resultsData?.preliminaryStatus || 'REVIEWED',
          reviewed: true,
        });
        setFeedback('Inspection marked as reviewed and finalized.');
      } else {
        setFeedback('Inspector remark saved.');
      }
      setRemark('');
      await loadResults(inspectionId.trim());
    } catch (err) {
      setError(extractApiError(err, 'Unable to update inspection remarks or final status.'));
    } finally {
      setProcessing(false);
    }
  };

  const ruleResults = resultsData?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Legal Metrology Compliance Results</h1>
          <p className="mt-1 text-sm text-slate-500">
            Preliminary rule-by-rule evaluation. Inspectors must verify uncertain findings before final determination.
          </p>
        </div>
        {inspectionId && (
          <div className="flex flex-wrap gap-2">
            <Link to={`/inspector/inspections/${inspectionId}/verify`} className="gov-btn-secondary">
              <Edit3 className="h-4 w-4" />
              Correct Declarations
            </Link>
            <button
              type="button"
              onClick={() => navigate(`/inspector/inspections/${inspectionId}/report`)}
              className="gov-btn-teal"
            >
              <FileText className="h-4 w-4" />
              PDF Report Preview
            </button>
          </div>
        )}
      </div>

      <BackendStatusBanner error={error} onRetry={() => loadResults(inspectionId)} />

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="gov-card flex flex-wrap items-end justify-between gap-4 p-4">
        <div className="flex items-end gap-3">
          <div className="w-44">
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
            onClick={() => loadResults(inspectionId)}
            className="gov-btn-secondary"
          >
            Load Findings
          </button>
        </div>

        <button
          type="button"
          disabled={processing || !inspectionId}
          onClick={handleRevalidate}
          className="gov-btn-primary"
        >
          <RefreshCw className="h-4 w-4" />
          Re-Run Rule Validation
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading Legal Metrology compliance evaluation..." />
      ) : !resultsData ? (
        <EmptyState
          icon={ShieldCheck}
          title="No Compliance Results Loaded"
          description="Enter an Inspection ID above or complete declaration verification to evaluate compliance rules."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="gov-card flex flex-col justify-between p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Preliminary Status
              </p>
              <div className="mt-2">
                <StatusBadge status={resultsData.preliminaryStatus || 'NEEDS_REVIEW'} />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Final review: {resultsData.finalStatus || 'Pending Inspector Sign-off'}
              </p>
            </div>
            <StatCard
              title="Passed Checks"
              value={resultsData.passedCount ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              title="Failed Checks"
              value={resultsData.failedCount ?? 0}
              icon={XCircle}
              tone="red"
            />
            <StatCard
              title="Needs Review"
              value={resultsData.needsReviewCount ?? 0}
              icon={AlertTriangle}
              tone="orange"
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Rule-Wise Validation Findings</h2>
            {ruleResults.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No Rules Evaluated Yet"
                description="Click 'Re-Run Rule Validation' to evaluate active Legal Metrology rules."
              />
            ) : (
              <div className="space-y-3">
                {ruleResults.map((item, idx) => (
                  <div key={item.ruleCode || idx} className="gov-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-brand-blue">
                          {item.ruleCode}
                        </span>
                        <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                          {item.ruleTitle}
                        </h3>
                        <p className="text-xs text-slate-500">{item.legalProvisionReference}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3.5 text-xs sm:grid-cols-3">
                      <div>
                        <span className="font-semibold text-slate-500">Extracted Value:</span>
                        <p className="mt-0.5 font-medium text-slate-900">
                          {item.extractedValue || 'Missing / Empty'}
                        </p>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-500">Expected Requirement:</span>
                        <p className="mt-0.5 font-medium text-slate-900">{item.expectedRequirement}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-500">Reason / Evidence:</span>
                        <p className="mt-0.5 text-slate-700">
                          {item.reason || 'Evaluated deterministically'}
                          {item.evidenceImageAngle ? ` (Image: ${item.evidenceImageAngle})` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inspector Remarks & Finalization */}
          <div className="gov-card space-y-4 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <MessageSquarePlus className="h-4 w-4 text-brand-blue" />
              Inspector Remarks &amp; Final Sign-Off
            </h2>
            <textarea
              rows={3}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Record verification observations, physical packaging notes, or violation context..."
              className="gov-input"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleAddRemarkAndFinalize(false)}
                className="gov-btn-secondary"
              >
                Save Remark
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => handleAddRemarkAndFinalize(true)}
                className="gov-btn-primary"
              >
                <ShieldCheck className="h-4 w-4" />
                Mark Reviewed &amp; Finalize Inspection
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
