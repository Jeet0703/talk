import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ShieldCheck, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { complianceApi, inspectionApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { DECLARATION_FIELDS, formatConfidence } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import { BackendStatusBanner, EmptyState, LoadingState } from '../../components/FeedbackStates';

export default function DeclarationVerifyPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [inspectionId, setInspectionId] = useState(id || '');
  const [fieldRows, setFieldRows] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const initializeEmptyTemplate = () =>
    DECLARATION_FIELDS.map((f) => ({
      fieldName: f.key,
      label: f.label,
      extractedValue: '',
      verifiedValue: '',
      confidence: null,
      sourceAngle: '—',
      extractionStatus: 'MISSING',
    }));

  const loadDeclarations = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const data = await inspectionApi.getDeclarations(targetId);
      const list = Array.isArray(data) ? data : data?.declarations || [];
      const byField = new Map(list.map((item) => [item.fieldName, item]));
      const merged = DECLARATION_FIELDS.map((meta) => {
        const existing = byField.get(meta.key);
        return existing
          ? { ...existing, label: meta.label, verifiedValue: existing.verifiedValue ?? existing.extractedValue ?? '' }
          : {
              fieldName: meta.key,
              label: meta.label,
              extractedValue: '',
              verifiedValue: '',
              confidence: null,
              sourceAngle: '—',
              extractionStatus: 'MISSING',
            };
      });
      setFieldRows(merged);
    } catch (err) {
      setError(extractApiError(err));
      setFieldRows(initializeEmptyTemplate());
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

  const handleFieldChange = (fieldName, value) => {
    setFieldRows((prev) =>
      prev.map((row) =>
        row.fieldName === fieldName
          ? {
              ...row,
              verifiedValue: value,
              extractionStatus: value.trim() ? 'VERIFIED' : 'MISSING',
            }
          : row
      )
    );
  };

  const handleSaveAndValidate = async (runValidation) => {
    if (!inspectionId.trim()) {
      setError('Enter an Inspection ID first.');
      return;
    }
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      await inspectionApi.updateDeclarations(inspectionId.trim(), {
        declarations: fieldRows.map((r) => ({
          fieldName: r.fieldName,
          verifiedValue: r.verifiedValue,
          extractionStatus: r.extractionStatus,
        })),
      });
      if (runValidation) {
        await complianceApi.validate(inspectionId.trim());
        navigate(`/inspector/inspections/${inspectionId.trim()}/compliance`);
      } else {
        setSavedMsg('Verified declarations saved to database.');
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to save verified declarations.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Declaration Verification</h1>
        <p className="mt-1 text-sm text-slate-500">
          Human-in-the-loop review: verify or correct OCR values before running Legal Metrology rule checks.
        </p>
      </div>

      <BackendStatusBanner error={error} onRetry={() => loadDeclarations(inspectionId)} />

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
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
            onClick={() => loadDeclarations(inspectionId)}
            className="gov-btn-secondary"
          >
            Load Fields
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={saving || fieldRows.length === 0}
            onClick={() => handleSaveAndValidate(false)}
            className="gov-btn-secondary"
          >
            <Save className="h-4 w-4" />
            Save Corrections
          </button>
          <button
            type="button"
            disabled={saving || fieldRows.length === 0}
            onClick={() => handleSaveAndValidate(true)}
            className="gov-btn-primary"
          >
            <ShieldCheck className="h-4 w-4" />
            Save &amp; Validate Rules
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading extracted declarations..." />
      ) : fieldRows.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Load an Inspection to Verify"
          description="Enter an Inspection ID above to load its OCR declarations for verification."
        />
      ) : (
        <div className="gov-card divide-y divide-slate-100">
          {fieldRows.map((row) => (
            <div key={row.fieldName} className="grid items-center gap-4 p-4 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-sm font-semibold text-slate-900">{row.label}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>OCR Confidence: {formatConfidence(row.confidence)}</span>
                  <span>•</span>
                  <span>Source: {row.sourceAngle || '—'}</span>
                </div>
              </div>
              <div className="lg:col-span-6">
                <input
                  type="text"
                  value={row.verifiedValue}
                  onChange={(e) => handleFieldChange(row.fieldName, e.target.value)}
                  placeholder={`Enter verified ${row.label.toLowerCase()}`}
                  className="gov-input"
                />
              </div>
              <div className="flex justify-start lg:col-span-2 lg:justify-end">
                <StatusBadge status={row.extractionStatus} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
