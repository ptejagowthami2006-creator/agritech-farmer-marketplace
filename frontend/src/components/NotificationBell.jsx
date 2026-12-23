import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, Package, MapPin, AlertTriangle, Info, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import { formatRelativeTime } from '../utils/constants';

const typeIcons = {
  order: Package,
  lease: MapPin,
  complaint: AlertTriangle,
  offer: Tag,
  product: Package,
  system: Info,
};

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = async (notif) => {
    if (!notif.isRead) await markAsRead(notif._id);
    setOpen(false);
    if (notif.link) navigate(notif.link);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 bg-white text-forest-800 transition hover:bg-forest-50"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-harvest-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-fade-in absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-forest-100 bg-white shadow-elevated z-50 sm:w-96">
          <div className="flex items-center justify-between border-b border-forest-100 px-4 py-3">
            <h4 className="text-sm font-bold text-forest-950">Notifications</h4>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-forest-50">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-forest-900/50">
                You are all caught up!
              </div>
            ) : (
              notifications.map((n) => {
                const Icon = typeIcons[n.type] || Info;
                return (
                  <button
                    key={n._id}
                    onClick={() => handleSelect(n)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-cream-50 ${
                      !n.isRead ? 'bg-forest-50/50' : ''
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        !n.isRead ? 'bg-forest-100 text-forest-700' : 'bg-cream-100 text-forest-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-forest-950">{n.title}</p>
                        <span className="shrink-0 text-[10px] text-forest-900/50">
                          {formatRelativeTime(n.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-forest-900/70">{n.message}</p>
                    </div>
                    {!n.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-forest-600" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
