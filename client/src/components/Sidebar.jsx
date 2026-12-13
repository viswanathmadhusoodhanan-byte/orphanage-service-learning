import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Clock,
  Building2,
  Hourglass,
  ShieldCheck,
  Heart
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();

  const navItems = [
    { label: 'Executive Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Timetable & Schedule Maker', path: '/schedules', icon: CalendarDays },
    { label: 'Volunteer Directory', path: '/volunteers', icon: Users },
    { label: 'Time & Progress Analytics', path: '/progress', icon: Hourglass },
    { label: 'QR Attendance Workflow', path: '/attendance', icon: Clock },
    { label: '12 Regional Centers', path: '/branches', icon: Building2 },
    { label: 'Retention & Audit Trail', path: '/retention-audit', icon: ShieldCheck }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0 z-40 border-r border-slate-800">
      {/* Brand Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800 bg-slate-950">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
          <Heart className="w-5 h-5 fill-white" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base leading-tight tracking-tight">HopeHR</h1>
          <p className="text-[10px] text-amber-400 font-semibold tracking-wide uppercase">Volunteer Ops Hub</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          HR Management Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* 1-Year Retention Policy Status Pill */}
      <div className="p-4 m-4 rounded-xl bg-slate-850 border border-slate-800/80 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span>Retention Policy:</span>
          <span className="text-emerald-400 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            1-Yr Guardrail
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Records protected for 365 days. Manual deletion requires policy confirmation.
        </p>
      </div>
    </aside>
  );
}
