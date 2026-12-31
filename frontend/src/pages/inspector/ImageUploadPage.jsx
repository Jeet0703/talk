import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Cpu, CheckCircle2 } from 'lucide-react';
import ImageAngleUploader from '../../components/ImageAngleUploader';
import { BackendStatusBanner } from '../../components/FeedbackStates';
import { inspectionApi, ocrApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';

export default function ImageUploadPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [inspectionId, setInspectionId] = useState(searchParams.get('inspectionId') || '');
  const [imagesByAngle, setImagesByAngle] = useState({});
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadedSummary, setUploadedSummary] = useState(null);

  const handleUploadAndExtract = async (runOcrAfter) => {
    setError('');
    if (!inspectionId.trim()) {
      setError('Enter or create an Inspection ID first (from New Product Scan).');
      return;
    }
    const entries = Object.values(imagesByAngle);
    if (entries.length === 0) {
      setError('Select at least one image (Front, Back, Side, or Additional) to upload.');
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
      const res = await inspectionApi.uploadImages(inspectionId.trim(), formData, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      setUploadedSummary(res);

      if (runOcrAfter) {
        setExtracting(true);
        await ocrApi.extract({ inspectionId: Number(inspectionId.trim()) || inspectionId.trim() });
        navigate(`/inspector/inspections/${inspectionId.trim()}/ocr`);
      }
    } catch (err) {
      setError(extractApiError(err, 'Image upload or OCR trigger failed.'));
    } finally {
      setUploading(false);
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Product Image Upload</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload multi-angle packaging photographs (JPG, JPEG, PNG, WebP up to 10 MB) with optional 90° rotation before OCR preprocessing.
        </p>
      </div>

      <BackendStatusBanner error={error} />

      {uploadedSummary && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>Images uploaded and stored for Inspection #{inspectionId}.</span>
        </div>
      )}

      <div className="gov-card flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="w-full max-w-xs">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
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

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={uploading || extracting}
            onClick={() => handleUploadAndExtract(false)}
            className="gov-btn-secondary"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Images Only'}
          </button>
          <button
            type="button"
            disabled={uploading || extracting}
            onClick={() => handleUploadAndExtract(true)}
            className="gov-btn-primary"
          >
            <Cpu className="h-4 w-4" />
            {extracting ? 'Running OCR...' : 'Upload & Run OCR Extraction'}
          </button>
        </div>
      </div>

      <ImageAngleUploader
        imagesByAngle={imagesByAngle}
        onChange={setImagesByAngle}
        uploading={uploading}
        uploadProgress={progress}
      />
    </div>
  );
}
