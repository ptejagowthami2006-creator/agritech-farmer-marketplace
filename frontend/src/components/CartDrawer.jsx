import { useState } from 'react';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../services/api';
import { formatCurrency, getProductFallbackImage, getDashboardPath } from '../utils/constants';

const CartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('cart'); // cart | checkout | success
  const [submitting, setSubmitting] = useState(false);
  const [orderSummary, setOrderSummary] = useState([]);
  const [shipping, setShipping] = useState({
    fullName: '',
    phone: '',
    address: '',
    village: '',
    district: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [buyerNotes, setBuyerNotes] = useState('');

  if (!isOpen) return null;

  const openCheckout = () => {
    if (!isAuthenticated) {
      setIsOpen(false);
      toast.info('Please log in to place your order.');
      navigate('/login');
      return;
    }
    if (user.role === 'landowner' || user.role === 'admin') {
      toast.error('Please use a Buyer, Farmer, Agri Business, or Goshala account to place orders.');
      return;
    }
    setShipping({
      fullName: user.organizationName || user.name || '',
      phone: user.phone || '',
      address: user.location?.address || '',
      village: user.location?.village || '',
      district: user.location?.district || '',
      state: user.location?.state || '',
      pincode: user.location?.pincode || '',
    });
    setStep('checkout');
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => setStep('cart'), 200);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: shipping,
        paymentMethod,
        buyerNotes,
      };
      const { data } = await api.post('/orders', payload);
      setOrderSummary(data.orders || [data.order]);
      clearCart();
      setStep('success');
      toast.success(data.message || 'Order placed successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={handleClose} />
      <aside className="animate-fade-in relative flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-forest-100 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-forest-950">
                {step === 'cart' ? 'Your Produce Cart' : step === 'checkout' ? 'Checkout Details' : 'Order Confirmed'}
              </h3>
              <p className="text-xs text-forest-900/50">
                {step === 'cart'
                  ? `${items.length} item${items.length === 1 ? '' : 's'} selected`
                  : step === 'checkout'
                  ? 'Direct from farm to your doorstep'
                  : 'Thank you for supporting farmers'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 text-forest-700 transition hover:bg-forest-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' && (
            items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-100/70 text-forest-600">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <p className="mt-4 text-base font-bold text-forest-950">Your cart is empty</p>
                <p className="mt-1 text-sm text-forest-900/60">
                  Browse fresh produce directly from verified farmers.
                </p>
                <button
                  onClick={() => {
                    handleClose();
                    navigate('/marketplace');
                  }}
                  className="btn-primary mt-5"
                >
                  Explore Marketplace
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.productId} className="card flex gap-3 p-3">
                    <img
                      src={resolveImageUrl(item.image, getProductFallbackImage(item.category))}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="truncate text-sm font-bold text-forest-950">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="text-rose-500 transition hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-forest-800/60">
                          {formatCurrency(item.price)} / {item.unit} • {item.sellerName}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-lg border border-forest-200 bg-cream-50 p-0.5">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="rounded p-1 text-forest-800 hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="rounded p-1 text-forest-800 hover:bg-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-forest-900">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="label-text">Full Name / Business Name</label>
                <input
                  required
                  className="input-field"
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Contact Phone</label>
                <input
                  required
                  className="input-field"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Street Address / Market Yard</label>
                <input
                  required
                  className="input-field"
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">District</label>
                  <input
                    required
                    className="input-field"
                    value={shipping.district}
                    onChange={(e) => setShipping({ ...shipping, district: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">State</label>
                  <input
                    required
                    className="input-field"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Village / Town</label>
                  <input
                    className="input-field"
                    value={shipping.village}
                    onChange={(e) => setShipping({ ...shipping, village: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Pincode</label>
                  <input
                    required
                    className="input-field"
                    value={shipping.pincode}
                    onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Payment Method</label>
                <select
                  className="input-field"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="UPI">UPI Transfer</option>
                  <option value="Bank Transfer">Direct Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="label-text">Delivery Notes (Optional)</label>
                <textarea
                  rows={2}
                  className="input-field"
                  placeholder="Preferred delivery window or packaging instructions..."
                  value={buyerNotes}
                  onChange={(e) => setBuyerNotes(e.target.value)}
                />
              </div>
            </form>
          )}

          {step === 'success' && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h4 className="mt-4 font-display text-2xl font-bold text-forest-950">Order Placed!</h4>
              <p className="mt-2 max-w-xs text-sm text-forest-900/70">
                Your order has been sent directly to the seller(s) for confirmation.
              </p>
              <div className="mt-5 w-full space-y-2 rounded-2xl border border-forest-100 bg-white p-4 text-left text-xs">
                {orderSummary.map((o) => (
                  <div key={o._id} className="flex items-center justify-between">
                    <span className="font-bold text-forest-900">{o.orderNumber}</span>
                    <span className="font-semibold text-forest-700">{formatCurrency(o.totalAmount)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  handleClose();
                  navigate(`${getDashboardPath(user?.role)}?tab=orders`);
                }}
                className="btn-primary mt-6 w-full"
              >
                Track My Orders
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {step !== 'success' && items.length > 0 && (
          <div className="border-t border-forest-100 bg-white p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-forest-900/70">Estimated Total</span>
              <span className="text-xl font-extrabold text-forest-950">{formatCurrency(totalAmount)}</span>
            </div>
            {step === 'cart' ? (
              <button onClick={openCheckout} className="btn-primary w-full py-3">
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="btn-secondary flex-1 py-3"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="btn-primary flex-[2] py-3"
                >
                  {submitting ? 'Placing Order...' : 'Confirm Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
