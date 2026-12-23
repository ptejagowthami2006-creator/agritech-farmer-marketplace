import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CheckCircle2, Clock, Truck, PackageCheck, XCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { OrderStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../services/api';
import {
  formatCurrency,
  formatDate,
  getDashboardPath,
  getProductFallbackImage,
} from '../utils/constants';

const STEPS = ['Pending', 'Accepted', 'Processing', 'Shipped', 'Delivered'];
const STEP_ICONS = {
  Pending: Clock,
  Accepted: CheckCircle2,
  Processing: PackageCheck,
  Shipped: Truck,
  Delivered: CheckCircle2,
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const loadOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      const { data } = await api.patch(`/orders/${order._id}/status`, {
        status: newStatus,
        note: note.trim(),
      });
      toast.success(data.message);
      setNote('');
      loadOrder();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const isSeller = order && user && order.seller?._id === user._id;
  const isBuyer = order && user && order.buyer?._id === user._id;
  const isAdmin = user?.role === 'admin';

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <DashboardLayout
      title={order ? `Order ${order.orderNumber}` : 'Order Details'}
      subtitle={order ? `Placed on ${formatDate(order.createdAt)}` : ''}
      navItems={[{ label: 'Back to Dashboard', icon: ArrowLeft, to: getDashboardPath(user?.role) }]}
    >
      {loading ? (
        <LoadingSpinner message="Loading order details..." />
      ) : !order ? (
        <div className="card p-8 text-center">
          <p className="text-sm text-forest-900/70">Order not found or you lack permission.</p>
          <button onClick={() => navigate(-1)} className="btn-secondary mt-4">
            Go Back
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Progress Tracker */}
          <div className="card p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700/70">
                  Tracking Status
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-xs text-forest-900/60">
                    Payment: {order.paymentMethod} ({order.paymentStatus})
                  </span>
                </div>
              </div>
              <p className="text-2xl font-extrabold text-forest-950">
                {formatCurrency(order.totalAmount)}
              </p>
            </div>

            {order.status === 'Cancelled' ? (
              <div className="flex items-center gap-3 rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                <XCircle className="h-5 w-5" /> This order has been cancelled.
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2">
                {STEPS.map((step, idx) => {
                  const Icon = STEP_ICONS[step];
                  const done = idx <= currentIdx;
                  return (
                    <div key={step} className="flex flex-col items-center text-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                          done
                            ? 'border-forest-600 bg-forest-600 text-white'
                            : 'border-forest-200 bg-white text-forest-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <p
                        className={`mt-2 text-[11px] font-bold sm:text-xs ${
                          done ? 'text-forest-900' : 'text-forest-900/40'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Action Buttons */}
            {(isSeller || isAdmin) && !['Delivered', 'Cancelled'].includes(order.status) && (
              <div className="mt-6 border-t border-forest-100 pt-5">
                <label className="label-text">Update Order Status (Optional Note)</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    className="input-field flex-1"
                    placeholder="e.g. Packed in crates, dispatched via local carrier..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {order.status === 'Pending' && (
                      <>
                        <button
                          disabled={updating}
                          onClick={() => handleStatusUpdate('Accepted')}
                          className="btn-primary py-2"
                        >
                          Accept Order
                        </button>
                        <button
                          disabled={updating}
                          onClick={() => handleStatusUpdate('Cancelled')}
                          className="btn-danger py-2"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {order.status === 'Accepted' && (
                      <button
                        disabled={updating}
                        onClick={() => handleStatusUpdate('Processing')}
                        className="btn-primary py-2"
                      >
                        Mark Processing
                      </button>
                    )}
                    {['Accepted', 'Processing'].includes(order.status) && (
                      <button
                        disabled={updating}
                        onClick={() => handleStatusUpdate('Shipped')}
                        className="btn-harvest py-2"
                      >
                        Mark Shipped
                      </button>
                    )}
                    {['Processing', 'Shipped'].includes(order.status) && (
                      <button
                        disabled={updating}
                        onClick={() => handleStatusUpdate('Delivered')}
                        className="btn-primary py-2"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {isBuyer && !isSeller && order.status === 'Pending' && (
              <div className="mt-5 border-t border-forest-100 pt-4">
                <button
                  disabled={updating}
                  onClick={() => handleStatusUpdate('Cancelled')}
                  className="btn-danger"
                >
                  Cancel Pending Order
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Items */}
            <div className="card p-6 lg:col-span-2">
              <h3 className="text-base font-bold text-forest-950">Ordered Items</h3>
              <div className="mt-4 divide-y divide-forest-50">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 py-3.5">
                    <img
                      src={resolveImageUrl(item.image, getProductFallbackImage())}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-forest-950">{item.name}</p>
                      <p className="text-xs text-forest-900/60">
                        {formatCurrency(item.price)} / {item.unit} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-bold text-forest-900">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-forest-100 pt-4 text-base font-extrabold text-forest-950">
                <span>Total Amount</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>

            {/* Shipping & Parties */}
            <div className="space-y-4">
              <div className="card p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-forest-950">
                  <MapPin className="h-4 w-4 text-forest-600" /> Delivery Address
                </h4>
                <div className="mt-2 text-xs leading-relaxed text-forest-900/75">
                  <p className="font-bold text-forest-950">{order.shippingAddress?.fullName}</p>
                  <p>{order.shippingAddress?.address}</p>
                  <p>
                    {[
                      order.shippingAddress?.village,
                      order.shippingAddress?.district,
                      order.shippingAddress?.state,
                    ]
                      .filter(Boolean)
                      .join(', ')}{' '}
                    — {order.shippingAddress?.pincode}
                  </p>
                  <p className="mt-1 font-semibold">Phone: {order.shippingAddress?.phone}</p>
                </div>
              </div>

              <div className="card p-5 text-xs text-forest-900/75">
                <p className="font-bold text-forest-950">Seller</p>
                <p className="mt-1">{order.seller?.organizationName || order.seller?.name}</p>
                <p>{order.seller?.phone}</p>
                <p className="mt-3 font-bold text-forest-950">Buyer</p>
                <p className="mt-1">{order.buyer?.organizationName || order.buyer?.name}</p>
                <p>{order.buyer?.phone}</p>
              </div>
            </div>
          </div>

          {/* Status History */}
          {order.statusHistory?.length > 0 && (
            <div className="card p-6">
              <h3 className="text-base font-bold text-forest-950">Order Timeline</h3>
              <div className="mt-4 space-y-3">
                {[...order.statusHistory].reverse().map((h, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest-600" />
                    <div>
                      <p className="font-bold text-forest-950">
                        {h.status}{' '}
                        <span className="font-normal text-forest-900/50">
                          • {formatDate(h.updatedAt)}
                        </span>
                      </p>
                      {h.note && <p className="text-forest-900/70">{h.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default OrderDetailPage;
