import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  FileCheck2,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Maximize2,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { LeaseStatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../../services/api';
import {
  SOIL_TYPES,
  WATER_SOURCES,
  formatCurrency,
  formatDate,
  formatLocation,
  landLeasing,
} from '../../utils/constants';

const EMPTY_LAND = {
  title: '',
  description: '',
  address: '',
  village: '',
  district: '',
  state: '',
  acreage: '',
  soilType: 'Loamy',
  waterAvailability: 'Borewell',
  rentalPrice: '',
  rentalPeriod: 'year',
  amenities: '',
  isAvailable: true,
};

const LandownerDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  const [lands, setLands] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_LAND);
  const [files, setFiles] = useState([]);
  const [retainedImages, setRetainedImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const [responseNote, setResponseNote] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [landRes, reqRes] = await Promise.all([
        api.get('/lands/my-listings'),
        api.get('/leases/incoming'),
      ]);
      setLands(landRes.data.lands || []);
      setRequests(reqRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_LAND,
      village: user?.location?.village || '',
      district: user?.location?.district || '',
      state: user?.location?.state || '',
    });
    setFiles([]);
    setRetainedImages([]);
    setShowModal(true);
  };

  const openEdit = (l) => {
    setEditing(l);
    setForm({
      title: l.title,
      description: l.description,
      address: l.location?.address || '',
      village: l.location?.village || '',
      district: l.location?.district || '',
      state: l.location?.state || '',
      acreage: l.acreage,
      soilType: l.soilType,
      waterAvailability: l.waterAvailability,
      rentalPrice: l.rentalPrice,
      rentalPeriod: l.rentalPeriod,
      amenities: (l.amenities || []).join(', '),
      isAvailable: l.isAvailable,
    });
    setRetainedImages(l.images || []);
    setFiles([]);
    setShowModal(true);
  };

  const handleSaveLand = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('acreage', form.acreage);
      fd.append('soilType', form.soilType);
      fd.append('waterAvailability', form.waterAvailability);
      fd.append('rentalPrice', form.rentalPrice);
      fd.append('rentalPeriod', form.rentalPeriod);
      fd.append('amenities', form.amenities);
      fd.append('isAvailable', form.isAvailable);
      fd.append(
        'location',
        JSON.stringify({
          address: form.address,
          village: form.village,
          district: form.district,
          state: form.state,
        })
      );
      if (editing) fd.append('retainedImages', JSON.stringify(retainedImages));
      files.forEach((f) => fd.append('images', f));

      if (editing) {
        await api.put(`/lands/${editing._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Land listing updated.');
      } else {
        await api.post('/lands', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Land listing published!');
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLand = async (id) => {
    if (!window.confirm('Delete this land listing?')) return;
    try {
      await api.delete(`/lands/${id}`);
      toast.success('Listing removed.');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRespond = async (requestId, status, markLandUnavailable = false) => {
    try {
      const { data } = await api.patch(`/leases/${requestId}/respond`, {
        status,
        ownerResponse: responseNote[requestId] || '',
        markLandUnavailable,
      });
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalAcres = lands.reduce((sum, l) => sum + (Number(l.acreage) || 0), 0);
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const acceptedCount = requests.filter((r) => r.status === 'Accepted').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'listings', label: 'My Land Listings', icon: Landmark },
    { id: 'requests', label: 'Lease Requests', icon: FileCheck2, badge: pendingCount },
    { label: 'View Public Portal', icon: Maximize2, to: '/land-leasing' },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name}`}
      subtitle="List fertile farmland, update soil and water details, and manage farmer lease requests."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {loading ? (
        <LoadingSpinner message="Loading landowner workspace..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Landmark} label="Listed Plots" value={lands.length} />
                <StatCard
                  icon={Maximize2}
                  label="Total Acreage"
                  value={`${totalAcres.toFixed(1)} ac`}
                  accent="harvest"
                />
                <StatCard
                  icon={Clock}
                  label="Pending Requests"
                  value={pendingCount}
                  accent="amber"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Accepted Leases"
                  value={acceptedCount}
                  accent="forest"
                />
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-forest-950">Recent Lease Applications</h3>
                  <button
                    onClick={() => handleTabChange('requests')}
                    className="text-xs font-bold text-forest-700 hover:underline"
                  >
                    Manage all
                  </button>
                </div>
                {requests.length === 0 ? (
                  <p className="text-sm text-forest-900/60">No lease requests received yet.</p>
                ) : (
                  <div className="divide-y divide-forest-50">
                    {requests.slice(0, 4).map((r) => (
                      <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-bold text-forest-950">{r.land?.title}</p>
                          <p className="text-xs text-forest-900/60">
                            Applicant: {r.farmer?.name} ({r.farmer?.role}) • {r.durationValue}{' '}
                            {r.durationUnit}(s)
                          </p>
                        </div>
                        <LeaseStatusBadge status={r.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'listings' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-forest-900/65">{lands.length} agricultural listing(s)</p>
                <button onClick={openCreate} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Land Listing
                </button>
              </div>
              {lands.length === 0 ? (
                <EmptyState
                  icon={Landmark}
                  title="No land listed yet"
                  description="Add your first agricultural plot to receive lease requests from verified farmers."
                  action={
                    <button onClick={openCreate} className="btn-primary">
                      <Plus className="h-4 w-4" /> Create Listing
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {lands.map((l) => (
                    <div key={l._id} className="card overflow-hidden">
                      <div className="relative h-48 bg-cream-100">
                        <img
                          src={resolveImageUrl(l.images?.[0], landLeasing)}
                          alt={l.title}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`badge absolute left-3 top-3 ${
                            l.isAvailable ? 'bg-forest-700 text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {l.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <div className="p-5">
                        <h4 className="text-base font-bold text-forest-950">{l.title}</h4>
                        <p className="mt-1 text-xs text-forest-900/60">
                          {formatLocation(l.location)} • {l.acreage} Acres • {l.soilType} •{' '}
                          {l.waterAvailability}
                        </p>
                        <p className="mt-2 text-lg font-extrabold text-forest-900">
                          {formatCurrency(l.rentalPrice)}{' '}
                          <span className="text-xs font-medium text-forest-800/60">
                            / {l.rentalPeriod}
                          </span>
                        </p>
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => openEdit(l)}
                            className="btn-secondary flex-1 py-1.5 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <Link
                            to={`/land-leasing/${l._id}`}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => handleDeleteLand(l._id)}
                            className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <EmptyState
                  icon={FileCheck2}
                  title="No lease requests yet"
                  description="Farmer applications to lease your land will appear here."
                />
              ) : (
                requests.map((r) => (
                  <div key={r._id} className="card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-forest-950">{r.land?.title}</h4>
                        <p className="text-xs text-forest-900/60">
                          Applicant: <strong>{r.farmer?.organizationName || r.farmer?.name}</strong> (
                          {r.farmer?.role}) • {r.farmer?.phone || r.farmer?.email}
                        </p>
                      </div>
                      <LeaseStatusBadge status={r.status} />
                    </div>
                    <div className="grid gap-2 text-xs text-forest-900/80 sm:grid-cols-3">
                      <p>
                        <strong>Duration:</strong> {r.durationValue} {r.durationUnit}(s)
                      </p>
                      <p>
                        <strong>Proposed Rent:</strong> {formatCurrency(r.proposedPrice)}
                      </p>
                      <p>
                        <strong>Start Date:</strong> {formatDate(r.startDate)}
                      </p>
                    </div>
                    <p className="text-xs text-forest-900/75">
                      <strong>Intended Use:</strong> {r.intendedUse}
                    </p>
                    {r.message && (
                      <p className="rounded-xl bg-cream-100 p-3 text-xs italic text-forest-900/80">
                        "{r.message}"
                      </p>
                    )}
                    {r.status === 'Pending' ? (
                      <div className="flex flex-col gap-2 border-t border-forest-50 pt-3 sm:flex-row">
                        <input
                          className="input-field flex-1"
                          placeholder="Add optional response note to farmer..."
                          value={responseNote[r._id] || ''}
                          onChange={(e) =>
                            setResponseNote({ ...responseNote, [r._id]: e.target.value })
                          }
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRespond(r._id, 'Accepted', false)}
                            className="btn-primary py-2 text-xs"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRespond(r._id, 'Accepted', true)}
                            className="btn-harvest py-2 text-xs"
                          >
                            Accept & Mark Leased
                          </button>
                          <button
                            onClick={() => handleRespond(r._id, 'Rejected')}
                            className="btn-danger py-2 text-xs"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      r.ownerResponse && (
                        <p className="text-xs text-forest-800">
                          <strong>Your Response:</strong> {r.ownerResponse}
                        </p>
                      )
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* LAND LISTING MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-forest-950">
                {editing ? 'Edit Land Listing' : 'Create Land Listing'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLand} className="space-y-4">
              <div>
                <label className="label-text">Listing Title</label>
                <input
                  required
                  className="input-field"
                  placeholder="e.g. Fertile Canal-Irrigated Plot near Shamirpet"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Description</label>
                <textarea
                  required
                  rows={3}
                  className="input-field"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label-text">Acreage</label>
                  <input
                    required
                    type="number"
                    min="0.1"
                    step="0.1"
                    className="input-field"
                    value={form.acreage}
                    onChange={(e) => setForm({ ...form, acreage: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Soil Type</label>
                  <select
                    className="input-field"
                    value={form.soilType}
                    onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                  >
                    {SOIL_TYPES.filter((s) => s !== 'All').map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Water Source</label>
                  <select
                    className="input-field"
                    value={form.waterAvailability}
                    onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
                  >
                    {WATER_SOURCES.filter((w) => w !== 'All').map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Rental Price (₹)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.rentalPrice}
                    onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Per Period</label>
                  <select
                    className="input-field"
                    value={form.rentalPeriod}
                    onChange={(e) => setForm({ ...form, rentalPeriod: e.target.value })}
                  >
                    <option value="month">Month</option>
                    <option value="season">Season</option>
                    <option value="year">Year</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Plot Address / Survey No.</label>
                  <input
                    className="input-field"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Village</label>
                  <input
                    className="input-field"
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">District</label>
                  <input
                    required
                    className="input-field"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">State</label>
                  <input
                    required
                    className="input-field"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Amenities (comma separated)</label>
                  <input
                    className="input-field"
                    placeholder="Fenced, Storage Shed, Power"
                    value={form.amenities}
                    onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-forest-300 bg-cream-50 p-4">
                <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-forest-800">
                  <Upload className="h-4 w-4 text-forest-600" /> Upload Land Photos (up to 5)
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                    className="hidden"
                  />
                </label>
                {files.length > 0 && (
                  <p className="mt-2 text-center text-xs text-forest-700">
                    {files.length} image(s) selected
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-forest-900">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded border-forest-300 text-forest-700"
                />
                Listing is open for lease applications
              </label>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Publish Land Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default LandownerDashboard;
