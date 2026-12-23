import {
  ORDER_STATUS_STYLES,
  LEASE_STATUS_STYLES,
  COMPLAINT_STATUS_STYLES,
} from '../utils/constants';

export const OrderStatusBadge = ({ status }) => (
  <span
    className={`badge border ${
      ORDER_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
    }`}
  >
    {status}
  </span>
);

export const LeaseStatusBadge = ({ status }) => (
  <span className={`badge ${LEASE_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'}`}>
    {status}
  </span>
);

export const ComplaintStatusBadge = ({ status }) => (
  <span className={`badge ${COMPLAINT_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'}`}>
    {status}
  </span>
);
