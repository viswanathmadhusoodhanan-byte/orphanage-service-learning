import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { GraduationCap, Download, CheckCircle, Clock, FileText, Sparkles, Building2 } from 'lucide-react';

export default function Internships() {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const res = await api.get('/internships');
      setInternships(res.data.internships);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCertificate = (internshipId, name) => {
    window.open(`/api/internships/${internshipId}/certificate`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-brand-600" />
            Social Impact Internships & PDF Certificates
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Tracking university interns, projects, timeline, and automated PDF Certificate generation.
          </p>
        </div>
      </div>

      {/* Internships Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {internships.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-200">
                  {item.university}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    item.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="font-bold text-slate-800 text-lg">{item.user?.name}</h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {item.user?.branch?.name || 'Central Branch'}
              </p>

              <div className="my-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">PROJECT TITLE</span>
                  <p className="font-semibold text-slate-800">{item.projectTitle}</p>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200/60 text-slate-600">
                  <span>Mentor: <strong>{item.mentorName}</strong></span>
                  <span>Duration: <strong>{item.startDate} to {item.endDate}</strong></span>
                </div>
              </div>
            </div>

            {/* Certificate Action */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                {item.certificateIssued ? 'Certificate Ready' : 'In Progress'}
              </span>

              <button
                onClick={() => handleDownloadCertificate(item.id, item.user?.name)}
                className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download PDF Certificate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
