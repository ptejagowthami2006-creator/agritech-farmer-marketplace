import { useState } from 'react';
import { Camera, Save, Lock, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../services/api';
import { getDashboardPath, ROLE_META } from '../utils/constants';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organizationName: user?.organizationName || '',
    farmSize: user?.farmSize || '',
    bio: user?.bio || '',
    address: user?.location?.address || '',
    village: user?.location?.village || '',
    district: user?.location?.district || '',
    state: user?.location?.state || '',
    pincode: user?.location?.pincode || '',
  });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: form.name,
        phone: form.phone,
        organizationName: form.organizationName,
        farmSize: form.farmSize,
        bio: form.bio,
        location: {
          address: form.address,
          village: form.village,
          district: form.district,
          state: form.state,
          pincode: form.pincode,
        },
      });
      updateUserState(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const { data } = await api.post('/users/profile/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserState(data.user);
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    setChangingPwd(true);
    try {
      const { data } = await api.put('/users/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      toast.success(data.message);
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setChangingPwd(false);
    }
  };

  const roleMeta = ROLE_META[user?.role] || ROLE_META.customer;

  return (
    <DashboardLayout
      title="My Profile & Account"
      subtitle="Manage your personal information, profile photo, and security settings."
      navItems={[{ label: 'Back to Dashboard', icon: ArrowLeft, to: getDashboardPath(user?.role) }]}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="card h-fit p-6 text-center">
          <div className="relative mx-auto h-28 w-28">
            {user?.profilePhoto ? (
              <img
                src={resolveImageUrl(user.profilePhoto)}
                alt={user.name}
                className="h-28 w-28 rounded-2xl object-cover shadow-soft"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-forest-700 font-display text-4xl font-bold text-white shadow-soft">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-harvest-500 text-white shadow-md transition hover:bg-harvest-600">
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
          <h2 className="mt-5 text-xl font-bold text-forest-950">{user?.name}</h2>
          <p className="text-sm text-forest-900/60">{user?.email}</p>
          <span className={`badge mt-3 ${roleMeta.color}`}>{roleMeta.label}</span>
          {uploading && <p className="mt-2 text-xs text-forest-600">Uploading photo...</p>}
        </div>

        {/* Forms */}
        <div className="space-y-6 lg:col-span-2">
          <form onSubmit={handleSaveProfile} className="card space-y-4 p-6">
            <h3 className="text-lg font-bold text-forest-950">Profile Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  required
                  className="input-field"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  className="input-field"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              {(user?.role === 'business' || user?.role === 'goshala') && (
                <div className="sm:col-span-2">
                  <label className="label-text">Organization / Business Name</label>
                  <input
                    className="input-field"
                    value={form.organizationName}
                    onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                  />
                </div>
              )}
              {user?.role === 'farmer' && (
                <div className="sm:col-span-2">
                  <label className="label-text">Farm Size</label>
                  <input
                    className="input-field"
                    placeholder="e.g. 12 Acres"
                    value={form.farmSize}
                    onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="label-text">Bio / About</label>
                <textarea
                  rows={2}
                  className="input-field"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Street Address</label>
                <input
                  className="input-field"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Village / Town</label>
                <input
                  className="input-field"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">District</label>
                <input
                  className="input-field"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">State</label>
                <input
                  className="input-field"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Pincode</label>
                <input
                  className="input-field"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="card space-y-4 p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-forest-950">
              <Lock className="h-5 w-5 text-forest-600" /> Change Password
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Current Password</label>
                <input
                  required
                  type="password"
                  className="input-field"
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">New Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  className="input-field"
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Confirm New Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  className="input-field"
                  value={pwdForm.confirm}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" disabled={changingPwd} className="btn-secondary">
              {changingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
