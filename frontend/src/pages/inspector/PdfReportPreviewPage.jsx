import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Download, RefreshCw } from 'lucide-react';
import { reportsApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { BackendStatusBanner, EmptyState } from '../../components/FeedbackStates';

export default function PdfReportPreviewPage() {
  const { id } = useParams();
  const [inspectionId, setInspectionId] = useState(id || '');
  const [pdfUrl, setPdfUrl] = useState('');
  const [generating, setGenerating] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const loadPdfPreview = async (targetId) => {
    if (!targetId) return;
    setLoadingPdf(true);
    setError('');
    try {
      const blob = await reportsApi.downloadBlob(targetId);
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setError(extractApiError(err, 'Unable to load PDF preview. Generate the report first.'));
    } finally {
      setLoadingPdf(false);
    }
  };

  const handleGenerate = async () => {
    if (!inspectionId.trim()) {
      setError('Enter an Inspection ID to generate its PDF inspection report.');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      await reportsApi.generate(inspectionId.trim());
      await loadPdfPreview(inspectionId.trim());
    } catch (err) {
      setError(extractApiError(err, 'Failed to generate Apache PDFBox report.'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">PDF Inspection Report Preview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Generate, preview, and download official METRALENS inspection reports rendered via Apache PDFBox.
        </p>
      </div>

      <BackendStatusBanner error={error} />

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
            disabled={loadingPdf || !inspectionId}
            onClick={() => loadPdfPreview(inspectionId)}
            className="gov-btn-secondary"
          >
            Preview Existing
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={generating || !inspectionId}
            onClick={handleGenerate}
            className="gov-btn-primary"
          >
            <RefreshCw className="h-4 w-4" />
            {generating ? 'Generating PDF...' : 'Generate PDF Report'}
          </button>

          {pdfUrl && (
            <a
              href={pdfUrl}
              download={`METRALENS-Inspection-${inspectionId}.pdf`}
              className="gov-btn-teal"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
          )}
        </div>
      </div>

      {pdfUrl ? (
        <div className="gov-card overflow-hidden p-2">
          <iframe
            title="METRALENS PDF Report Preview"
            src={pdfUrl}
            className="h-[720px] w-full rounded-lg border border-slate-200"
          />
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No PDF Report Loaded"
          description="Enter an Inspection ID and click 'Generate PDF Report' once the backend and compliance results are ready."
        />
      )}
    </div>
  );
}
