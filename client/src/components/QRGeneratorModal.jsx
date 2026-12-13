import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Printer, Download, Building2 } from 'lucide-react';

export default function QRGeneratorModal({ isOpen, onClose, branch }) {
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    if (isOpen && branch) {
      const payload = JSON.stringify({
        system: 'Orphanage Central HR',
        branchCode: branch.code,
        branchId: branch.id,
        branchName: branch.name,
        lat: branch.latitude,
        lng: branch.longitude
      });

      QRCode.toDataURL(payload, { width: 300, margin: 2 }, (err, url) => {
        if (!err) setQrUrl(url);
      });
    }
  }, [isOpen, branch]);

  if (!isOpen || !branch) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative border border-slate-200 text-center animate-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-3 bg-brand-50 text-brand-600 rounded-xl inline-block mb-3">
          <Building2 className="w-6 h-6" />
        </div>

        <h3 className="font-bold text-slate-800 text-lg">{branch.name}</h3>
        <p className="text-xs text-slate-500 mb-4 font-mono">{branch.code} • {branch.city}</p>

        <div className="bg-slate-50 border-2 border-dashed border-slate-300 p-4 rounded-2xl inline-block mb-4">
          {qrUrl ? (
            <img src={qrUrl} alt="Branch QR Code" className="w-48 h-48 mx-auto" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-400">
              Generating QR...
            </div>
          )}
          <p className="text-[11px] text-slate-500 font-medium mt-2">
            Entrance Check-in QR Poster
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href={qrUrl}
            download={`QR_${branch.code}.png`}
            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" /> Download QR
          </a>
          <button
            onClick={() => window.print()}
            className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print Poster
          </button>
        </div>
      </div>
    </div>
  );
}
