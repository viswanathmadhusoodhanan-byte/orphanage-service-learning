import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Search, Plus, Building2, Mail, Phone, Heart, Award, ShieldCheck, X } from 'lucide-react';

export default function StaffAndVolunteers() {
  const { selectedBranchFilter } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'STAFF',
    branchId: '',
    phone: '',
    department: 'General Care',
    designation: 'Caregiver',
    salary: '32000'
  });

  useEffect(() => {
    fetchData();
  }, [selectedBranchFilter, roleFilter]);

  const fetchData = async () => {
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const roleParam = roleFilter !== 'ALL' ? roleFilter : '';
      const res = await api.get(`/employees?branchId=${branchParam}&role=${roleParam}`);
      setEmployees(res.data.employees);

      const bRes = await api.get('/branches');
      setBranches(bRes.data.branches);
      if (bRes.data.branches.length > 0 && !formData.branchId) {
        setFormData((prev) => ({ ...prev, branchId: bRes.data.branches[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/employees', formData);
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create user');
    }
  };

  const filtered = employees.filter((emp) =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-600" />
            Staff & Volunteer Central Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Caregivers, medical nurses, educators, and social service volunteers across 12 branches.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm self-start"
        >
          <Plus className="w-4 h-4" /> Onboard Staff / Volunteer
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Role Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto text-xs font-semibold">
          {['ALL', 'STAFF', 'VOLUNTEER', 'BRANCH_HR', 'INTERN'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                roleFilter === r ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {r === 'ALL' ? 'All Roles' : r.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((emp) => (
          <div key={emp.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              <img
                src={emp.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${emp.name}`}
                alt={emp.name}
                className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 px-2 py-0.5 rounded">
                  {emp.role.replace('_', ' ')}
                </span>
                <h3 className="font-bold text-slate-800 text-sm mt-1 truncate">{emp.name}</h3>
                <p className="text-xs text-slate-500 truncate">{emp.email}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Branch:
                </span>
                <strong className="text-slate-800">{emp.branch?.name || 'Central Office'}</strong>
              </div>

              {emp.staff && (
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">Designation:</span>
                  <span className="font-medium text-slate-800">{emp.staff.designation}</span>
                </div>
              )}

              {emp.volunteer && (
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> Logged Hours:
                  </span>
                  <span className="font-bold text-emerald-600">{emp.volunteer.hoursLogged} Hours</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Onboarding Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-slate-800 text-lg mb-4">Onboard Staff or Volunteer</h3>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. Ramesh Chandra"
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
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="email@orphanage.org"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="STAFF">Staff Caregiver</option>
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="BRANCH_HR">Branch HR</option>
                    <option value="INTERN">Social Intern</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Orphanage Branch</label>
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

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-semibold"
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
