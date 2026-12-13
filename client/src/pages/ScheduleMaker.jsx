import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  CalendarDays,
  Plus,
  Clock,
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  Filter,
  Calendar,
  Sparkles,
  BookOpen,
  HeartPulse,
  Palette,
  Trophy,
  Laptop,
  MessageCircleHeart,
  Truck
} from 'lucide-react';

const DEPARTMENTS = [
  { key: 'TEACHING', label: 'Teaching & Academics', icon: BookOpen, color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { key: 'HEALTHCARE', label: 'Healthcare & Hygiene', icon: HeartPulse, color: 'bg-rose-50 text-rose-700 border-rose-200' },
  { key: 'ARTS_CRAFTS', label: 'Arts & Crafts', icon: Palette, color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { key: 'SPORTS', label: 'Sports & Athletics', icon: Trophy, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { key: 'IT_TECH', label: 'IT & Digital Literacy', icon: Laptop, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { key: 'COUNSELING', label: 'Counseling & Mentorship', icon: MessageCircleHeart, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { key: 'LOGISTICS', label: 'Logistics & Events', icon: Truck, color: 'bg-slate-50 text-slate-700 border-slate-200' }
];

export default function ScheduleMaker() {
  const { selectedBranchFilter } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('TIMETABLE'); // 'TIMETABLE' or 'LIST'

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalError, setModalError] = useState('');
  const [formData, setFormData] = useState({
    volunteerId: '',
    branchId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:30 AM',
    endTime: '01:30 PM',
    department: 'TEACHING',
    taskDescription: '',
    hoursPlanned: '4.0'
  });

  useEffect(() => {
    fetchInitialData();
  }, [selectedBranchFilter]);

  useEffect(() => {
    fetchSchedules();
  }, [selectedBranchFilter, selectedDate, deptFilter, statusFilter]);

  const fetchInitialData = async () => {
    try {
      const [vRes, bRes] = await Promise.all([
        api.get('/volunteers?status=ACTIVE'),
        api.get('/branches')
      ]);
      setVolunteers(vRes.data.volunteers);
      setBranches(bRes.data.branches);
      if (bRes.data.branches.length > 0 && !formData.branchId) {
        setFormData((prev) => ({
          ...prev,
          branchId: selectedBranchFilter !== 'ALL' ? selectedBranchFilter : bRes.data.branches[0].id
        }));
      }
      if (vRes.data.volunteers.length > 0 && !formData.volunteerId) {
        setFormData((prev) => ({ ...prev, volunteerId: vRes.data.volunteers[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async () => {
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const deptParam = deptFilter !== 'ALL' ? deptFilter : '';
      const statusParam = statusFilter !== 'ALL' ? statusFilter : '';
      const res = await api.get(
        `/schedules?branchId=${branchParam}&department=${deptParam}&status=${statusParam}`
      );
      setSchedules(res.data.schedules);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePresetShift = (start, end, hours) => {
    setFormData((prev) => ({
      ...prev,
      startTime: start,
      endTime: end,
      hoursPlanned: hours
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    try {
      await api.post('/schedules', formData);
      setShowModal(false);
      setFormData((prev) => ({
        ...prev,
        taskDescription: ''
      }));
      fetchSchedules();
    } catch (err) {
      setModalError(err.response?.data?.error || 'Failed to create shift assignment.');
    }
  };

  const handleStatusChange = async (scheduleId, newStatus) => {
    try {
      await api.put(`/schedules/${scheduleId}`, { status: newStatus });
      fetchSchedules();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update schedule status.');
    }
  };

  const handleDelete = async (scheduleId) => {
    if (!window.confirm('Are you sure you want to remove this scheduled shift?')) return;
    try {
      await api.delete(`/schedules/${scheduleId}`);
      fetchSchedules();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete schedule.');
    }
  };

  // Filtered schedules for current date view
  const daySchedules = schedules.filter((s) => s.date === selectedDate);

  const getDeptBadge = (deptKey) => {
    const d = DEPARTMENTS.find((item) => item.key === deptKey);
    const Icon = d?.icon || BookOpen;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${d?.color || 'bg-slate-50 text-slate-700'}`}>
        <Icon className="w-3.5 h-3.5" />
        {d?.label || deptKey}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-brand-600" />
            Timetable & Volunteer Schedule Maker
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Assign work shifts, track active daily volunteer schedules, and manage task deployments across all 12 centers.
          </p>
        </div>

        <button
          onClick={() => {
            setModalError('');
            setShowModal(true);
          }}
          className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm self-start"
        >
          <Plus className="w-4 h-4" /> Assign Work Shift
        </button>
      </div>

      {/* Control Bar: Date Selector, View Mode, Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Calendar Date Picker */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Calendar className="w-4 h-4 text-brand-600" />
            <span className="text-xs font-semibold text-slate-500">Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
            />
          </div>

          {/* Department Filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.key} value={d.key}>{d.label}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* View Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold self-stretch md:self-auto">
          <button
            onClick={() => setViewMode('TIMETABLE')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-lg transition-all ${
              viewMode === 'TIMETABLE' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Daily Timetable
          </button>
          <button
            onClick={() => setViewMode('LIST')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-lg transition-all ${
              viewMode === 'LIST' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Master Shifts Table ({schedules.length})
          </button>
        </div>
      </div>

      {/* Timetable Cards View */}
      {viewMode === 'TIMETABLE' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-600" />
              Shifts Scheduled for {selectedDate} ({daySchedules.length})
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Click 'Assign Work Shift' to schedule more volunteers
            </span>
          </div>

          {daySchedules.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
              <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 text-base">No Shifts Scheduled for this Date</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No volunteers have been assigned work at this center on {selectedDate}. Use the button above to create a shift timetable.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {daySchedules.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Time & Status */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="bg-slate-100 text-slate-700 font-mono text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-brand-600" />
                        {s.startTime} - {s.endTime}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          s.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-800 animate-pulse'
                            : s.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Volunteer Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={s.volunteer.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.volunteer.user.name}`}
                        alt={s.volunteer.user.name}
                        className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-800 text-sm truncate">{s.volunteer.user.name}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{s.volunteer.collegeName}</p>
                      </div>
                    </div>

                    <div className="mb-3">{getDeptBadge(s.department)}</div>

                    {/* Task Description */}
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 line-clamp-3">
                      {s.taskDescription}
                    </p>

                    <div className="mt-3 text-[11px] text-slate-500 space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <strong>Center:</strong> {s.branch.name}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                        <strong>Planned Duration:</strong> {s.hoursPlanned} Hours
                      </p>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <select
                      value={s.status}
                      onChange={(e) => handleStatusChange(s.id, e.target.value)}
                      className="text-xs font-semibold p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                    >
                      <option value="SCHEDULED">Mark Scheduled</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>

                    <button
                      onClick={() => handleDelete(s.id)}
                      className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Master Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Volunteer</th>
                  <th className="py-3 px-4">Center / Branch</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Task Instructions</th>
                  <th className="py-3 px-4">Hours</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {schedules.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono whitespace-nowrap">
                      <div className="font-bold text-slate-800">{s.date}</div>
                      <div className="text-[10px] text-slate-500">{s.startTime} - {s.endTime}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{s.volunteer.user.name}</div>
                      <div className="text-[10px] text-slate-400">{s.volunteer.collegeName}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{s.branch.name}</td>
                    <td className="py-3 px-4">{getDeptBadge(s.department)}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{s.taskDescription}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{s.hoursPlanned}h</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          s.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-800'
                            : s.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-red-600 hover:text-red-700 font-semibold text-xs"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Assign Work Shift */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Assign Volunteer Work Shift</h3>
                <p className="text-xs text-slate-500">Schedule timetable task & deploy to branch</p>
              </div>
            </div>

            {modalError && (
              <div className="bg-red-50 text-red-700 text-xs font-semibold p-3 rounded-xl mb-4 border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              {/* Select Volunteer */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Volunteer</label>
                <select
                  required
                  value={formData.volunteerId}
                  onChange={(e) => setFormData({ ...formData, volunteerId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.user.name} ({v.department} • {v.collegeName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Center */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Orphanage Branch / Center</label>
                <select
                  required
                  value={formData.branchId}
                  onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} - {b.name} ({b.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Department */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shift Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Work Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d.key} value={d.key}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quick Shift Presets */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Quick Time Slot Presets</label>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handlePresetShift('09:30 AM', '01:30 PM', '4.0')}
                    className="p-2 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50 text-slate-700 font-semibold text-center transition-colors"
                  >
                    Morning (09:30 - 01:30)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetShift('02:00 PM', '06:00 PM', '4.0')}
                    className="p-2 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50 text-slate-700 font-semibold text-center transition-colors"
                  >
                    Afternoon (02:00 - 06:00)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetShift('04:00 PM', '06:30 PM', '2.5')}
                    className="p-2 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50 text-slate-700 font-semibold text-center transition-colors"
                  >
                    Evening (04:00 - 06:30)
                  </button>
                </div>
              </div>

              {/* Start & End Time Custom */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Time (Display)</label>
                  <input
                    type="text"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    placeholder="e.g. 09:30 AM"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Time (Display)</label>
                  <input
                    type="text"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    placeholder="e.g. 01:30 PM"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              {/* Task Instructions */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Task Instructions / Focus Area</label>
                <textarea
                  rows="3"
                  required
                  value={formData.taskDescription}
                  onChange={(e) => setFormData({ ...formData, taskDescription: e.target.value })}
                  placeholder="e.g., Mathematics tutoring for grades 3 to 5, organize science quiz competition..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md"
                >
                  Confirm & Schedule Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
