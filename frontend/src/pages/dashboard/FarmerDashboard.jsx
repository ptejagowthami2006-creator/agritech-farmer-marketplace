import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ClipboardList,
  ShoppingBag,
  Landmark,
  Plus,
  Pencil,
  Trash2,
  Tag,
  AlertTriangle,
  CheckCircle2,
  X,
  Upload,
  Eye,
  Compass,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { OrderStatusBadge, LeaseStatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { resolveImageUrl, getErrorMessage } from '../../services/api';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
  formatCurrency,
  formatDate,
  formatLocation,
  getProductFallbackImage,
} from '../../utils/constants';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  category: 'Vegetables',
  price: '',
  unit: 'kg',
  quantity: '',
  lowStockThreshold: 10,
  village: '',
  district: '',
  state: '',
  tags: '',
  isAvailable: true,
  offerIsActive: false,
  offerType: 'daily',
  offerDiscountPercent: 10,
  offerLabel: '',
  offerValidUntil: '',
};

const FarmerDashboard = ({ isGoshala = false }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [productStats, setProductStats] = useState({
    total: 0,
    available: 0,
    unavailable: 0,
    lowStock: 0,
    activeOffers: 0,
  });
  const [incomingOrders, setIncomingOrders] = useState([]);
  const [myPurchases, setMyPurchases] = useState([]);
  const [leaseRequests, setLeaseRequests] = useState([]);
  const [inventoryFilter, setInventoryFilter] = useState('all');

  // Product modal state
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [retainedImages, setRetainedImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, incRes, buyRes, leaseRes] = await Promise.all([
        api.get('/products/my-listings'),
        api.get('/orders/incoming'),
        api.get('/orders/my-orders'),
        api.get('/leases/my-requests'),
      ]);
      setProducts(prodRes.data.products || []);
      setProductStats(prodRes.data.stats || {});
      setIncomingOrders(incRes.data.orders || []);
      setMyPurchases(buyRes.data.orders || []);
      setLeaseRequests(leaseRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_PRODUCT,
      category: isGoshala ? 'Dairy & Goshala' : 'Vegetables',
      village: user?.location?.village || '',
      district: user?.location?.district || '',
      state: user?.location?.state || '',
    });
    setSelectedFiles([]);
    setRetainedImages([]);
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price,
      unit: p.unit,
      quantity: p.quantity,
      lowStockThreshold: p.lowStockThreshold ?? 10,
      village: p.location?.village || '',
      district: p.location?.district || '',
      state: p.location?.state || '',
      tags: (p.tags || []).join(', '),
      isAvailable: p.isAvailable,
      offerIsActive: Boolean(p.specialOffer?.isActive),
      offerType: p.specialOffer?.type || 'daily',
      offerDiscountPercent: p.specialOffer?.discountPercent || 10,
      offerLabel: p.specialOffer?.label || '',
      offerValidUntil: p.specialOffer?.validUntil
        ? new Date(p.specialOffer.validUntil).toISOString().slice(0, 10)
        : '',
    });
    setRetainedImages(p.images || []);
    setSelectedFiles([]);
    setShowModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('unit', form.unit);
      fd.append('quantity', form.quantity);
      fd.append('lowStockThreshold', form.lowStockThreshold);
      fd.append('isAvailable', form.isAvailable);
      fd.append('tags', form.tags);
      fd.append(
        'location',
        JSON.stringify({ village: form.village, district: form.district, state: form.state })
      );
      fd.append(
        'specialOffer',
        JSON.stringify({
          isActive: form.offerIsActive,
          type: form.offerType,
          discountPercent: Number(form.offerDiscountPercent) || 0,
          label: form.offerLabel,
          validUntil: form.offerValidUntil || null,
        })
      );
      if (editingProduct) {
        fd.append('retainedImages', JSON.stringify(retainedImages));
      }
      selectedFiles.forEach((file) => fd.append('images', file));

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product listed on the marketplace!');
      }
      setShowModal(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product listing permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleQuickInventory = async (id, patch) => {
    try {
      await api.patch(`/products/${id}/inventory`, patch);
      toast.success('Inventory updated.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(data.message);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCancelLease = async (leaseId) => {
    try {
      await api.patch(`/leases/${leaseId}/cancel`);
      toast.success('Lease request cancelled.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const pendingOrdersCount = incomingOrders.filter((o) => o.status === 'Pending').length;
  const totalSalesRevenue = incomingOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: isGoshala ? 'Goshala Products' : 'My Products', icon: Package },
    {
      id: 'inventory',
      label: 'Inventory & Offers',
      icon: Boxes,
      badge: productStats.lowStock,
    },
    {
      id: 'orders',
      label: 'Incoming Orders',
      icon: ClipboardList,
      badge: pendingOrdersCount,
    },
    { id: 'purchases', label: isGoshala ? 'Fodder & Purchases' : 'My Purchases', icon: ShoppingBag },
    { id: 'leases', label: 'Lease Requests', icon: Landmark },
    { label: 'Explore Marketplace', icon: Compass, to: '/marketplace' },
    { label: 'Browse Farmland', icon: Landmark, to: '/land-leasing' },
  ];

  const filteredInventory = products.filter((p) => {
    if (inventoryFilter === 'low') return p.quantity > 0 && p.quantity <= p.lowStockThreshold;
    if (inventoryFilter === 'unavailable') return !p.isAvailable || p.quantity === 0;
    if (inventoryFilter === 'offers') return p.specialOffer?.isActive;
    return true;
  });

  return (
    <DashboardLayout
      title={
        isGoshala
          ? `Welcome, ${user?.organizationName || user?.name}`
          : `Welcome, ${user?.name}`
      }
      subtitle={
        isGoshala
          ? 'Manage A2 dairy & vermicompost listings, source green fodder, and track land leases.'
          : 'Manage your agricultural listings, track inventory, fulfill buyer orders, and request farmland leases.'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {loading ? (
        <LoadingSpinner message="Loading your dashboard..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={Package}
                  label="Total Listings"
                  value={productStats.total || 0}
                  subtitle={`${productStats.available || 0} available now`}
                />
                <StatCard
                  icon={AlertTriangle}
                  label="Low Stock Alerts"
                  value={productStats.lowStock || 0}
                  subtitle="Items below threshold"
                  accent="amber"
                />
                <StatCard
                  icon={ClipboardList}
                  label="Incoming Orders"
                  value={incomingOrders.length}
                  subtitle={`${pendingOrdersCount} pending confirmation`}
                  accent="sky"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Order Revenue"
                  value={formatCurrency(totalSalesRevenue)}
                  subtitle={`${productStats.activeOffers || 0} active offers`}
                  accent="harvest"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-forest-950">Recent Incoming Orders</h3>
                    <button
                      onClick={() => handleTabChange('orders')}
                      className="text-xs font-semibold text-forest-700 hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  {incomingOrders.length === 0 ? (
                    <p className="text-sm text-forest-900/55">No orders received yet.</p>
                  ) : (
                    <div className="divide-y divide-forest-50">
                      {incomingOrders.slice(0, 4).map((o) => (
                        <div key={o._id} className="flex items-center justify-between py-3">
                          <div>
                            <Link
                              to={`/orders/${o._id}`}
                              className="text-sm font-bold text-forest-950 hover:text-forest-700"
                            >
                              {o.orderNumber}
                            </Link>
                            <p className="text-xs text-forest-900/60">
                              {o.buyer?.organizationName || o.buyer?.name} •{' '}
                              {formatDate(o.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <OrderStatusBadge status={o.status} />
                            <p className="mt-1 text-xs font-bold text-forest-900">
                              {formatCurrency(o.totalAmount)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-forest-950">Low Stock & Actions</h3>
                    <button onClick={openCreateModal} className="btn-primary py-1.5 px-3 text-xs">
                      <Plus className="h-3.5 w-3.5" /> Add Product
                    </button>
                  </div>
                  {products.filter((p) => p.quantity <= p.lowStockThreshold).length === 0 ? (
                    <p className="text-sm text-forest-900/55">
                      All products are well stocked! Keep your listings updated with fresh harvest photos.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {products
                        .filter((p) => p.quantity <= p.lowStockThreshold)
                        .slice(0, 4)
                        .map((p) => (
                          <div
                            key={p._id}
                            className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5"
                          >
                            <div>
                              <p className="text-sm font-bold text-forest-950">{p.name}</p>
                              <p className="text-xs text-amber-800">
                                {p.quantity} {p.unit} remaining (threshold {p.lowStockThreshold})
                              </p>
                            </div>
                            <button
                              onClick={() => handleTabChange('inventory')}
                              className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-forest-800 shadow-sm hover:bg-forest-50"
                            >
                              Restock
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MY PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-forest-900/70">
                  Showing {products.length} listed product{products.length === 1 ? '' : 's'}
                </p>
                <button onClick={openCreateModal} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add New Product
                </button>
              </div>

              {products.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No products listed yet"
                  description="Start selling directly to customers and agricultural businesses by adding your first product."
                  action={
                    <button onClick={openCreateModal} className="btn-primary">
                      <Plus className="h-4 w-4" /> Add Your First Product
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((p) => {
                    const isLow = p.quantity > 0 && p.quantity <= p.lowStockThreshold;
                    return (
                      <div key={p._id} className="card flex flex-col overflow-hidden">
                        <div className="relative h-44 bg-cream-100">
                          <img
                            src={resolveImageUrl(p.images?.[0], getProductFallbackImage(p.category))}
                            alt={p.name}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = getProductFallbackImage(p.category);
                            }}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            <span
                              className={`badge ${
                                p.isAvailable && p.quantity > 0
                                  ? 'bg-forest-700 text-white'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {p.isAvailable && p.quantity > 0 ? 'Available' : 'Unavailable'}
                            </span>
                            {p.specialOffer?.isActive && (
                              <span className="badge bg-harvest-500 text-white">
                                <Tag className="h-3 w-3" /> {p.specialOffer.discountPercent}% OFF
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-forest-950">{p.name}</h4>
                            <span className="text-xs font-semibold text-forest-700">
                              {p.category}
                            </span>
                          </div>
                          <p className="mt-1 text-lg font-extrabold text-forest-900">
                            {formatCurrency(p.price)}
                            <span className="text-xs font-medium text-forest-800/60">
                              {' '}
                              / {p.unit}
                            </span>
                          </p>
                          <p
                            className={`mt-1 text-xs font-medium ${
                              isLow ? 'text-amber-700' : 'text-forest-900/60'
                            }`}
                          >
                            Stock: {p.quantity} {p.unit} {isLow && '(Low Stock)'}
                          </p>
                          <div className="mt-auto flex items-center gap-2 pt-4">
                            <button
                              onClick={() => openEditModal(p)}
                              className="btn-secondary flex-1 py-1.5 text-xs"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <Link
                              to={`/marketplace/${p._id}`}
                              className="btn-secondary py-1.5 px-3 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              onClick={() => handleDeleteProduct(p._id)}
                              className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INVENTORY & SPECIAL OFFERS */}
          {activeTab === 'inventory' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `All (${productStats.total || 0})` },
                  { id: 'low', label: `Low Stock (${productStats.lowStock || 0})` },
                  { id: 'unavailable', label: `Unavailable (${productStats.unavailable || 0})` },
                  { id: 'offers', label: `Special Offers (${productStats.activeOffers || 0})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setInventoryFilter(f.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      inventoryFilter === f.id
                        ? 'bg-forest-700 text-white'
                        : 'border border-forest-200 bg-white text-forest-800 hover:bg-forest-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="card overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-forest-100 bg-cream-50 text-xs font-bold uppercase tracking-wider text-forest-800/70">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Price / Unit</th>
                      <th className="px-4 py-3">Stock Qty</th>
                      <th className="px-4 py-3">Special Offer</th>
                      <th className="px-4 py-3">Availability</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-50">
                    {filteredInventory.map((p) => {
                      const isLow = p.quantity > 0 && p.quantity <= p.lowStockThreshold;
                      return (
                        <tr key={p._id} className="hover:bg-cream-50/50">
                          <td className="px-4 py-3">
                            <p className="font-bold text-forest-950">{p.name}</p>
                            <p className="text-xs text-forest-900/55">{p.category}</p>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">
                                {formatCurrency(p.price)} / {p.unit}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                defaultValue={p.quantity}
                                onBlur={(e) => {
                                  const val = Number(e.target.value);
                                  if (val !== p.quantity) {
                                    handleQuickInventory(p._id, {
                                      quantity: val,
                                      isAvailable: val > 0 ? true : false,
                                    });
                                  }
                                }}
                                className={`w-20 rounded-lg border px-2 py-1 text-xs font-bold ${
                                  isLow
                                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                                    : 'border-forest-200'
                                }`}
                              />
                              <span className="text-xs text-forest-900/60">{p.unit}</span>
                              {isLow && (
                                <span className="badge bg-amber-100 text-amber-800">Low</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {p.specialOffer?.isActive ? (
                              <span className="badge bg-harvest-100 text-harvest-800">
                                {p.specialOffer.type}: {p.specialOffer.discountPercent}% off
                              </span>
                            ) : (
                              <span className="text-xs text-forest-900/40">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                handleQuickInventory(p._id, { isAvailable: !p.isAvailable })
                              }
                              className={`badge cursor-pointer ${
                                p.isAvailable
                                  ? 'bg-forest-100 text-forest-800'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {p.isAvailable ? 'Available' : 'Unavailable'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => openEditModal(p)}
                              className="text-xs font-bold text-forest-700 hover:underline"
                            >
                              Edit Offer / Price
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INCOMING ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {incomingOrders.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No incoming orders yet"
                  description="When buyers order your products, they will appear here for confirmation and dispatch."
                />
              ) : (
                incomingOrders.map((o) => (
                  <div key={o._id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-50 pb-3">
                      <div>
                        <Link
                          to={`/orders/${o._id}`}
                          className="text-base font-bold text-forest-950 hover:text-forest-700"
                        >
                          {o.orderNumber}
                        </Link>
                        <p className="text-xs text-forest-900/60">
                          Buyer: <strong>{o.buyer?.organizationName || o.buyer?.name}</strong> (
                          {o.buyer?.role}) • {formatDate(o.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <OrderStatusBadge status={o.status} />
                        <span className="text-base font-extrabold text-forest-950">
                          {formatCurrency(o.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-forest-900/75">
                        {o.items.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {o.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleOrderStatus(o._id, 'Accepted')}
                              className="btn-primary py-1.5 px-3 text-xs"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleOrderStatus(o._id, 'Cancelled')}
                              className="btn-danger py-1.5 px-3 text-xs"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {o.status === 'Accepted' && (
                          <button
                            onClick={() => handleOrderStatus(o._id, 'Processing')}
                            className="btn-primary py-1.5 px-3 text-xs"
                          >
                            Start Processing
                          </button>
                        )}
                        {['Accepted', 'Processing'].includes(o.status) && (
                          <button
                            onClick={() => handleOrderStatus(o._id, 'Shipped')}
                            className="btn-harvest py-1.5 px-3 text-xs"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {o.status === 'Shipped' && (
                          <button
                            onClick={() => handleOrderStatus(o._id, 'Delivered')}
                            className="btn-primary py-1.5 px-3 text-xs"
                          >
                            Mark Delivered
                          </button>
                        )}
                        <Link to={`/orders/${o._id}`} className="btn-secondary py-1.5 px-3 text-xs">
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MY PURCHASES */}
          {activeTab === 'purchases' && (
            <div className="space-y-4">
              {myPurchases.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No purchases placed yet"
                  description={
                    isGoshala
                      ? 'Browse fresh green fodder and grains directly from local farmers.'
                      : 'Browse seeds, fertilizers, or produce from other farmers.'
                  }
                  action={
                    <Link to="/marketplace" className="btn-primary">
                      Explore Marketplace
                    </Link>
                  }
                />
              ) : (
                myPurchases.map((o) => (
                  <div key={o._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <Link
                        to={`/orders/${o._id}`}
                        className="font-bold text-forest-950 hover:text-forest-700"
                      >
                        {o.orderNumber}
                      </Link>
                      <p className="text-xs text-forest-900/60">
                        Seller: {o.seller?.organizationName || o.seller?.name} •{' '}
                        {formatDate(o.createdAt)}
                      </p>
                      <p className="mt-1 text-xs text-forest-800/80">
                        {o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={o.status} />
                      <span className="font-bold text-forest-950">
                        {formatCurrency(o.totalAmount)}
                      </span>
                      <Link to={`/orders/${o._id}`} className="btn-secondary py-1.5 px-3 text-xs">
                        Track
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* LEASE REQUESTS */}
          {activeTab === 'leases' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Link to="/land-leasing" className="btn-primary">
                  <Landmark className="h-4 w-4" /> Browse Available Farmland
                </Link>
              </div>
              {leaseRequests.length === 0 ? (
                <EmptyState
                  icon={Landmark}
                  title="No lease requests submitted"
                  description="Explore verified agricultural plots available for seasonal or annual leasing."
                />
              ) : (
                leaseRequests.map((req) => (
                  <div key={req._id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-forest-950">{req.land?.title}</h4>
                        <p className="text-xs text-forest-900/60">
                          {formatLocation(req.land?.location)} • {req.land?.acreage} Acres • Owner:{' '}
                          {req.owner?.name}
                        </p>
                      </div>
                      <LeaseStatusBadge status={req.status} />
                    </div>
                    <div className="mt-3 grid gap-2 text-xs text-forest-900/75 sm:grid-cols-3">
                      <p>
                        <strong>Duration:</strong> {req.durationValue} {req.durationUnit}(s)
                      </p>
                      <p>
                        <strong>Proposed Rent:</strong> {formatCurrency(req.proposedPrice)}
                      </p>
                      <p>
                        <strong>Start Date:</strong> {formatDate(req.startDate)}
                      </p>
                    </div>
                    <p className="mt-2 text-xs text-forest-900/75">
                      <strong>Intended Use:</strong> {req.intendedUse}
                    </p>
                    {req.ownerResponse && (
                      <div className="mt-3 rounded-xl bg-forest-50 p-3 text-xs text-forest-900">
                        <strong>Landowner Response:</strong> {req.ownerResponse}
                      </div>
                    )}
                    {req.status === 'Pending' && (
                      <button
                        onClick={() => handleCancelLease(req._id)}
                        className="btn-secondary mt-3 py-1.5 px-3 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-forest-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-forest-950">
                {editingProduct ? 'Edit Product Listing' : 'Add New Agricultural Product'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-text">Product Name</label>
                  <input
                    required
                    className="input-field"
                    placeholder="e.g. Organic Red Tomatoes"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Description</label>
                  <textarea
                    required
                    rows={3}
                    className="input-field"
                    placeholder="Freshness, cultivation method, harvest date, packaging details..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Category</label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {PRODUCT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label-text">Price (₹)</label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-field"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label-text">Unit</label>
                    <select
                      className="input-field"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    >
                      {PRODUCT_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label-text">Available Quantity</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Low Stock Alert Threshold</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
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
                  <label className="label-text">Tags (comma separated)</label>
                  <input
                    className="input-field"
                    placeholder="organic, fresh, wholesale"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>
              </div>

              {/* Images */}
              <div className="rounded-xl border border-dashed border-forest-300 bg-cream-50 p-4">
                <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-forest-800">
                  <Upload className="h-4 w-4 text-forest-600" /> Upload Product Images (up to 5)
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files || []).slice(0, 5))}
                    className="hidden"
                  />
                </label>
                {selectedFiles.length > 0 && (
                  <p className="mt-2 text-center text-xs text-forest-700">
                    {selectedFiles.length} new image(s) selected
                  </p>
                )}
                {retainedImages.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {retainedImages.map((img, i) => (
                      <div key={img + i} className="relative h-14 w-14 overflow-hidden rounded-lg">
                        <img
                          src={resolveImageUrl(img)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setRetainedImages((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="absolute right-0.5 top-0.5 rounded-full bg-rose-600 p-0.5 text-white"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Special Offer */}
              <div className="rounded-xl border border-harvest-200 bg-harvest-50/70 p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-harvest-900">
                  <input
                    type="checkbox"
                    checked={form.offerIsActive}
                    onChange={(e) => setForm({ ...form, offerIsActive: e.target.checked })}
                    className="h-4 w-4 rounded border-harvest-400 text-harvest-600"
                  />
                  <Tag className="h-4 w-4" /> Enable Daily / Weekly Special Offer
                </label>
                {form.offerIsActive && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Offer Type</label>
                      <select
                        className="input-field"
                        value={form.offerType}
                        onChange={(e) => setForm({ ...form, offerType: e.target.value })}
                      >
                        <option value="daily">Daily Special</option>
                        <option value="weekly">Weekly Deal</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-text">Discount %</label>
                      <input
                        type="number"
                        min="1"
                        max="90"
                        className="input-field"
                        value={form.offerDiscountPercent}
                        onChange={(e) =>
                          setForm({ ...form, offerDiscountPercent: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="label-text">Offer Label</label>
                      <input
                        className="input-field"
                        placeholder="e.g. Morning Harvest Deal"
                        value={form.offerLabel}
                        onChange={(e) => setForm({ ...form, offerLabel: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label-text">Valid Until</label>
                      <input
                        type="date"
                        className="input-field"
                        value={form.offerValidUntil}
                        onChange={(e) => setForm({ ...form, offerValidUntil: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-forest-900">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded border-forest-300 text-forest-700"
                />
                Mark product as immediately available on marketplace
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default FarmerDashboard;
