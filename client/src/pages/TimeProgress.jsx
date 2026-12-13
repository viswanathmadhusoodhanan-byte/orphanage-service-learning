import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Hourglass,
  Clock,
  Calendar,
  Building2,
  FileSpreadsheet,
  Download,
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  Filter,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

export default function TimeProgress() {
  const { selectedBranchFilter } = useAuth();
  const [volunteers, setVolunteers] = useState([]);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState('');
  const [progressData, setProgressData] = useState(null);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVolunteers();
    fetchGeneralAttendance();
  }, [selectedBranchFilter]);

  useEffect(() => {
    if (selectedVolunteerId) {
      fetchVolunteerProgress(selectedVolunteerId);
    }
  }, [selectedVolunteerId]);

  const fetchVolunteers = async () => {
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const res = await api.get(`/volunteers?branchId=${branchParam}`);
      setVolunteers(res.data.volunteers);
      if (res.data.volunteers.length > 0 && !selectedVolunteerId) {
        setSelectedVolunteerId(res.data.volunteers[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchGeneralAttendance = async () => {
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const res = await api.get(`/attendance/history?branchId=${branchParam}`);
      setAttendanceLogs(res.data.attendance);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVolunteerProgress = async (id) => {
    try {
      const res = await api.get(`/volunteers/${id}/progress`);
      setProgressData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportExcel = () => {
    window.open('/api/reports/excel/attendance', '_blank');
  };

  // Compute daily chart data for current volunteer
  const dailyChartData = (progressData?.dailyLogs || [])
    .slice(0, 10)
    .reverse()
    .map((log) => ({
      date: log.date.substring(5), // MM-DD
      hours: log.hoursCalculated || 0
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Hourglass className="w-7 h-7 text-brand-600" />
            Volunteer Time & Progress Calculation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Exact calculation of volunteer time by day and hour, shift durations, center breakdowns, and target goal progress.
          </p>
        </div>

        <button
          onClick={handleExportExcel}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm self-start"
        >
          <FileSpreadsheet className="w-4 h-4" /> Download Timesheet (.xlsx)
        </button>
      </div>

      {/* Volunteer Profile Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Users className="w-5 h-5 text-brand-600 shrink-0" />
          <div className="w-full sm:w-80">
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Select Volunteer to Inspect Progress
            </label>
            <select
              value={selectedVolunteerId}
              onChange={(e) => setSelectedVolunteerId(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none"
            >
              {volunteers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.user?.name} ({v.department} • {v.collegeName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {progressData && (
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">COLLEGE</span>
              <strong className="text-slate-800">{progressData.collegeName}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">PERIOD</span>
              <strong className="text-slate-800">{progressData.period}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">DEPARTMENT</span>
              <strong className="text-brand-600 font-bold">{progressData.department}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Metric Cards (By Day, Week, Month & Target Progress) */}
      {progressData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Today's Logged Time</span>
            <h3 className="text-2xl font-bold text-slate-800 mt-2 flex items-baseline gap-1">
              {progressData.summary.todayHours} <span className="text-sm font-semibold text-slate-500">hours</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Calculated by Day</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Past 7 Days Time</span>
            <h3 className="text-2xl font-bold text-blue-600 mt-2 flex items-baseline gap-1">
              {progressData.summary.weekHours} <span className="text-sm font-semibold text-slate-500">hours</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Calculated across shifts</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Current Month Time</span>
            <h3 className="text-2xl font-bold text-indigo-600 mt-2 flex items-baseline gap-1">
              {progressData.summary.monthHours} <span className="text-sm font-semibold text-slate-500">hours</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Monthly total</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Goal</span>
              <span className="text-xs font-bold text-emerald-600">{progressData.summary.progressPct}%</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 flex items-baseline gap-1">
              {progressData.summary.totalHoursLogged} <span className="text-sm font-semibold text-slate-400">/ {progressData.summary.targetHours}h</span>
            </h3>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${Math.min(100, progressData.summary.progressPct)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Grid: Daily Timesheet Table & Center Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Detailed Daily Timesheet (By Day and Hour) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-600" />
              Daily Shift Breakdown for {progressData?.volunteerName || 'Volunteer'} (By Day & Hour)
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {progressData?.dailyLogs?.length || 0} Total Sessions
            </span>
          </div>

          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
                <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Check-In</th>
                  <th className="py-3 px-4">Check-Out</th>
                  <th className="py-3 px-4">Calculated Time</th>
                  <th className="py-3 px-4">Orphanage Center</th>
                  <th className="py-3 px-4">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {progressData?.dailyLogs?.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800">{log.date}</td>
                    <td className="py-3 px-4 text-slate-700 font-mono font-medium">{log.checkIn}</td>
                    <td className="py-3 px-4 text-slate-700 font-mono font-medium">{log.checkOut}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">
                      {log.hoursCalculated > 0 ? `${log.hoursCalculated} Hours` : <span className="text-blue-600 font-normal italic">In Progress</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{log.branchName}</td>
                    <td className="py-3 px-4">
                      {log.verifiedByQr ? (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-2 py-0.5 rounded font-semibold">
                          QR Verified
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded">
                          Manual
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Hours Contributed by Center / Branch */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-1 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-brand-600" />
              Hours Contributed by Center
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Historical deployment breakdown across orphanage branches
            </p>

            <div className="space-y-3">
              {progressData?.centerBreakdown?.map((cb, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <strong className="text-slate-800 truncate">{cb.branchName}</strong>
                    <span className="text-brand-700 font-bold bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                      {cb.hoursServed}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{cb.branchCode}</span>
                    <span>{cb.startDate} - {cb.endDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Overall Total:</span>
            <strong className="text-slate-800 font-bold">{progressData?.summary.totalHoursLogged} Hours</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
