import { useState } from 'react';
import { ScanLine, ShieldCheck, FlaskConical, AlertTriangle, Info } from 'lucide-react';
import ImageAngleUploader from '../../components/ImageAngleUploader';
import StatusBadge from '../../components/StatusBadge';
import { BackendStatusBanner } from '../../components/FeedbackStates';
import { consumerApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';

export default function ConsumerDashboard() {
  const [imagesByAngle, setImagesByAngle] = useState({});
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState(null);

  const handleScan = async () => {
    setError('');
    const entries = Object.values(imagesByAngle);
    if (entries.length === 0) {
      setError('Please upload at least one packaging image (Front or Back panel) to scan.');
      return;
    }

    const formData = new FormData();
    entries.forEach((item) => {
      formData.append('files', item.file);
      formData.append('angles', item.angle);
      formData.append('rotations', String(item.rotation || 0));
    });

    setUploading(true);
    setProgress(0);
    try {
      const result = await consumerApi.scanProduct(formData, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      setScanResult(result);
    } catch (err) {
      setError(extractApiError(err, 'Unable to process consumer product scan.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-brand-teal">
          Consumer Transparency Portal
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Scan Packaged Products &amp; Understand Labels
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload packaging images to read MRP, net quantity, manufacturer details, missing declarations, and plain-language ingredient guides.
        </p>
      </div>

      <BackendStatusBanner error={error} />

      <div className="gov-card space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Upload Packaging Images</h2>
            <p className="text-xs text-slate-500">
              Clear photos of MRP, net weight, manufacturer address, and ingredients yield the best extraction.
            </p>
          </div>
          <button
            type="button"
            onClick={handleScan}
            disabled={uploading}
            className="gov-btn-teal"
          >
            <ScanLine className="h-4 w-4" />
            {uploading ? 'Scanning Label...' : 'Analyze Product Label'}
          </button>
        </div>

        <ImageAngleUploader
          imagesByAngle={imagesByAngle}
          onChange={setImagesByAngle}
          uploading={uploading}
          uploadProgress={progress}
        />
      </div>

      {/* Clear separation between Legal Metrology Compliance and Ingredient Information */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Section 1: Legal Metrology Packaging Declarations */}
        <section className="gov-card space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-blue" />
              <h2 className="text-base font-semibold text-slate-900">
                1. Legal Metrology Packaging Declarations
              </h2>
            </div>
            {scanResult?.packagingStatus && <StatusBadge status={scanResult.packagingStatus} />}
          </div>

          {!scanResult ? (
            <p className="text-sm text-slate-500">
              Upload packaging photos and run an analysis to inspect extracted MRP, Net Quantity, Manufacturer/Importer details, and any missing or unclear declarations.
            </p>
          ) : (
            <div className="space-y-4">
              <dl className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Product Name', scanResult.productName],
                  ['Brand', scanResult.brandName],
                  ['MRP (Max Retail Price)', scanResult.mrp],
                  ['Net Quantity', scanResult.netQuantity],
                  ['Manufacturer / Packer', scanResult.manufacturerName],
                  ['Country of Origin', scanResult.countryOfOrigin],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-lg bg-slate-50 p-3">
                    <dt className="text-xs font-medium text-slate-500">{label}</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">{val || 'Unclear / Not Detected'}</dd>
                  </div>
                ))}
              </dl>

              {Array.isArray(scanResult.missingOrUnclearDeclarations) &&
                scanResult.missingOrUnclearDeclarations.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      Missing or Unclear Packaging Details
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {scanResult.missingOrUnclearDeclarations.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          )}
        </section>

        {/* Section 2: Ingredient Information */}
        <section className="gov-card space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FlaskConical className="h-5 w-5 text-brand-teal" />
            <h2 className="text-base font-semibold text-slate-900">
              2. Ingredient Information &amp; Plain-Language Guide
            </h2>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-sky" />
            <span>
              Informational guide only (separate from Legal Metrology packaging compliance). Refer to FSSAI/medical professionals for dietary or medical advice.
            </span>
          </div>

          {!scanResult ? (
            <p className="text-sm text-slate-500">
              When an ingredient list is visible on the back/side label, METRALENS extracts ingredients and presents neutral, source-backed explanations.
            </p>
          ) : Array.isArray(scanResult.ingredients) && scanResult.ingredients.length > 0 ? (
            <div className="space-y-3">
              {scanResult.ingredients.map((ing, idx) => (
                <div key={ing.name || idx} className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{ing.name}</h3>
                    {ing.category && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {ing.category}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ing.explanation}</p>
                  {ing.potentialConcern && (
                    <p className="mt-1.5 text-xs font-medium text-amber-800">
                      Note: {ing.potentialConcern}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No ingredient list was extracted from the uploaded packaging images.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
