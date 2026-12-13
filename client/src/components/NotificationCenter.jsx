import React from 'react';
import { X, Bell, CheckCircle2, Clock, Info } from 'lucide-react';

export default function NotificationCenter({ isOpen, onClose }) {
  if (!isOpen) return null;

  const sampleNotifications = [
    { id: 1, title: 'Monthly HR Audit Due', message: 'Branch attendance audit report for Mysore & Mangalore is ready.', time: '10 mins ago', type: 'info' },
    { id: 2, title: 'Leave Request Pending', message: 'Sunita Rao (Staff) requested 3 days Casual Leave.', time: '1 hour ago', type: 'warning' },
    { id: 3, title: 'Internship Completed', message: 'Sneha Roy completed health monitoring project in Mangalore.', time: '3 hours ago', type: 'success' },
    { id: 4, title: 'Geofence Attendance Check-in', message: 'Kiran Kumar checked in at Bangalore Central Home via QR code.', time: '5 hours ago', type: 'success' }
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-80 sm:w-96 bg-white shadow-2xl z-50 border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
      <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-brand-600" />
          <h3 className="font-bold text-slate-800 text-base">HR System Alerts</h3>
        </div>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sampleNotifications.map((n) => (
          <div key={n.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
            <div className="flex items-start justify-between">
              <h4 className="font-semibold text-slate-800 text-xs">{n.title}</h4>
              <span className="text-[10px] text-slate-400 font-medium">{n.time}</span>
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
        <button onClick={onClose} className="text-xs font-semibold text-brand-600 hover:underline">
          Dismiss All Notifications
        </button>
      </div>
    </div>
  );
}
