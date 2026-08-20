import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, DollarSign, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NotificationItem {
  id: string;
  type: 'approval' | 'payout' | 'policy' | 'system';
  title: string;
  description: string;
  timeAgo: string;
  read: boolean;
  link: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    type: 'payout',
    title: 'ACH Batch Disbursed',
    description: 'Report REP-2026-08A ($73.96) was paid via direct deposit ACH batch #901.',
    timeAgo: '15m ago',
    read: false,
    link: '/app/submissions/rep-1001',
  },
  {
    id: 'n-2',
    type: 'approval',
    title: 'Manager Approval Granted',
    description: 'Report REP-2026-08B ($59.63) was approved by Jordan Taylor and routed to Finance.',
    timeAgo: '2h ago',
    read: false,
    link: '/app/submissions/rep-1002',
  },
  {
    id: 'n-3',
    type: 'policy',
    title: 'Weekend Travel Acknowledged',
    description: 'Trip #trip-104 weekend anomaly flag was cleared with valid work order.',
    timeAgo: '1d ago',
    read: true,
    link: '/app/trips/trip-104',
  },
];

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'payout':
        return <DollarSign className="w-4 h-4 text-emerald-600" />;
      case 'approval':
        return <CheckCircle className="w-4 h-4 text-indigo-600" />;
      case 'policy':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-sm text-slate-900">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No notifications</div>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n.id}
                  to={n.link}
                  onClick={() => {
                    setNotifications((prev) =>
                      prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                    );
                    setIsOpen(false);
                  }}
                  className={`flex items-start gap-3 p-3.5 hover:bg-slate-50 transition ${
                    !n.read ? 'bg-indigo-50/20' : ''
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-900 truncate">{n.title}</p>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-1">{n.timeAgo}</span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5 leading-relaxed">
                      {n.description}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 text-center">
            <Link
              to="/app/audit"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-indigo-600"
            >
              <span>View full audit stream</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
