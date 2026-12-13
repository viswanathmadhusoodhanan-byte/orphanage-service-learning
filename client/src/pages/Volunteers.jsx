import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Search,
  Plus,
  Building2,
  Mail,
  Phone,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Archive,
  Trash2,
  X,
  History,
  GraduationCap,
  Calendar,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Filter
} from 'lucide-react';

const DEPARTMENTS = [
  { key: 'ALL', label: 'All Departments' },
  { key: 'TEACHING', label: 'Teaching & Academics' },
  { key: 'HEALTHCARE', label: 'Healthcare & Hygiene' },
  { key: 'ARTS_CRAFTS', label: 'Arts & Crafts' },
  { key: 'SPORTS', label: 'Sports & Athletics' },
  { key: 'IT_TECH', label: 'IT & Digital Literacy' },
  { key: 'COUNSELING', label: 'Counseling & Mentorship' },
  { key: 'LOGISTICS', label: 'Logistics & Events' }
];

const GENDERS = [
  { key: 'ALL', label: 'All Genders' },
  { key: 'FEMALE', label: 'Female' },
  { key: 'MALE', label: 'Male' },
  { key: 'OTHER', label: 'Other' }
];

const PERIODS = [
  { key: 'ALL', label: 'All Periods' },
  { key: '1 Month', label: '1 Month' },
  { key: '3 Months', label: '3 Months' },
  { key: '6 Months', label: '6 Months' },
  { key: '1 Year', label: '1 Year' }
];

export default function Volunteers() {
  const { selectedBranchFilter } = useAuth();
  const [volunteers, setVolunteers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [search, setSearch] = useState('');

  // Modals
  const [selectedVolunteerForHistory, setSelectedVolunteerForHistory] = useState(null);
  const [deleteModalVolunteer, setDeleteModalVolunteer] = useState(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: 'FEMALE',
    department: 'TEACHING',
    collegeName: '',
    period: '3 Months',
    branchId: '',
    skills: '',
    availability: 'Weekends (Sat-Sun)',
    targetHours: '50'
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    fetchVolunteers();
  }, [selectedBranchFilter, deptFilter, genderFilter, periodFilter, collegeFilter, statusFilter, search]);

  const fetchBranches = async () => {
    try {
      const res = await api.get('/branches');
      setBranches(res.data.branches);
      if (res.data.branches.length > 0 && !formData.branchId) {
        setFormData((prev) => ({ ...prev, branchId: res.data.branches[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVolunteers = async () => {
    setLoading(true);
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const params = new URLSearchParams();
      if (branchParam) params.append('branchId', branchParam);
      if (deptFilter !== 'ALL') params.append('department', deptFilter);
      if (genderFilter !== 'ALL') params.append('gender', genderFilter);
      if (periodFilter !== 'ALL') params.append('period', periodFilter);
      if (collegeFilter.trim()) params.append('college', collegeFilter.trim());
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/volunteers?${params.toString()}`);
      setVolunteers(res.data.volunteers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/volunteers', formData);
      setShowAddModal(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        gender: 'FEMALE',
        department: 'TEACHING',
        collegeName: '',
        period: '3 Months',
        branchId: branches[0]?.id || '',
        skills: '',
        availability: 'Weekends (Sat-Sun)',
        targetHours: '50'
      });
      fetchVolunteers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to onboard volunteer.');
    }
  };

  const handleArchive = async (volunteerId) => {
    if (!window.confirm('Archive this volunteer? They will be removed from active scheduling but historical records remain safely intact.')) return;
    try {
      await api.put(`/volunteers/${volunteerId}/archive`);
      fetchVolunteers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to archive volunteer');
    }
  };

  const handleExecuteDelete = async () => {
    if (!deleteModalVolunteer) return;
    setDeleteError('');
    try {
      await api.delete(`/volunteers/${deleteModalVolunteer.id}`, {
        data: { confirmDelete: confirmDeleteText }
      });
      setDeleteModalVolunteer(null);
      setConfirmDeleteText('');
      fetchVolunteers();
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete record.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-7 h-7 text-brand-600" />
            Volunteer Central Directory & Deployment History
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Classified by department, gender, tenure period, and university with previous orphanage center posting tracking.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm self-start"
        >
          <Plus className="w-4 h-4" /> Onboard Volunteer
        </button>
      </div>

      {/* Advanced Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <Filter className="w-3.5 h-3.5 text-brand-600" />
          Filter Directory By:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Department Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Department</label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.key} value={d.key}>{d.label}</option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Gender</label>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {GENDERS.map((g) => (
                <option key={g.key} value={g.key}>{g.label}</option>
              ))}
            </select>
          </div>

          {/* Period Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tenure Period</label>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {PERIODS.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* College Filter / Search */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">College / University</label>
            <input
              type="text"
              placeholder="e.g. Christ, IISc, Manipal..."
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Records</option>
              <option value="ACTIVE">Active Volunteers</option>
              <option value="ARCHIVED">Archived Volunteers</option>
            </select>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by volunteer name, email, or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
            />
          </div>
          <span className="text-xs text-slate-500 font-semibold hidden sm:inline">
            Showing {volunteers.length} volunteer records
          </span>
        </div>
      </div>

      {/* Volunteer Directory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {volunteers.map((vol) => {
          const ret = vol.retention;
          const isEligible = ret?.isEligibleForDeletion;

          return (
            <div
              key={vol.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header: Avatar, Name & Status */}
                <div className="flex items-start gap-3.5 mb-3">
                  <img
                    src={vol.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${vol.user?.name}`}
                    alt={vol.user?.name}
                    className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 px-2 py-0.5 rounded border border-brand-200">
                        {vol.department.replace('_', ' ')}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          vol.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {vol.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mt-1 truncate">{vol.user?.name}</h3>
                    <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {vol.collegeName}
                    </p>
                  </div>
                </div>

                {/* Detail Badges: Gender & Period */}
                <div className="flex flex-wrap gap-1.5 mb-3 text-[11px]">
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg font-medium">
                    Gender: <strong>{vol.gender}</strong>
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg font-medium">
                    Period: <strong>{vol.period}</strong>
                  </span>
                </div>

                {/* Current Assigned Branch */}
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs mb-3 space-y-1">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" /> Current Center:
                    </span>
                    <strong className="text-slate-800 truncate max-w-[150px]">{vol.branch?.name}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> Phone:
                    </span>
                    <span className="font-medium text-slate-700">{vol.user?.phone || '--'}</span>
                  </div>
                </div>

                {/* Target Hours Progress Bar */}
                <div className="bg-brand-50/50 p-3 rounded-xl border border-brand-100 mb-3 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand-600" /> Logged Hours:
                    </span>
                    <strong className="text-brand-900 font-bold">
                      {vol.hoursLogged || 0} / {vol.targetHours || 50}h ({vol.progressPct}%)
                    </strong>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all"
                      style={{ width: `${Math.min(100, vol.progressPct || 0)}%` }}
                    />
                  </div>
                </div>

                {/* Previous Centers History Summary */}
                <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl text-xs mb-3">
                  <span className="text-slate-500 flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-indigo-600" />
                    <strong>{vol.centerHistories?.length || 1}</strong> Centers Served
                  </span>
                  <button
                    onClick={() => setSelectedVolunteerForHistory(vol)}
                    className="text-brand-600 hover:text-brand-700 font-bold text-xs flex items-center gap-0.5"
                  >
                    View History <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Data Retention Status Badge */}
                <div className="text-[10px] p-2 rounded-lg font-medium border flex items-center justify-between mb-3 bg-slate-50 border-slate-200">
                  <span className="text-slate-500">Record Age: {ret?.daysRetained || 0} days</span>
                  {isEligible ? (
                    <span className="text-amber-700 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" /> Eligible for Manual Deletion
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> Protected (1-Yr Policy)
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {vol.status === 'ACTIVE' ? (
                  <button
                    onClick={() => handleArchive(vol.id)}
                    className="p-2 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Safely Archive Volunteer"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                ) : (
                  <span className="text-slate-400 text-xs italic">Archived</span>
                )}

                <button
                  onClick={() => {
                    setDeleteModalVolunteer(vol);
                    setConfirmDeleteText('');
                    setDeleteError('');
                  }}
                  className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors ${
                    isEligible
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                  title={isEligible ? 'Manual Delete' : 'Protected by 1-year retention policy'}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drawer / Modal: Previous Centers Served History */}
      {selectedVolunteerForHistory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedVolunteerForHistory(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                <History className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {selectedVolunteerForHistory.user?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Regional Center Posting History & Hours Served Across Karnataka
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              {selectedVolunteerForHistory.centerHistories?.map((ch, idx) => (
                <div
                  key={ch.id || idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-brand-600" />
                      {ch.branch?.name}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {ch.hoursServed || 0} Hours Served
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Period: <strong>{ch.startDate}</strong> to <strong>{ch.endDate || 'Present'}</strong></span>
                    <span>Role: <strong>{ch.department || selectedVolunteerForHistory.department}</strong></span>
                  </div>
                  {ch.notes && (
                    <p className="text-[11px] text-slate-600 mt-1.5 italic bg-white p-2 rounded-lg border border-slate-100">
                      "{ch.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 text-right">
              <button
                onClick={() => setSelectedVolunteerForHistory(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Safe Deletion & 1-Year Retention Guardrail Warning */}
      {deleteModalVolunteer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95">
            <button
              onClick={() => setDeleteModalVolunteer(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2.5 rounded-xl ${deleteModalVolunteer.retention?.isEligibleForDeletion ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                {deleteModalVolunteer.retention?.isEligibleForDeletion ? (
                  <Trash2 className="w-6 h-6" />
                ) : (
                  <ShieldAlert className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {deleteModalVolunteer.retention?.isEligibleForDeletion
                    ? 'Confirm Manual Deletion'
                    : '1-Year Retention Policy Protected'}
                </h3>
                <p className="text-xs text-slate-500">Record lifecycle guardrail</p>
              </div>
            </div>

            {!deleteModalVolunteer.retention?.isEligibleForDeletion ? (
              /* Blocked by Policy */
              <div className="space-y-4 text-xs">
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-900 space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                    Mandatory 1-Year Minimum Retention Rule Active
                  </p>
                  <p className="leading-relaxed text-amber-800 text-[11px]">
                    This volunteer record was created on <strong>{deleteModalVolunteer.createdAt?.split('T')[0]}</strong> and is only <strong>{deleteModalVolunteer.retention?.daysRetained} days old</strong>. Under system compliance rules, all volunteer records must be preserved for at least 365 days.
                  </p>
                  <p className="text-[11px] font-bold text-amber-950">
                    Eligible for manual deletion on: {deleteModalVolunteer.retention?.eligibleDeletionDate} ({deleteModalVolunteer.retention?.daysRemainingForDeletion} days remaining)
                  </p>
                </div>

                <p className="text-slate-500 leading-relaxed text-[11px]">
                  <strong>Recommended Middle Ground:</strong> Use the <strong>Archive</strong> button instead. Archiving deactivates the volunteer and prevents future shift scheduling while preserving complete attendance and deployment logs.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setDeleteModalVolunteer(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                  >
                    Understood
                  </button>
                  <button
                    onClick={() => {
                      handleArchive(deleteModalVolunteer.id);
                      setDeleteModalVolunteer(null);
                    }}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl shadow-sm"
                  >
                    Archive Volunteer Instead
                  </button>
                </div>
              </div>
            ) : (
              /* Allowed for manual deletion after 1 year */
              <div className="space-y-4 text-xs">
                <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-red-900 space-y-2">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    Record Has Passed 1-Year Retention ({deleteModalVolunteer.retention?.daysRetained} days)
                  </p>
                  <p className="text-[11px] leading-relaxed text-red-800">
                    This action will permanently delete <strong>{deleteModalVolunteer.user?.name}</strong> and all associated historical logs. A full audit entry will be preserved in System Audit Logs.
                  </p>
                </div>

                {deleteError && (
                  <p className="text-red-600 font-semibold text-xs">{deleteError}</p>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Type <code className="bg-slate-100 px-1 py-0.5 rounded text-red-600 font-bold">CONFIRM_DELETE</code> to proceed:
                  </label>
                  <input
                    type="text"
                    value={confirmDeleteText}
                    onChange={(e) => setConfirmDeleteText(e.target.value)}
                    placeholder="CONFIRM_DELETE"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setDeleteModalVolunteer(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExecuteDelete}
                    disabled={confirmDeleteText !== 'CONFIRM_DELETE'}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-sm"
                  >
                    Permanently Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Onboard New Volunteer */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-slate-800 text-lg mb-1">Onboard New Volunteer</h3>
            <p className="text-xs text-slate-500 mb-4">Register volunteer, department classification, college & target hours</p>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ananya Kashyap"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98450 XXXXX"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {DEPARTMENTS.filter((d) => d.key !== 'ALL').map((d) => (
                      <option key={d.key} value={d.key}>{d.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">College / University</label>
                  <input
                    type="text"
                    required
                    value={formData.collegeName}
                    onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })}
                    placeholder="e.g. Christ University"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tenure Period</label>
                  <select
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="1 Month">1 Month</option>
                    <option value="3 Months">3 Months</option>
                    <option value="6 Months">6 Months</option>
                    <option value="1 Year">1 Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Branch / Center</label>
                  <select
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.code} - {b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Hours Goal</label>
                  <input
                    type="number"
                    value={formData.targetHours}
                    onChange={(e) => setFormData({ ...formData, targetHours: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Skills & Interests</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="e.g., Mathematics tutoring, story writing, chess coaching"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold shadow-md"
                >
                  Complete Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
