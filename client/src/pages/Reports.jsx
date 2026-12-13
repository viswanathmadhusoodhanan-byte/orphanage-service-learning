import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { FileBarChart2, Download, FileSpreadsheet, FileText, CheckCircle2, TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

export default function Reports() {
  const [branches, setBranches] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => {
      setBranches(res.data.branchStats);
    });
  }, []);

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      window.open('/api/reports/excel/attendance', '_blank');
    } catch (err) {
      alert('Failed to export Excel report');
    } finally {
      setExporting(false);
    }
  };

  const chartData = branches.map((b) => ({
    name: b.code,
    staff: b.staffCount || 4,
    volunteers: b.volunteerCount || 2,
    children: b.children || 40
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileBarChart2 className="w-6 h-6 text-brand-600" />
            Central HR Reports & Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate attendance summary sheets, volunteer activity metrics, and Excel (.xlsx) downloads.
          </p>
        </div>

        <button
          onClick={handleExportExcel}
          disabled={exporting}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm self-start"
        >
          <FileSpreadsheet className="w-4 h-4" /> Download Excel Attendance Report (.xlsx)
        </button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-600" /> Staff & Volunteer Ratio Per Branch
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', color: '#FFF', borderRadius: '10px' }} />
                <Bar dataKey="staff" name="Staff Members" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="volunteers" name="Volunteers" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Report Types List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-1">Available HR Report Generators</h3>
            <p className="text-xs text-slate-500 mb-4">Export customized reports for executive audits and compliance</p>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">Monthly Branch Attendance Master Sheet</h4>
                  <p className="text-[11px] text-slate-500">Includes QR verification & GPS location accuracy data</p>
                </div>
                <button onClick={handleExportExcel} className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">Volunteer Hours & Social Engagement Report</h4>
                  <p className="text-[11px] text-slate-500">Logged weekend hours & teaching contributions</p>
                </div>
                <button onClick={handleExportExcel} className="p-2 bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-lg text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">Child Capacity & Caregiver Ratio Audit</h4>
                  <p className="text-[11px] text-slate-500">12 Orphanage branches compliance data</p>
                </div>
                <button onClick={handleExportExcel} className="p-2 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
