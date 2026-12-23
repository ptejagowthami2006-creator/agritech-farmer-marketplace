import { useEffect, useState } from 'react';
import { ArrowLeft, Send, MessageSquareWarning } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { ComplaintStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../services/api';
import { COMPLAINT_CATEGORIES, formatDate, getDashboardPath } from '../utils/constants';

const ComplaintsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category: 'Order & Delivery',
    priority: 'Medium',
    subject: '',
    description: '',
  });

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints/my-complaints');
      setComplaints(data.complaints || []);
    } catch {
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/complaints', form);
      toast.success(data.message);
      setForm({ category: 'Order & Delivery', priority: 'Medium', subject: '', description: '' });
      loadComplaints();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Complaints & Support"
      subtitle="Report product quality, delivery, payment, or leasing concerns directly to administrators."
      navItems={[{ label: 'Back to Dashboard', icon: ArrowLeft, to: getDashboardPath(user?.role) }]}
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-forest-950">Submit a Complaint</h3>
          <div>
            <label className="label-text">Category</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Priority</label>
            <select
              className="input-field"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div>
            <label className="label-text">Subject</label>
            <input
              required
              className="input-field"
              placeholder="Brief summary of the issue"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">Detailed Description</label>
            <textarea
              required
              minLength={10}
              rows={4}
              className="input-field"
              placeholder="Include order ID, listing name, or dates to help us resolve it quickly..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-3">
          <h3 className="text-lg font-bold text-forest-950">Your Submitted Tickets</h3>
          {loading ? (
            <LoadingSpinner message="Loading your complaints..." />
          ) : complaints.length === 0 ? (
            <EmptyState
              icon={MessageSquareWarning}
              title="No complaints submitted"
              description="Everything running smoothly! If you ever face an issue, submit a ticket here."
            />
          ) : (
            complaints.map((c) => (
              <div key={c._id} className="card p-5">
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
                <h4 className="mt-2.5 text-base font-bold text-forest-950">{c.subject}</h4>
                <p className="mt-1 text-sm text-forest-900/70">{c.description}</p>
                <p className="mt-2 text-[11px] text-forest-900/50">
                  Submitted on {formatDate(c.createdAt)}
                </p>
                {c.adminRemarks && (
                  <div className="mt-3 rounded-xl border border-forest-200 bg-forest-50 p-3 text-xs text-forest-900">
                    <strong className="text-forest-800">Administrator Remarks:</strong>{' '}
                    {c.adminRemarks}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ComplaintsPage;
