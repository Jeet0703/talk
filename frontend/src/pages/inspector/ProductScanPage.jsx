import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, PackagePlus } from 'lucide-react';
import { inspectionApi, rulesApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { BackendStatusBanner } from '../../components/FeedbackStates';

export default function ProductScanPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    productName: '',
    brandName: '',
    categoryName: 'Packaged Food',
    skuOrBarcode: '',
    importedProduct: false,
    locationNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    rulesApi
      .listCategories()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          setCategories(res);
          setForm((prev) => ({ ...prev, categoryName: res[0].name }));
        }
      })
      .catch(() => {
        /* Categories remain optional text/default until backend is online */
      });
  }, []);

  const handleCreateInspection = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.productName.trim()) {
      setError('Please enter a product name or label identifier to create an Inspection ID.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await inspectionApi.create({
        productName: form.productName.trim(),
        brandName: form.brandName.trim() || undefined,
        categoryName: form.categoryName,
        skuOrBarcode: form.skuOrBarcode.trim() || undefined,
        importedProduct: form.importedProduct,
        locationNotes: form.locationNotes.trim() || undefined,
      });
      navigate(`/inspector/upload?inspectionId=${created.id}`);
    } catch (err) {
      setError(extractApiError(err, 'Unable to initialize inspection record.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Start Product Inspection</h1>
        <p className="mt-1 text-sm text-slate-500">
          Initialize a tracked Inspection ID before uploading multi-angle product packaging images.
        </p>
      </div>

      <BackendStatusBanner error={error} />

      <form onSubmit={handleCreateInspection} className="gov-card space-y-5 p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <PackagePlus className="h-5 w-5 text-brand-blue" />
          <h2 className="text-base font-semibold text-slate-900">Commodity &amp; Inspection Metadata</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Product Name *
            </label>
            <input
              type="text"
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
              placeholder="e.g. Classic Salted Potato Chips 100g"
              className="gov-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Brand Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              placeholder="Optional (auto-extracted by OCR)"
              className="gov-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Product Category
            </label>
            {categories.length > 0 ? (
              <select
                value={form.categoryName}
                onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                className="gov-input"
              >
                {categories.map((c) => (
                  <option key={c.id || c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={form.categoryName}
                onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                placeholder="Packaged Food"
                className="gov-input"
              />
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Batch / Barcode / SKU
            </label>
            <input
              type="text"
              value={form.skuOrBarcode}
              onChange={(e) => setForm({ ...form, skuOrBarcode: e.target.value })}
              placeholder="8901234567890"
              className="gov-input font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Inspection Location / Store Notes
            </label>
            <input
              type="text"
              value={form.locationNotes}
              onChange={(e) => setForm({ ...form, locationNotes: e.target.value })}
              placeholder="Retail outlet / warehouse location"
              className="gov-input"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.importedProduct}
              onChange={(e) => setForm({ ...form, importedProduct: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand-blue"
            />
            Product is an imported commodity (enables importer &amp; import date rule checks)
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={submitting} className="gov-btn-primary">
            {submitting ? 'Generating Inspection ID...' : 'Create Inspection & Upload Images'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
