import { useState } from 'react';
import { ImagePlus, RotateCw, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { IMAGE_ANGLES, validateImageFile } from '../utils/constants';

export default function ImageAngleUploader({
  imagesByAngle,
  onChange,
  uploadProgress = 0,
  uploading = false,
  disabled = false,
}) {
  const [fileError, setFileError] = useState('');

  const handleSelectFile = (angleKey, file) => {
    setFileError('');
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setFileError(err);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    onChange((prev) => ({
      ...prev,
      [angleKey]: {
        angle: angleKey,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl,
        rotation: 0,
      },
    }));
  };

  const handleRotate = (angleKey) => {
    onChange((prev) => {
      const current = prev[angleKey];
      if (!current) return prev;
      return {
        ...prev,
        [angleKey]: {
          ...current,
          rotation: (current.rotation + 90) % 360,
        },
      };
    });
  };

  const handleRemove = (angleKey) => {
    onChange((prev) => {
      const next = { ...prev };
      if (next[angleKey]?.previewUrl) {
        URL.revokeObjectURL(next[angleKey].previewUrl);
      }
      delete next[angleKey];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {fileError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{fileError}</span>
        </div>
      )}

      {uploading && (
        <div className="rounded-lg border border-sky-200 bg-sky-50 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-brand-blue">
            <span>Uploading packaging evidence...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full bg-brand-teal transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {IMAGE_ANGLES.map((slot) => {
          const item = imagesByAngle[slot.key];
          return (
            <div
              key={slot.key}
              className="gov-card flex flex-col justify-between p-4 transition hover:border-slate-300"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">{slot.label}</h4>
                    {slot.required ? (
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand-blue">
                        Recommended
                      </span>
                    ) : (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-500">
                        Optional
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{slot.hint}</p>
                </div>
                {item && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
              </div>

              {item ? (
                <div className="space-y-3">
                  <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 p-2">
                    <img
                      src={item.previewUrl}
                      alt={`${slot.label} preview`}
                      className="max-h-full max-w-full object-contain transition-transform duration-200"
                      style={{ transform: `rotate(${item.rotation}deg)` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="truncate font-mono" title={item.name}>
                      {item.name} ({(item.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 font-mono">
                      {item.rotation}°
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={disabled || uploading}
                      onClick={() => handleRotate(slot.key)}
                      className="gov-btn-secondary flex-1 py-1.5 text-xs"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Rotate 90°
                    </button>
                    <button
                      type="button"
                      disabled={disabled || uploading}
                      onClick={() => handleRemove(slot.key)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center transition hover:border-brand-sky hover:bg-sky-50/40">
                  <ImagePlus className="h-7 w-7 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">
                    Click to select {slot.label.toLowerCase()}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    JPG, JPEG, PNG or WebP (max 10 MB)
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={disabled || uploading}
                    onChange={(e) => {
                      handleSelectFile(slot.key, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
