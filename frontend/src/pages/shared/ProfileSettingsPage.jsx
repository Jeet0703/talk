import { useEffect, useState } from 'react';
import { CheckCircle2, Save, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/endpoints';
import { extractApiError } from '../../api/client';
import { BackendStatusBanner } from '../../components/FeedbackStates';

export default function ProfileSettingsPage() {
  const { user, isPreview, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    department: user?.department || '',
    badgeNumber: user?.badgeNumber || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isPreview) return;
    userApi
      .getProfile()
      .then((profile) => {
        setForm({
          fullName: profile.fullName || '',
          email: profile.email || '',
          department: profile.department || '',
          badgeNumber: profile.badgeNumber || '',
          phone: profile.phone || '',
        });
      })
      .catch((err) => setError(extractApiError(err)));
  }, [isPreview]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (isPreview) {
      setError('Profile updates require a live Spring Boot backend session.');
      return;
    }
    setSaving(true);
    try {
      await userApi.updateProfile(form);
      await refreshProfile();
      setMessage('Profile settings updated.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile &amp; Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your METRALENS account identity, department details, and session preferences.
        </p>
      </div>

      <BackendStatusBanner error={error} />

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="gov-card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-navy-900 text-lg font-bold text-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">{user?.fullName || 'User'}</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="gov-card space-y-4 p-6 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Account Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="gov-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input type="email" value={form.email} disabled className="gov-input" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Department
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="gov-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Badge / Reference ID
              </label>
              <input
                type="text"
                value={form.badgeNumber}
                onChange={(e) => setForm({ ...form, badgeNumber: e.target.value })}
                className="gov-input"
              />
            </div>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="gov-btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
