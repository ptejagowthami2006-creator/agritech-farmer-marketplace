import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  ShoppingBag,
  Store,
  Package,
  ClipboardList,
  Landmark,
  MessageSquareWarning,
  Mail,
  Clock,
  CheckCircle2,
  Ban,
  IndianRupee,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  OrderStatusBadge,
  LeaseStatusBadge,
  ComplaintStatusBadge,
} from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import api, { getErrorMessage } from '../../services/api';
import { ROLE_META, formatCurrency, formatDate } from '../../utils/constants';

const AdminDashboard = () => {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [charts, setCharts] = useState({ ordersByStatus: [], productsByCategory: [] });
  const [recentActivity, setRecentActivity] = useState({ users: [], orders: [], complaints: [] });

  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lands, setLands] = useState([]);
  const [leases, setLeases] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [contacts, setContacts] = useState([]);

  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [complaintNote, setComplaintNote] = useState({});

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, prodRes, ordRes, landRes, cmpRes, cntRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/products'),
        api.get('/admin/orders'),
        api.get('/admin/lands'),
        api.get('/complaints'),
        api.get('/admin/contacts'),
      ]);
      setStats(statsRes.data.stats || {});
      setCharts(statsRes.data.charts || { ordersByStatus: [], productsByCategory: [] });
      setRecentActivity(statsRes.data.recentActivity || { users: [], orders: [], complaints: [] });
      setUsers(usersRes.data.users || []);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
      setLands(landRes.data.lands || []);
      setLeases(landRes.data.leaseRequests || []);
      setComplaints(cmpRes.data.complaints || []);
      setContacts(cntRes.data.messages || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const handleToggleUser = async (id, current) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/status`, { isActive: !current });
      toast.success(data.message);
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleProductApproval = async (id, approvalStatus) => {
    try {
      const { data } = await api.patch(`/admin/products/${id}/approval`, { approvalStatus });
      toast.success(data.message);
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleLandApproval = async (id, approvalStatus) => {
    try {
      const { data } = await api.patch(`/admin/lands/${id}/approval`, { approvalStatus });
      toast.success(data.message);
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleUpdateComplaint = async (id, status) => {
    try {
      const { data } = await api.patch(`/complaints/${id}`, {
        status,
        adminRemarks: complaintNote[id] ?? '',
      });
      toast.success(data.message);
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkContactRead = async (id) => {
    try {
      await api.patch(`/admin/contacts/${id}/read`);
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const navItems = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'products', label: 'Product Moderation', icon: Package },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'lands', label: 'Land & Leases', icon: Landmark, badge: stats.pendingLeaseRequests },
    {
      id: 'complaints',
      label: 'Complaints',
      icon: MessageSquareWarning,
      badge: stats.openComplaints,
    },
    { id: 'contacts', label: 'Contact Inquiries', icon: Mail, badge: stats.unreadContacts },
  ];

  const maxCategoryCount = Math.max(1, ...charts.productsByCategory.map((c) => c.count));
  const maxOrderCount = Math.max(1, ...charts.ordersByStatus.map((o) => o.count));

  const filteredUsers =
    userRoleFilter === 'All' ? users : users.filter((u) => u.role === userRoleFilter);

  return (
    <DashboardLayout
      title="Administrator Control Center"
      subtitle="Live MongoDB statistics, user governance, listing moderation, order oversight, and complaint resolution."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {loading ? (
        <LoadingSpinner message="Aggregating live platform metrics..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Users} label="Total Users" value={stats.totalUsers || 0} />
                <StatCard
                  icon={Sprout}
                  label="Farmers"
                  value={stats.totalFarmers || 0}
                  accent="forest"
                />
                <StatCard
                  icon={ShoppingBag}
                  label="Customers"
                  value={stats.totalCustomers || 0}
                  accent="sky"
                />
                <StatCard
                  icon={Store}
                  label="Agri Businesses"
                  value={stats.totalBusinesses || 0}
                  subtitle={`${stats.totalGoshalas || 0} goshalas • ${stats.totalLandowners || 0} landowners`}
                  accent="harvest"
                />
                <StatCard
                  icon={Package}
                  label="Total Products"
                  value={stats.totalProducts || 0}
                  subtitle={`${stats.activeProducts || 0} active listings`}
                />
                <StatCard
                  icon={ClipboardList}
                  label="Total Orders"
                  value={stats.totalOrders || 0}
                  subtitle={`${stats.pendingOrders || 0} pending • ${stats.deliveredOrders || 0} delivered`}
                  accent="sky"
                />
                <StatCard
                  icon={Landmark}
                  label="Land Listings"
                  value={stats.totalLands || 0}
                  subtitle={`${stats.pendingLeaseRequests || 0} pending lease requests`}
                  accent="amber"
                />
                <StatCard
                  icon={IndianRupee}
                  label="Platform Order Value"
                  value={formatCurrency(stats.totalRevenue || 0)}
                  subtitle={`${stats.openComplaints || 0} open complaints`}
                  accent="purple"
                />
              </div>

              {/* Simple Visual Bar Charts */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <h3 className="text-base font-bold text-forest-950">Orders by Status</h3>
                  <div className="mt-4 space-y-3">
                    {charts.ordersByStatus.length === 0 ? (
                      <p className="text-sm text-forest-900/50">No order data yet.</p>
                    ) : (
                      charts.ordersByStatus.map((item) => (
                        <div key={item.status}>
                          <div className="mb-1 flex justify-between text-xs font-semibold">
                            <span className="text-forest-900">{item.status}</span>
                            <span className="text-forest-700">{item.count}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-cream-200">
                            <div
                              className="h-full rounded-full bg-forest-600 transition-all"
                              style={{ width: `${(item.count / maxOrderCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="card p-6">
                  <h3 className="text-base font-bold text-forest-950">Products by Category</h3>
                  <div className="mt-4 space-y-3">
                    {charts.productsByCategory.length === 0 ? (
                      <p className="text-sm text-forest-900/50">No products yet.</p>
                    ) : (
                      charts.productsByCategory.slice(0, 6).map((item) => (
                        <div key={item.category}>
                          <div className="mb-1 flex justify-between text-xs font-semibold">
                            <span className="text-forest-900">{item.category}</span>
                            <span className="text-harvest-700">{item.count}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-cream-200">
                            <div
                              className="h-full rounded-full bg-harvest-500 transition-all"
                              style={{ width: `${(item.count / maxCategoryCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <h3 className="mb-3 text-base font-bold text-forest-950">Latest Registered Users</h3>
                  <div className="divide-y divide-forest-50">
                    {recentActivity.users.map((u) => (
                      <div key={u._id} className="flex items-center justify-between py-2.5 text-sm">
                        <div>
                          <p className="font-bold text-forest-950">{u.name}</p>
                          <p className="text-xs text-forest-900/55">{u.email}</p>
                        </div>
                        <span className={`badge ${ROLE_META[u.role]?.color || 'bg-slate-100'}`}>
                          {ROLE_META[u.role]?.label || u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card p-6">
                  <h3 className="mb-3 text-base font-bold text-forest-950">Recent Orders</h3>
                  <div className="divide-y divide-forest-50">
                    {recentActivity.orders.map((o) => (
                      <div key={o._id} className="flex items-center justify-between py-2.5 text-sm">
                        <div>
                          <Link
                            to={`/orders/${o._id}`}
                            className="font-bold text-forest-950 hover:text-forest-700"
                          >
                            {o.orderNumber}
                          </Link>
                          <p className="text-xs text-forest-900/55">
                            {o.buyer?.name} → {o.seller?.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <OrderStatusBadge status={o.status} />
                          <p className="mt-0.5 text-xs font-bold">
                            {formatCurrency(o.totalAmount)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {['All', 'farmer', 'customer', 'business', 'goshala', 'landowner', 'admin'].map(
                  (r) => (
                    <button
                      key={r}
                      onClick={() => setUserRoleFilter(r)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                        userRoleFilter === r
                          ? 'bg-forest-700 text-white'
                          : 'border border-forest-200 bg-white text-forest-800'
                      }`}
                    >
                      {r}
                    </button>
                  )
                )}
              </div>
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-forest-100 bg-cream-50 text-xs font-bold uppercase text-forest-800/70">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-50">
                    {filteredUsers.map((u) => (
                      <tr key={u._id}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-forest-950">{u.name}</p>
                          <p className="text-xs text-forest-900/55">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge ${ROLE_META[u.role]?.color || ''}`}>
                            {ROLE_META[u.role]?.label || u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-forest-900/70">
                          {formatDate(u.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`badge ${
                              u.isActive ? 'bg-forest-100 text-forest-800' : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleToggleUser(u._id, u.isActive)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                u.isActive
                                  ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                                  : 'bg-forest-700 text-white hover:bg-forest-800'
                              }`}
                            >
                              {u.isActive ? (
                                <>
                                  <Ban className="h-3.5 w-3.5" /> Deactivate
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Activate
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-forest-100 bg-cream-50 text-xs font-bold uppercase text-forest-800/70">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Price / Stock</th>
                    <th className="px-4 py-3">Moderation</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-50">
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="px-4 py-3">
                        <Link
                          to={`/marketplace/${p._id}`}
                          className="font-bold text-forest-950 hover:text-forest-700"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-forest-900/55">{p.category}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold text-forest-900">{p.seller?.name}</p>
                        <p className="text-forest-900/50">{p.seller?.role}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {formatCurrency(p.price)} / {p.unit}
                        <p className="text-forest-900/55">Qty: {p.quantity}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge capitalize ${
                            p.approvalStatus === 'approved'
                              ? 'bg-forest-100 text-forest-800'
                              : p.approvalStatus === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          {p.approvalStatus !== 'approved' && (
                            <button
                              onClick={() => handleProductApproval(p._id, 'approved')}
                              className="btn-primary py-1 px-2.5 text-xs"
                            >
                              Approve
                            </button>
                          )}
                          {p.approvalStatus !== 'rejected' && (
                            <button
                              onClick={() => handleProductApproval(p._id, 'rejected')}
                              className="btn-danger py-1 px-2.5 text-xs"
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-forest-100 bg-cream-50 text-xs font-bold uppercase text-forest-800/70">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-50">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="px-4 py-3">
                        <Link
                          to={`/orders/${o._id}`}
                          className="font-bold text-forest-800 hover:underline"
                        >
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs">{o.buyer?.name}</td>
                      <td className="px-4 py-3 text-xs">{o.seller?.name}</td>
                      <td className="px-4 py-3 font-bold">{formatCurrency(o.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-forest-900/60">
                        {formatDate(o.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* LANDS & LEASES */}
          {activeTab === 'lands' && (
            <div className="space-y-6">
              <div className="card p-5">
                <h3 className="mb-3 text-base font-bold text-forest-950">All Land Listings</h3>
                <div className="divide-y divide-forest-50">
                  {lands.map((l) => (
                    <div key={l._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-bold text-forest-950">{l.title}</p>
                        <p className="text-xs text-forest-900/60">
                          {l.owner?.name} • {l.acreage} acres • {formatCurrency(l.rentalPrice)}/
                          {l.rentalPeriod}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`badge capitalize ${
                            l.approvalStatus === 'approved'
                              ? 'bg-forest-100 text-forest-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {l.approvalStatus}
                        </span>
                        {l.approvalStatus !== 'approved' ? (
                          <button
                            onClick={() => handleLandApproval(l._id, 'approved')}
                            className="btn-primary py-1 px-2.5 text-xs"
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            onClick={() => handleLandApproval(l._id, 'rejected')}
                            className="btn-danger py-1 px-2.5 text-xs"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="mb-3 text-base font-bold text-forest-950">Lease Requests</h3>
                <div className="divide-y divide-forest-50">
                  {leases.map((r) => (
                    <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-bold text-forest-950">{r.land?.title}</p>
                        <p className="text-xs text-forest-900/60">
                          {r.farmer?.name} → {r.owner?.name} • {r.durationValue} {r.durationUnit}(s)
                        </p>
                      </div>
                      <LeaseStatusBadge status={r.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* COMPLAINTS */}
          {activeTab === 'complaints' && (
            <div className="space-y-4">
              {complaints.map((c) => (
                <div key={c._id} className="card space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest-700">
                        {c.ticketNumber}
                      </span>
                      <span className="badge bg-cream-200 text-forest-900">{c.category}</span>
                      <span className="badge bg-forest-50 text-forest-700">{c.priority}</span>
                    </div>
                    <ComplaintStatusBadge status={c.status} />
                  </div>
                  <div>
                    <h4 className="font-bold text-forest-950">{c.subject}</h4>
                    <p className="mt-1 text-sm text-forest-900/75">{c.description}</p>
                    <p className="mt-1 text-xs text-forest-900/55">
                      Filed by {c.user?.name} ({c.user?.role}) on {formatDate(c.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 border-t border-forest-50 pt-3 sm:flex-row">
                    <input
                      className="input-field flex-1"
                      placeholder="Enter resolution remarks..."
                      defaultValue={c.adminRemarks}
                      onChange={(e) =>
                        setComplaintNote({ ...complaintNote, [c._id]: e.target.value })
                      }
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleUpdateComplaint(c._id, 'In Review')}
                        className="btn-secondary py-2 text-xs"
                      >
                        <Clock className="h-3.5 w-3.5" /> In Review
                      </button>
                      <button
                        onClick={() => handleUpdateComplaint(c._id, 'Resolved')}
                        className="btn-primary py-2 text-xs"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => handleUpdateComplaint(c._id, 'Closed')}
                        className="btn-secondary py-2 text-xs"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CONTACT INQUIRIES */}
          {activeTab === 'contacts' && (
            <div className="space-y-4">
              {contacts.length === 0 ? (
                <div className="card p-8 text-center text-sm text-forest-900/60">
                  No contact inquiries submitted yet.
                </div>
              ) : (
                contacts.map((m) => (
                  <div
                    key={m._id}
                    className={`card p-5 ${!m.isRead ? 'border-forest-300 bg-forest-50/40' : ''}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-forest-950">{m.subject}</h4>
                        <p className="text-xs text-forest-900/60">
                          {m.name} ({m.email}) • {formatDate(m.createdAt)}
                        </p>
                      </div>
                      {!m.isRead && (
                        <button
                          onClick={() => handleMarkContactRead(m._id)}
                          className="btn-secondary py-1 px-3 text-xs"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-forest-900/75">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
