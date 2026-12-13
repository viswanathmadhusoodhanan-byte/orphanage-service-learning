import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  AlertTriangle,
  Archive,
  Trash2,
  Calendar,
  Lock,
  CheckCircle2,
  FileText,
  Search,
  X
} from 'lucide-react';

export default function DataRetention() {
  const [volunteers, setVolunteers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Deletion Modal
  const [selectedVol, setSelectedVol] = useState(null);
  const [confirmText, setConfirmText] = useState('');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [vRes, aRes] = await Promise.all([
        api.get('/volunteers'),
        api.get('/audit-logs')
      ]);
      setVolunteers(vRes.data.volunteers);
      setAuditLogs(aRes.data.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (volId) => {
    if (!window.confirm('Archive this volunteer? Record will remain preserved under retention policy.')) return;
    try {
      await api.put(`/volunteers/${volId}/archive`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to archive');
    }
  };

  const handleExecuteDelete = async () => {
    if (!selectedVol) return;
    setModalError('');
    try {
      await api.delete(`/volunteers/${selectedVol.id}`, {
        data: { confirmDelete: confirmText }
      });
      setSelectedVol(null);
      setConfirmText('');
      fetchData();
    } catch (err) {
      setModalError(err.response?.data?.error || 'Failed to delete record');
    }
  };

  const filteredVolunteers = volunteers.filter((v) =>
    v.user?.name.toLowerCase().includes(search.toLowerCase()) ||
    v.collegeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-purple-600" />
          1-Year Data Retention & Audit Trail Guardrail
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Enforces the mandatory 1-year minimum retention period before manual deletion is unlocked, with complete immutable audit logs.
        </p>
      </div>

      {/* Policy Card: The Middle Ground Explanation */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider mb-2">
          <Lock className="w-4 h-4 text-amber-400" /> Compliance Policy Specification
        </div>
        <h2 className="text-xl font-bold mb-2">Data Retention Policy (Middle Ground Approach)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-purple-100 mt-4 pt-4 border-t border-purple-800/80">
          <div className="bg-white/10 p-3.5 rounded-2xl backdrop-blur-sm border border-white/10">
            <h4 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-300" /> 1. Minimum 1-Year Guardrail
            </h4>
            <p className="text-[11px] leading-relaxed text-purple-200">
              Records cannot be deleted if created within the last 365 days. The system actively protects active and recently concluded volunteer data.
            </p>
          </div>

          <div className="bg-white/10 p-3.5 rounded-2xl backdrop-blur-sm border border-white/10">
            <h4 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <Archive className="w-4 h-4 text-blue-300" /> 2. Immediate Safe Archival
            </h4>
            <p className="text-[11px] leading-relaxed text-purple-200">
              HR can archive inactive volunteers at any time. This deactivates them from shift schedules while keeping center history and timesheets safe.
            </p>
          </div>

          <div className="bg-white/10 p-3.5 rounded-2xl backdrop-blur-sm border border-white/10">
            <h4 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-300" /> 3. Manual Deletion Verification
            </h4>
            <p className="text-[11px] leading-relaxed text-purple-200">
              Once records surpass 365 days, manual deletion requires two-step confirmation (CONFIRM_DELETE) and records a permanent audit snapshot.
            </p>
          </div>
        </div>
      </div>

      {/* Volunteer Retention Status Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Volunteer Records Retention Lifespan</h3>
            <p className="text-xs text-slate-500">Tracking record age and manual deletion eligibility</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search volunteer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Volunteer</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4">Record Age</th>
                <th className="py-3 px-4">Retention Status</th>
                <th className="py-3 px-4">Eligible Deletion Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredVolunteers.map((vol) => {
                const ret = vol.retention;
                const isEligible = ret?.isEligibleForDeletion;

                return (
                  <tr key={vol.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{vol.user?.name}</div>
                      <div className="text-[10px] text-slate-400">{vol.collegeName} • {vol.department}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {vol.createdAt ? vol.createdAt.split('T')[0] : '--'}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {ret?.daysRetained} Days
                    </td>
                    <td className="py-3 px-4">
                      {isEligible ? (
                        <span className="bg-amber-100 text-amber-900 font-bold px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Eligible for Manual Deletion
                        </span>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-1 w-fit">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          Protected ({ret?.daysRemainingForDeletion} days left)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {ret?.eligibleDeletionDate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {vol.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleArchive(vol.id)}
                            className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <Archive className="w-3.5 h-3.5" /> Archive
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedVol(vol);
                            setConfirmText('');
                            setModalError('');
                          }}
                          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                            isEligible
                              ? 'text-red-600 hover:bg-red-50'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">System Audit Trail Records ({auditLogs.length})</h3>
          <span className="text-xs text-slate-400">Security & Deletion History</span>
        </div>

        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 z-10">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{log.userName}</td>
                  <td className="py-3 px-4 font-mono text-[11px] font-bold text-purple-700">{log.action}</td>
                  <td className="py-3 px-4 text-slate-600">{log.entity}</td>
                  <td className="py-3 px-4 text-slate-600 max-w-md">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Delete Guardrail Confirmation */}
      {selectedVol && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95">
            <button
              onClick={() => setSelectedVol(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-slate-800 text-base mb-2">
              {selectedVol.retention?.isEligibleForDeletion
                ? 'Manual Deletion Permitted (Passed 1 Year)'
                : 'Blocked by 1-Year Minimum Retention Rule'}
            </h3>

            {!selectedVol.retention?.isEligibleForDeletion ? (
              <div className="space-y-3 text-xs">
                <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl text-amber-900 text-[11px] space-y-1.5">
                  <p className="font-bold">Record Age: {selectedVol.retention?.daysRetained} Days</p>
                  <p>
                    Under compliance guidelines, records must be retained for at least 365 days. This record is protected until <strong>{selectedVol.retention?.eligibleDeletionDate}</strong> ({selectedVol.retention?.daysRemainingForDeletion} days remaining).
                  </p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setSelectedVol(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      handleArchive(selectedVol.id);
                      setSelectedVol(null);
                    }}
                    className="px-4 py-2 bg-amber-600 text-white font-semibold rounded-xl shadow-sm"
                  >
                    Archive Volunteer Instead
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-slate-600">
                  This record is {selectedVol.retention?.daysRetained} days old and eligible for manual deletion.
                </p>
                {modalError && <p className="text-red-600 font-bold">{modalError}</p>}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Type <code className="text-red-600">CONFIRM_DELETE</code>:
                  </label>
                  <input
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="CONFIRM_DELETE"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setSelectedVol(null)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExecuteDelete}
                    disabled={confirmText !== 'CONFIRM_DELETE'}
                    className="px-4 py-2 bg-red-600 disabled:opacity-50 text-white font-semibold rounded-xl shadow-sm"
                  >
                    Confirm Permanent Deletion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
