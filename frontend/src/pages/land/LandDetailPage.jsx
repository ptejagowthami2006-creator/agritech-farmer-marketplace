import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Droplets,
  Layers,
  Maximize2,
  CheckCircle2,
  Phone,
  Mail,
  Send,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import LandImageCredit from '../../components/LandImageCredit';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../../services/api';
import { formatCurrency, formatLocation, landLeasing } from '../../utils/constants';

const LandDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [land, setLand] = useState(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [leaseForm, setLeaseForm] = useState({
    durationValue: 1,
    durationUnit: 'year',
    startDate: '',
    proposedPrice: '',
    intendedUse: '',
    message: '',
  });

  useEffect(() => {
    const loadLand = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/lands/${id}`);
        setLand(data.land);
        setLeaseForm((prev) => ({
          ...prev,
          durationUnit: data.land.rentalPeriod || 'year',
          proposedPrice: data.land.rentalPrice || '',
        }));
      } catch {
        setLand(null);
      } finally {
        setLoading(false);
      }
    };
    loadLand();
  }, [id]);

  const handleLeaseSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please sign in as a Farmer or Goshala to submit a lease request.');
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/leases', {
        landId: land._id,
        ...leaseForm,
      });
      toast.success(data.message || 'Lease request sent!');
      navigate(`/dashboard/${user.role}?tab=leases`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <LoadingSpinner message="Loading land listing..." />
      </PublicLayout>
    );
  }

  if (!land) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Land listing not found"
            description="This agricultural plot may have been removed or leased."
            action={
              <Link to="/land-leasing" className="btn-primary">
                Browse Available Lands
              </Link>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  const images =
    land.images?.length > 0 ? land.images.map((i) => resolveImageUrl(i)) : [landLeasing];

  const canApply = !isAuthenticated || ['farmer', 'goshala'].includes(user?.role);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/land-leasing"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Land Listings
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="card overflow-hidden bg-cream-100">
              <img
                src={images[selectedImg]}
                alt={land.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <LandImageCredit
              credit={land.imageCredit}
              className="text-xs text-forest-800/70"
            />

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setSelectedImg(i)}
                    className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 ${
                      selectedImg === i ? 'border-forest-600' : 'border-transparent opacity-75'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                {land.landType && (
                  <span className="badge bg-harvest-100 text-harvest-900">{land.landType}</span>
                )}
                <span
                  className={`badge ${
                    land.isAvailable ? 'bg-forest-100 text-forest-800' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {land.isAvailable ? 'Available for Lease' : 'Currently Unavailable'}
                </span>
                {land.rating && (
                  <span className="badge bg-amber-50 text-amber-800">
                    ★ {Number(land.rating).toFixed(1)}
                  </span>
                )}
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold text-forest-950">{land.title}</h1>
              <p className="mt-2 flex items-center gap-2 text-sm text-forest-800/75">
                <MapPin className="h-4 w-4 text-forest-600" />
                {land.location?.address ? `${land.location.address}, ` : ''}
                {formatLocation(land.location)}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="card p-4 text-center">
                <Maximize2 className="mx-auto h-5 w-5 text-forest-600" />
                <p className="mt-2 text-lg font-extrabold text-forest-950">{land.acreage} Acres</p>
                <p className="text-xs text-forest-900/55">Total Area</p>
              </div>
              <div className="card p-4 text-center">
                <Layers className="mx-auto h-5 w-5 text-harvest-600" />
                <p className="mt-2 text-base font-extrabold text-forest-950">{land.soilType}</p>
                <p className="text-xs text-forest-900/55">Soil Type</p>
              </div>
              <div className="card p-4 text-center">
                <Droplets className="mx-auto h-5 w-5 text-sky-600" />
                <p className="mt-2 text-base font-extrabold text-forest-950">
                  {land.waterAvailability}
                </p>
                <p className="text-xs text-forest-900/55">Water Source</p>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-bold text-forest-950">Plot Description</h3>
              <p className="mt-2 text-sm leading-relaxed text-forest-900/75">{land.description}</p>

              <div className="mt-4 grid gap-3 border-t border-forest-100 pt-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-cream-50 p-3">
                  <span className="font-bold text-forest-800">Road Access:</span>{' '}
                  {land.roadAccess || 'Available'}
                </div>
                <div className="rounded-xl bg-cream-50 p-3">
                  <span className="font-bold text-forest-800">Electricity:</span>{' '}
                  {land.electricityAvailable ? 'Available (3-Phase / Ag Connection)' : 'Not Connected'}
                </div>
              </div>

              {land.suitableCrops?.length > 0 && (
                <div className="mt-4 border-t border-forest-100 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-forest-800/70">
                    Suitable Crops
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {land.suitableCrops.map((crop) => (
                      <span
                        key={crop}
                        className="rounded-full bg-harvest-50 px-3 py-1 text-xs font-semibold text-harvest-900"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {land.amenities?.length > 0 && (
                <div className="mt-5 border-t border-forest-100 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-forest-800/70">
                    Facilities & Amenities
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {land.amenities.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-forest-600" /> {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {land.owner && (
              <div className="card p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700/70">
                  Landowner Details
                </p>
                <h4 className="mt-1 text-lg font-bold text-forest-950">
                  {land.ownerName || land.owner.name}
                </h4>
                <p className="text-xs text-forest-900/60">{formatLocation(land.owner.location)}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-forest-800">
                  {(land.ownerPhone || land.owner.phone) && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-forest-600" />{' '}
                      {land.ownerPhone || land.owner.phone}
                    </span>
                  )}
                  {land.owner.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-forest-600" /> {land.owner.email}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Lease Application Form */}
          <div className="lg:col-span-5">
            <div className="card sticky top-20 p-6">
              <div className="border-b border-forest-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-forest-600">
                  {land.totalPrice > 0 ? 'Price / Lease Value' : 'Rental Rate'}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-forest-950">
                    {formatCurrency(land.totalPrice > 0 ? land.totalPrice : land.rentalPrice)}
                  </span>
                  {land.rentalPeriod !== 'total' && (
                    <span className="text-sm font-medium text-forest-800/70">
                      / {land.rentalPeriod}
                    </span>
                  )}
                </div>
                {land.pricePerAcre > 0 && (
                  <p className="mt-1 text-xs font-semibold text-forest-700">
                    {formatCurrency(land.pricePerAcre)} per acre • Annual Lease:{' '}
                    {formatCurrency(land.rentalPrice)}
                  </p>
                )}
              </div>

              {!land.isAvailable ? (
                <div className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
                  This land is currently leased or marked unavailable by the owner.
                </div>
              ) : !canApply ? (
                <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                  Only registered <strong>Farmers</strong> and <strong>Goshalas</strong> can submit
                  lease requests. You are currently signed in as a <strong>{user.role}</strong>.
                </div>
              ) : (
                <form onSubmit={handleLeaseSubmit} className="mt-5 space-y-4">
                  <h3 className="text-base font-bold text-forest-950">Submit Lease Request</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-text">Duration</label>
                      <input
                        required
                        type="number"
                        min="1"
                        className="input-field"
                        value={leaseForm.durationValue}
                        onChange={(e) =>
                          setLeaseForm({ ...leaseForm, durationValue: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="label-text">Period</label>
                      <select
                        className="input-field"
                        value={leaseForm.durationUnit}
                        onChange={(e) =>
                          setLeaseForm({ ...leaseForm, durationUnit: e.target.value })
                        }
                      >
                        <option value="month">Month(s)</option>
                        <option value="season">Season(s)</option>
                        <option value="year">Year(s)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-text">Preferred Start Date</label>
                      <input
                        required
                        type="date"
                        className="input-field"
                        value={leaseForm.startDate}
                        onChange={(e) => setLeaseForm({ ...leaseForm, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label-text">Proposed Rent (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        className="input-field"
                        value={leaseForm.proposedPrice}
                        onChange={(e) =>
                          setLeaseForm({ ...leaseForm, proposedPrice: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Intended Crop / Agricultural Use</label>
                    <input
                      required
                      className="input-field"
                      placeholder="e.g. Organic vegetables, wheat, fodder"
                      value={leaseForm.intendedUse}
                      onChange={(e) => setLeaseForm({ ...leaseForm, intendedUse: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label-text">Message to Landowner</label>
                    <textarea
                      rows={3}
                      className="input-field"
                      placeholder="Share your farming background or irrigation needs..."
                      value={leaseForm.message}
                      onChange={(e) => setLeaseForm({ ...leaseForm, message: e.target.value })}
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                    <Send className="h-4 w-4" />{' '}
                    {submitting ? 'Submitting Request...' : 'Send Lease Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default LandDetailPage;
