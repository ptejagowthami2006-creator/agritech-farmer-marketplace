import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  Compass,
  Package,
  Clock,
  CheckCircle2,
  Wallet,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import ProductCard from '../../components/ProductCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { getErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/constants';

const BuyerDashboard = ({ isBusiness = false }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordRes, offRes] = await Promise.all([
        api.get('/orders/my-orders'),
        api.get('/products?offersOnly=true&limit=6'),
      ]);
      setOrders(ordRes.data.orders || []);
      setOffers(offRes.data.products || []);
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

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this pending order?')) return;
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by buyer',
      });
      toast.success('Order cancelled.');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const filteredOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  const activeCount = orders.filter((o) =>
    ['Pending', 'Accepted', 'Processing', 'Shipped'].includes(o.status)
  ).length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag, badge: activeCount },
    { id: 'offers', label: 'Daily & Weekly Offers', icon: Tag },
    { label: 'Explore Marketplace', icon: Compass, to: '/marketplace' },
  ];

  return (
    <DashboardLayout
      title={
        isBusiness
          ? `${user?.organizationName || user?.name}`
          : `Welcome, ${user?.name}`
      }
      subtitle={
        isBusiness
          ? 'Source bulk farm-fresh produce, monitor weekly deals, and track wholesale orders.'
          : 'Browse directly from farmers, grab special offers, and track every order live.'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {loading ? (
        <LoadingSpinner message="Loading your dashboard..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Package} label="Total Orders" value={orders.length} />
                <StatCard
                  icon={Clock}
                  label="In Progress"
                  value={activeCount}
                  accent="sky"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Delivered"
                  value={deliveredCount}
                  accent="forest"
                />
                <StatCard
                  icon={Wallet}
                  label={isBusiness ? 'Total Procurement' : 'Total Spent'}
                  value={formatCurrency(totalSpent)}
                  accent="harvest"
                />
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-forest-950">Recent Orders</h3>
                  <button
                    onClick={() => handleTabChange('orders')}
                    className="text-xs font-semibold text-forest-700 hover:underline"
                  >
                    View all orders
                  </button>
                </div>
                {orders.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-forest-900/60">
                      You have not placed any orders yet.
                    </p>
                    <Link to="/marketplace" className="btn-primary mt-4">
                      Browse Marketplace
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-forest-50">
                    {orders.slice(0, 4).map((o) => (
                      <div key={o._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <Link
                            to={`/orders/${o._id}`}
                            className="text-sm font-bold text-forest-950 hover:text-forest-700"
                          >
                            {o.orderNumber}
                          </Link>
                          <p className="text-xs text-forest-900/60">
                            {o.seller?.organizationName || o.seller?.name} • {formatDate(o.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <OrderStatusBadge status={o.status} />
                          <span className="text-sm font-bold text-forest-950">
                            {formatCurrency(o.totalAmount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {offers.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-forest-950">
                      Hot Daily & Weekly Offers
                    </h3>
                    <Link to="/marketplace?offersOnly=true" className="text-xs font-bold text-forest-700 hover:underline">
                      See all offers
                    </Link>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {offers.slice(0, 3).map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {['All', 'Pending', 'Accepted', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        statusFilter === st
                          ? 'bg-forest-700 text-white'
                          : 'border border-forest-200 bg-white text-forest-800 hover:bg-forest-50'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders found"
                  description="Try a different status filter or explore fresh farm listings."
                  action={
                    <Link to="/marketplace" className="btn-primary">
                      Shop Now
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((o) => (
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
                            From: {o.seller?.organizationName || o.seller?.name} •{' '}
                            {formatDate(o.createdAt)}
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
                        <div className="flex gap-2">
                          {o.status === 'Pending' && (
                            <button
                              onClick={() => handleCancelOrder(o._id)}
                              className="btn-secondary py-1.5 px-3 text-xs text-rose-600 hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          )}
                          <Link to={`/orders/${o._id}`} className="btn-primary py-1.5 px-3 text-xs">
                            Track Order
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'offers' && (
            <div>
              {offers.length === 0 ? (
                <EmptyState
                  icon={Tag}
                  title="No active special offers right now"
                  description="Check back soon for fresh daily and weekly farmer discounts."
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {offers.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default BuyerDashboard;
