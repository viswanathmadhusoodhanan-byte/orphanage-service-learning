import React, { useEffect, useState } from 'react';
import api from '../services/api';
import QRScannerModal from '../components/QRScannerModal';
import { Clock, QrCode, MapPin, CheckCircle, AlertTriangle, ShieldCheck, RefreshCw, LogOut, Edit3, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { selectedBranchFilter } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  // Manual Adjust Modal
  const [adjustRecord, setAdjustRecord] = useState(null);
  const [adjustData, setAdjustData] = useState({
    date: '',
    checkIn: '',
    checkOut: '',
    hoursCalculated: '',
    reason: ''
  });

  useEffect(() => {
    fetchAttendance();
  }, [selectedBranchFilter]);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const branchParam = selectedBranchFilter !== 'ALL' ? selectedBranchFilter : '';
      const res = await api.get(`/attendance/history?branchId=${branchParam}`);
      setAttendance(res.data.attendance);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCheckOut = async (attendanceId) => {
    try {
      const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const res = await api.post('/attendance/check-out', {
        attendanceId,
        approximateTime: nowStr
      });
      alert(res.data.message);
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleOpenAdjust = (rec) => {
    setAdjustRecord(rec);
    setAdjustData({
      date: rec.date,
      checkIn: rec.checkIn || '09:00 AM',
      checkOut: rec.checkOut || '01:00 PM',
      hoursCalculated: rec.hoursCalculated || '4.0',
      reason: ''
    });
  };

  const handleSaveAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/attendance/${adjustRecord.id}/adjust`, adjustData);
      setAdjustRecord(null);
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to adjust attendance time.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-7 h-7 text-brand-600" />
            Volunteer QR Attendance & Time Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Check-in and check-out scanning with accurate calendar dates, approximate times, and automatic hours calculation.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => fetchAttendance()}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1"
            title="Refresh History"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button
            onClick={() => setShowQrModal(true)}
            className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm"
          >
            <QrCode className="w-4 h-4" /> Open QR Scanner
          </button>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">Attendance Log Records</h3>
          <span className="text-xs text-slate-500">{attendance.length} Total Logs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Volunteer</th>
                <th className="py-3 px-4">Center / Branch</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Hours Logged</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {attendance.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800">{rec.date}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <img
                        src={rec.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${rec.user?.name}`}
                        className="w-7 h-7 rounded-full border border-slate-200 object-cover"
                        alt="User"
                      />
                      <div>
                        <strong className="text-slate-800 block leading-tight">{rec.user?.name}</strong>
                        <span className="text-[10px] text-slate-400 font-medium">{rec.volunteer?.department || 'VOLUNTEER'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700">{rec.branch?.name}</td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-800">{rec.checkIn || '--'}</td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-600">{rec.checkOut || '--'}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700">
                    {rec.hoursCalculated > 0 ? `${rec.hoursCalculated} hrs` : '--'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rec.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rec.status === 'CHECKED_IN'
                          ? 'bg-blue-100 text-blue-800 animate-pulse'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rec.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      {rec.verifiedByQr && (
                        <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5">
                          <QrCode className="w-3 h-3" /> QR
                        </span>
                      )}
                      {rec.isGeoValid ? (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> GPS
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5">
                          <AlertTriangle className="w-3 h-3" /> GPS Out
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {rec.status === 'CHECKED_IN' && (
                        <button
                          onClick={() => handleQuickCheckOut(rec.id)}
                          className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 shadow-sm"
                          title="Complete Session & Credit Hours"
                        >
                          <LogOut className="w-3 h-3" /> Check Out
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenAdjust(rec)}
                        className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                        title="HR Manual Adjustment"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        onScanSuccess={() => fetchAttendance()}
      />

      {/* Manual Adjustment Modal */}
      {adjustRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95">
            <button
              onClick={() => setAdjustRecord(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-slate-800 text-base mb-1">HR Manual Time Adjustment</h3>
            <p className="text-xs text-slate-500 mb-4">
              Update times for {adjustRecord.user?.name} on {adjustRecord.date}
            </p>

            <form onSubmit={handleSaveAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={adjustData.date}
                  onChange={(e) => setAdjustData({ ...adjustData, date: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Check-In Time</label>
                  <input
                    type="text"
                    value={adjustData.checkIn}
                    onChange={(e) => setAdjustData({ ...adjustData, checkIn: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="09:30 AM"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Check-Out Time</label>
                  <input
                    type="text"
                    value={adjustData.checkOut}
                    onChange={(e) => setAdjustData({ ...adjustData, checkOut: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="01:30 PM"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Calculated Hours (Decimal)</label>
                <input
                  type="number"
                  step="0.1"
                  value={adjustData.hoursCalculated}
                  onChange={(e) => setAdjustData({ ...adjustData, hoursCalculated: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason for Adjustment (Audit Log)</label>
                <input
                  type="text"
                  value={adjustData.reason}
                  onChange={(e) => setAdjustData({ ...adjustData, reason: e.target.value })}
                  placeholder="e.g. Volunteer forgot to scan check-out QR code"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustRecord(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md"
                >
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
