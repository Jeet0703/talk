import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, CheckCircle2, AlertCircle, BookOpenCheck } from 'lucide-react';
import { rulesApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { DECLARATION_FIELDS } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { BackendStatusBanner, LoadingState } from '../../components/FeedbackStates';

const INITIAL_RULE = {
  ruleCode: '',
  title: '',
  legalProvisionReference: '',
  productCategory: 'ALL',
  requiredField: 'mrp',
  validationCondition: 'NOT_EMPTY',
  errorMessage: '',
  effectiveDate: new Date().toISOString().slice(0, 10),
  active: true,
};

export default function RuleManagementPage() {
  const [rules, setRules] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_RULE);
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRulesAndCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rulesRes, catRes] = await Promise.allSettled([
        rulesApi.list(),
        rulesApi.listCategories(),
      ]);
      if (rulesRes.status === 'fulfilled') {
        setRules(Array.isArray(rulesRes.value) ? rulesRes.value : rulesRes.value?.content || []);
      } else {
        setError(extractApiError(rulesRes.reason));
      }
      if (catRes.status === 'fulfilled') {
        setCategories(Array.isArray(catRes.value) ? catRes.value : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRulesAndCategories();
  }, [loadRulesAndCategories]);

  const handleSubmitRule = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!form.ruleCode.trim() || !form.title.trim() || !form.legalProvisionReference.trim()) {
      setError('Rule ID, Title, and Legal Provision Reference are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await rulesApi.update(editingId, form);
        setFeedback(`Updated rule ${form.ruleCode}.`);
      } else {
        await rulesApi.create(form);
        setFeedback(`Created rule ${form.ruleCode}.`);
      }
      setForm(INITIAL_RULE);
      setEditingId(null);
      await loadRulesAndCategories();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save rule.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (rule) => {
    setEditingId(rule.id);
    setForm({
      ruleCode: rule.ruleCode || '',
      title: rule.title || '',
      legalProvisionReference: rule.legalProvisionReference || '',
      productCategory: rule.productCategory || 'ALL',
      requiredField: rule.requiredField || 'mrp',
      validationCondition: rule.validationCondition || 'NOT_EMPTY',
      errorMessage: rule.errorMessage || '',
      effectiveDate: rule.effectiveDate || new Date().toISOString().slice(0, 10),
      active: rule.active !== false,
    });
  };

  const handleDelete = async (rule) => {
    setError('');
    try {
      await rulesApi.remove(rule.id);
      setFeedback(`Deleted rule ${rule.ruleCode}.`);
      await loadRulesAndCategories();
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete rule.'));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setError('');
    try {
      await rulesApi.createCategory({ name: newCategory.trim() });
      setNewCategory('');
      await loadRulesAndCategories();
    } catch (err) {
      setError(extractApiError(err, 'Failed to add product category.'));
    }
  };

  const columns = [
    { key: 'ruleCode', label: 'Rule ID', cellClassName: 'font-mono font-semibold text-brand-blue' },
    {
      key: 'title',
      label: 'Rule Title & Provision',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">{r.legalProvisionReference}</p>
        </div>
      ),
    },
    { key: 'productCategory', label: 'Category' },
    { key: 'requiredField', label: 'Field', cellClassName: 'font-mono text-xs' },
    { key: 'validationCondition', label: 'Condition', cellClassName: 'font-mono text-xs' },
    {
      key: 'active',
      label: 'Status',
      render: (r) => <StatusBadge status={r.active === false ? 'INACTIVE' : 'ACTIVE'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleEdit(r)}
            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-blue"
            title="Edit rule"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
            title="Delete rule"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Legal Metrology Rule Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure deterministic validation rules under Legal Metrology (Packaged Commodities) Rules, 2011 and product categories.
        </p>
      </div>

      <BackendStatusBanner error={error} onRetry={loadRulesAndCategories} />

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Rule Editor Form */}
        <form onSubmit={handleSubmitRule} className="gov-card space-y-4 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <BookOpenCheck className="h-4 w-4 text-brand-blue" />
              {editingId ? 'Edit Compliance Rule' : 'Add Compliance Rule'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_RULE);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Rule ID
              </label>
              <input
                type="text"
                value={form.ruleCode}
                onChange={(e) => setForm({ ...form, ruleCode: e.target.value })}
                placeholder="LM-2011-R6-MRP"
                className="gov-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Legal Provision Reference
              </label>
              <input
                type="text"
                value={form.legalProvisionReference}
                onChange={(e) => setForm({ ...form, legalProvisionReference: e.target.value })}
                placeholder="Rule 6(1)(e), LM(PC) Rules 2011"
                className="gov-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Rule Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Maximum Retail Price (MRP) Inclusive of All Taxes"
                className="gov-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Product Category
              </label>
              <select
                value={form.productCategory}
                onChange={(e) => setForm({ ...form, productCategory: e.target.value })}
                className="gov-input"
              >
                <option value="ALL">ALL CATEGORIES</option>
                {categories.map((c) => (
                  <option key={c.id || c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Required Declaration Field
              </label>
              <select
                value={form.requiredField}
                onChange={(e) => setForm({ ...form, requiredField: e.target.value })}
                className="gov-input"
              >
                {DECLARATION_FIELDS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label} ({f.key})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Validation Condition
              </label>
              <select
                value={form.validationCondition}
                onChange={(e) => setForm({ ...form, validationCondition: e.target.value })}
                className="gov-input"
              >
                <option value="NOT_EMPTY">NOT_EMPTY (Mandatory Presence)</option>
                <option value="MRP_FORMAT">MRP_FORMAT (Currency &amp; Inclusive Tax Text)</option>
                <option value="NET_QTY_FORMAT">NET_QTY_FORMAT (Standard Metric Unit)</option>
                <option value="DATE_FORMAT">DATE_FORMAT (Month / Year Declaration)</option>
                <option value="CONSUMER_CARE_CONTACT">CONSUMER_CARE_CONTACT (Phone/Email/Address)</option>
                <option value="IMPORT_REQUIRED">IMPORT_REQUIRED (Imported Goods Only)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Effective Date
              </label>
              <input
                type="date"
                value={form.effectiveDate}
                onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                className="gov-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Failure Message
              </label>
              <input
                type="text"
                value={form.errorMessage}
                onChange={(e) => setForm({ ...form, errorMessage: e.target.value })}
                placeholder="Explain expected declaration requirement when rule fails"
                className="gov-input"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-blue"
              />
              Rule is currently active in compliance evaluations
            </label>
          </div>

          <button type="submit" disabled={saving} className="gov-btn-primary">
            <Plus className="h-4 w-4" />
            {saving ? 'Saving Rule...' : editingId ? 'Update Rule' : 'Save Rule'}
          </button>
        </form>

        {/* Product Categories */}
        <div className="gov-card space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">Product Categories</h2>
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. Packaged Food"
              className="gov-input"
            />
            <button type="submit" className="gov-btn-teal shrink-0">
              Add
            </button>
          </form>

          {categories.length === 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-200 p-4 text-xs text-slate-500">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Categories load from MySQL once the backend is connected.</span>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {categories.map((cat) => (
                <li key={cat.id || cat.name} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                  <span className="font-medium text-slate-800">{cat.name}</span>
                  <StatusBadge status="ACTIVE" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading configured compliance rules..." />
      ) : (
        <DataTable
          columns={columns}
          rows={rules}
          emptyMessage="No compliance rules loaded. Connect the backend or create a rule above."
        />
      )}
    </div>
  );
}
