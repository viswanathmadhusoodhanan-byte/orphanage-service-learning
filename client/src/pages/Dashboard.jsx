import React, { useEffect, useState } from 'react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import BranchMap from '../components/BranchMap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  Clock,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  Hourglass,
  ArrowRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';

export default function Dashboard() {
  const { selectedBranchFilter } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [branches, setBranches] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedBranchFilter]);

  const fetchDashboardData = async () => {
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const [statsRes, schedRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get(`/schedules?branchId=${branchParam}`)
      ]);
      setStats(statsRes.data.metrics);
      setBranches(statsRes.data.branchStats);
      setDepartmentData(statsRes.data.departmentDistribution || []);
      setSchedules(schedRes.data.schedules.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const chartBranchData = branches.map((b) => ({
    name: b.code,
    volunteers: b.volunteerCount || 0,
    schedules: b.scheduleCount || 0
  }));

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899', '#6366F1', '#14B8A6'];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-brand-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-amber-400" /> Orphanage Volunteer Operations
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            12 Branches Volunteer Command Center
          </h1>
          <p className="text-sm text-brand-100 mt-1 max-w-xl leading-relaxed">
            Centralized timetable scheduling, accurate hours progress tracking, previous center histories, and QR check-in operations.
          </p>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 text-xs text-right hidden lg:block">
          <p className="text-white/70">Total Hours Dedicated</p>
          <p className="text-2xl font-bold text-amber-300 mt-0.5">{stats?.totalHoursLogged || 0} Hours</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Centers"
          value={stats?.totalBranches || 12}
          subtitle="Regional Orphanages"
          icon={Building2}
          color="blue"
          trend="100% Operational"
        />
        <StatCard
          title="Active Volunteers"
          value={stats?.activeVolunteers || 0}
          subtitle={`${stats?.totalVolunteers || 0} Total Registered`}
          icon={Users}
          color="emerald"
          trend="Multi-Department"
        />
        <StatCard
          title="Today's Scheduled Shifts"
          value={stats?.todaySchedulesCount || 0}
          subtitle="Work Timetable Active"
          icon={CalendarDays}
          color="purple"
          trend="HR Managed"
        />
        <StatCard
          title="Hours Completed"
          value={`${stats?.totalHoursLogged || 0} hrs`}
          subtitle="Accurately Calculated"
          icon={Hourglass}
          color="amber"
          trend="Across 12 Centers"
        />
      </div>

      {/* Center Map & Department Pie Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BranchMap branches={branches} />
        </div>

        {/* Department Distribution */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base">Volunteers by Department</h3>
            <p className="text-xs text-slate-500 mb-2">Academics, Healthcare, Arts, Sports, Tech</p>

            <div className="h-52 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 max-h-36 overflow-y-auto">
            {departmentData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-600 truncate">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timetable Upcoming Shifts Preview */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-brand-600" />
              Active & Upcoming Volunteer Shifts Timetable
            </h3>
            <p className="text-xs text-slate-500">Live work assignments managed by HR</p>
          </div>
          <button
            onClick={() => navigate('/schedules')}
            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            Open Schedule Maker <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {schedules.map((s) => (
            <div key={s.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {s.date} • {s.startTime}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    s.status === 'COMPLETED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : s.status === 'IN_PROGRESS'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {s.status.replace('_', ' ')}
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-xs">{s.volunteer?.user?.name}</h4>
                <p className="text-[11px] text-slate-500">{s.branch?.name} ({s.department})</p>
              </div>
              <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded-lg border border-slate-100 line-clamp-2">
                "{s.taskDescription}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
