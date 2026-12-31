export const ROLES = {
  ADMIN: 'ADMIN',
  INSPECTOR: 'INSPECTOR',
  CONSUMER: 'CONSUMER',
};

export const IMAGE_ANGLES = [
  { key: 'FRONT', label: 'Front Panel', required: true, hint: 'Brand, product name & net quantity face' },
  { key: 'BACK', label: 'Back Panel', required: true, hint: 'MRP, manufacturer, consumer care & dates' },
  { key: 'SIDE', label: 'Side Panel', required: false, hint: 'Importer, country of origin & batch details' },
  { key: 'ADDITIONAL', label: 'Additional Label', required: false, hint: 'Supplementary stickers or nutrition/ingredients' },
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const DECLARATION_FIELDS = [
  { key: 'productName', label: 'Product Name', category: 'Identity' },
  { key: 'brandName', label: 'Brand Name', category: 'Identity' },
  { key: 'netQuantity', label: 'Net Quantity', category: 'Quantity' },
  { key: 'mrp', label: 'Maximum Retail Price (MRP)', category: 'Pricing' },
  { key: 'manufacturerName', label: 'Manufacturer Name', category: 'Originator' },
  { key: 'manufacturerAddress', label: 'Manufacturer Address', category: 'Originator' },
  { key: 'packerDetails', label: 'Packer Details', category: 'Originator' },
  { key: 'importerDetails', label: 'Importer Details', category: 'Originator' },
  { key: 'countryOfOrigin', label: 'Country of Origin', category: 'Origin' },
  { key: 'manufacturingDate', label: 'Manufacturing Date', category: 'Dates' },
  { key: 'packingDate', label: 'Packing Date', category: 'Dates' },
  { key: 'importDate', label: 'Import Date (if applicable)', category: 'Dates' },
  { key: 'consumerCareInfo', label: 'Consumer Care Information', category: 'Support' },
  { key: 'otherMandatoryDeclarations', label: 'Other Mandatory Declarations', category: 'Additional' },
];

export const STATUS_STYLES = {
  PASS: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'PASS' },
  PRELIMINARY_COMPLIANT: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'PRELIMINARY COMPLIANT' },
  FINALIZED_COMPLIANT: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'COMPLIANT (FINAL)' },
  COMPLIANT: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'COMPLIANT' },
  VERIFIED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'VERIFIED' },
  EXTRACTED: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', dot: 'bg-sky-500', label: 'EXTRACTED' },
  FAIL: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', label: 'FAIL' },
  NON_COMPLIANT: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', label: 'POTENTIAL NON-COMPLIANCE' },
  MISSING: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', label: 'MISSING' },
  NEEDS_REVIEW: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', label: 'NEEDS REVIEW' },
  UNCERTAIN: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', label: 'UNCERTAIN' },
  PENDING_REVIEW: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', label: 'PENDING REVIEW' },
  NOT_APPLICABLE: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400', label: 'NOT APPLICABLE' },
  DRAFT: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', dot: 'bg-slate-400', label: 'DRAFT' },
  ACTIVE: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', label: 'ACTIVE' },
  INACTIVE: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400', label: 'INACTIVE' },
};

export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  const typeOk = ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase());
  const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!typeOk && !extOk) {
    return `Unsupported file type (${file.name}). Please upload JPG, JPEG, PNG, or WebP.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `File "${file.name}" exceeds the 10 MB size limit.`;
  }
  return null;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatConfidence(score) {
  if (score === null || score === undefined || Number.isNaN(Number(score))) return '—';
  return `${Number(score).toFixed(1)}%`;
}
