import React, { useEffect, useState } from 'react';
import api from '../services/api';
import QRGeneratorModal from '../components/QRGeneratorModal';
import { Building2, MapPin, Phone, Mail, QrCode, Heart, Users, Plus, Sparkles } from 'lucide-react';

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBranchForQr, setSelectedBranchForQr] = useState(null);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await api.get('/branches');
      setBranches(res.data.branches);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-brand-600" />
            12 Regional Orphanage Branches
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Centralized directory of all 12 orphanage centers, capacities, contacts, and check-in QR posters.
          </p>
        </div>
        <span className="text-xs font-semibold bg-brand-50 text-brand-700 px-3 py-1.5 rounded-xl border border-brand-200 self-start">
          12 / 12 Active Centers
        </span>
      </div>

      {/* Branch Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {branches.map((b) => {
          const occupancyPct = Math.round(((b.currentChildren || 30) / (b.capacity || 50)) * 100);

          return (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Code & Action */}
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-brand-50 text-brand-700 font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-brand-200">
                    {b.code}
                  </span>
                  <button
                    onClick={() => setSelectedBranchForQr(b)}
                    className="p-1.5 bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-600 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
                    title="Generate QR Poster"
                  >
                    <QrCode className="w-4 h-4 text-brand-600" /> Print QR
                  </button>
                </div>

                <h3 className="font-bold text-slate-800 text-base">{b.name}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  {b.address}, {b.city}
                </p>

                {/* Progress bar for child capacity */}
                <div className="mt-4 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> Children Housed:
                    </span>
                    <strong className="text-slate-800 font-bold">
                      {b.currentChildren} / {b.capacity} ({occupancyPct}%)
                    </strong>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        occupancyPct > 90 ? 'bg-amber-500' : 'bg-brand-600'
                      }`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Contacts Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {b.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {b.email}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Code Modal */}
      {selectedBranchForQr && (
        <QRGeneratorModal
          isOpen={!!selectedBranchForQr}
          onClose={() => setSelectedBranchForQr(null)}
          branch={selectedBranchForQr}
        />
      )}
    </div>
  );
}
