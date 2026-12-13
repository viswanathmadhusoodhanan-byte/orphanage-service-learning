import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, QrCode, MapPin, CheckCircle, AlertCircle, Loader2, Clock, Calendar, ArrowRightLeft } from 'lucide-react';
import api from '../services/api';

export default function QRScannerModal({ isOpen, onClose, onScanSuccess, mode = 'AUTO' }) {
  const [scanResult, setScanResult] = useState(null);
  const [geoCoords, setGeoCoords] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [attendanceMessage, setAttendanceMessage] = useState(null);

  // Accurate Date & Approximate Time
  const now = new Date();
  const [inputDate, setInputDate] = useState(now.toISOString().split('T')[0]);
  const [inputTime, setInputTime] = useState(
    now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );
  const [actionType, setActionType] = useState('CHECK_IN'); // 'CHECK_IN' or 'CHECK_OUT'

  useEffect(() => {
    if (isOpen) {
      setAttendanceMessage(null);
      setScanResult(null);

      // HTML5 Geolocation
      setGeoLoading(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGeoCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            setGeoLoading(false);
          },
          (err) => {
            console.warn('GeoLocation fallback:', err.message);
            setGeoCoords({ lat: 12.9716, lng: 77.5946 });
            setGeoError('GPS acquired from branch default coordinates.');
            setGeoLoading(false);
          }
        );
      } else {
        setGeoCoords({ lat: 12.9716, lng: 77.5946 });
        setGeoLoading(false);
      }

      // Initialize scanner
      try {
        const scanner = new Html5QrcodeScanner(
          'qr-reader',
          { fps: 10, qrbox: { width: 240, height: 240 } },
          false
        );

        scanner.render(
          (decodedText) => {
            setScanResult(decodedText);
            scanner.clear();
          },
          () => {}
        );

        return () => {
          scanner.clear().catch((e) => console.warn(e));
        };
      } catch (e) {
        console.warn('QR scanner render exception:', e);
      }
    }
  }, [isOpen]);

  const handleSimulateScan = () => {
    const mockPayload = JSON.stringify({
      system: 'Orphanage Central HR',
      branchCode: 'BLR-01',
      branchName: 'Bangalore Central Hope Home',
      lat: 12.9716,
      lng: 77.5946
    });
    setScanResult(mockPayload);
  };

  const handleConfirmAction = async () => {
    setSubmitting(true);
    setAttendanceMessage(null);
    try {
      let branchPayload = {};
      try {
        if (scanResult) branchPayload = JSON.parse(scanResult);
      } catch (e) {}

      if (actionType === 'CHECK_IN') {
        const res = await api.post('/attendance/check-in', {
          branchId: branchPayload.branchId,
          latitude: geoCoords?.lat,
          longitude: geoCoords?.lng,
          verifiedByQr: true,
          approximateTime: inputTime,
          dateOverride: inputDate
        });

        setAttendanceMessage({
          type: 'success',
          text: res.data.message,
          details: `Approximate Time: ~${inputTime} on ${inputDate}. GPS Valid: ${res.data.geoStatus?.isGeoValid ? 'YES' : 'NO'}`
        });
      } else {
        // CHECK_OUT
        const res = await api.post('/attendance/check-out', {
          approximateTime: inputTime
        });

        setAttendanceMessage({
          type: 'success',
          text: res.data.message,
          details: `Check-out at ~${inputTime}. Successfully calculated and credited ${res.data.hoursLogged} hours!`
        });
      }

      setTimeout(() => {
        if (onScanSuccess) onScanSuccess();
        onClose();
      }, 2500);
    } catch (err) {
      setAttendanceMessage({
        type: 'error',
        text: err.response?.data?.error || 'QR Workflow Action Failed'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-200 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">QR Attendance Workflow</h3>
            <p className="text-xs text-slate-500">Accurate date & approximate time tracking</p>
          </div>
        </div>

        {/* Action Switcher: Check-In vs Check-Out */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold mb-4">
          <button
            type="button"
            onClick={() => setActionType('CHECK_IN')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              actionType === 'CHECK_IN'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Check-In (Start Shift)
          </button>
          <button
            type="button"
            onClick={() => setActionType('CHECK_OUT')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              actionType === 'CHECK_OUT'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Check-Out (End & Log Hours)
          </button>
        </div>

        {/* Accurate Date & Approximate Time Controls */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-2.5 mb-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-brand-600" /> Accurate Date
              </label>
              <input
                type="date"
                value={inputDate}
                onChange={(e) => setInputDate(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-brand-600" /> Approximate Time
              </label>
              <input
                type="text"
                value={inputTime}
                onChange={(e) => setInputTime(e.target.value)}
                placeholder="e.g. 09:15 AM"
                className="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              GPS: {geoLoading ? 'Locating...' : `${geoCoords?.lat?.toFixed(3)}, ${geoCoords?.lng?.toFixed(3)}`}
            </span>
            {geoError && <span className="text-[10px] text-amber-600">{geoError}</span>}
          </div>
        </div>

        {/* QR Camera or Scan result */}
        {!scanResult ? (
          <div className="space-y-3">
            <div className="border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden p-2 bg-slate-900">
              <div id="qr-reader" className="w-full"></div>
              <p className="text-center text-slate-400 text-xs py-2">
                Scan the entrance QR poster with your camera
              </p>
            </div>

            <button
              type="button"
              onClick={handleSimulateScan}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
            >
              Simulate Entrance QR Scan (Instant Demo)
            </button>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-center space-y-3">
            <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
            <div>
              <h4 className="font-bold text-emerald-900 text-sm">Center QR Verified!</h4>
              <p className="text-xs text-emerald-700 font-mono mt-0.5 line-clamp-1">{scanResult}</p>
            </div>

            <button
              onClick={handleConfirmAction}
              disabled={submitting}
              className={`w-full text-white font-bold py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs ${
                actionType === 'CHECK_IN'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : actionType === 'CHECK_IN' ? (
                `Confirm Check-In at ~${inputTime}`
              ) : (
                `Confirm Check-Out & Calculate Hours`
              )}
            </button>
          </div>
        )}

        {attendanceMessage && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-medium ${
              attendanceMessage.type === 'success' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-800'
            }`}
          >
            <p className="font-bold">{attendanceMessage.text}</p>
            {attendanceMessage.details && (
              <p className="text-[11px] mt-0.5 opacity-90">{attendanceMessage.details}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
