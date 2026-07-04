import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Shield, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import api from "../../config/apiConfig";

const AlertTracker = () => {
  const { trackingId } = useParams();
  const [status, setStatus] = useState("idle"); // idle | requesting | captured | denied | unsupported
  const [coords, setCoords] = useState(null);

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }

    setStatus("requesting");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng, accuracy } = position.coords;
        setCoords({ lat, lng, accuracy });

        try {
          await api.post(`/tracking/capture/${trackingId}`, {
            lat,
            lng,
            accuracy,
            consentMethod: "browser-geolocation-button",
          });
          setStatus("captured");
        } catch {
          setStatus("denied");
        }
      },
      async (error) => {
        setStatus("denied");
        try {
          await api.post(`/tracking/capture/${trackingId}`, {
            lat: null,
            lng: null,
            accuracy: null,
            error: error.message,
            consentMethod: "browser-geolocation-button",
          });
        } catch {}
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl">
        <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-blue-500/40">
          <Shield className="text-blue-400" size={36} />
        </div>

        <h1 className="text-2xl font-black text-white mb-2">Missing Person Location Request</h1>
        <p className="text-blue-300 text-sm font-semibold mb-1 uppercase tracking-widest">
          People Finder Verification
        </p>
        <div className="w-16 h-0.5 bg-blue-500/50 mx-auto my-6" />

        {status === "idle" && (
          <div>
            <h2 className="text-lg font-bold text-white mb-3">Share Your Current Location</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              An authorized missing person search request needs your current GPS location. Your browser will ask for
              permission before anything is shared.
            </p>
            <button
              onClick={captureLocation}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <MapPin size={18} /> Share My Location
            </button>
            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
              Only your coordinates, approximate accuracy, browser metadata, and timestamp are sent to the request dashboard.
            </p>
          </div>
        )}

        {status === "requesting" && (
          <div>
            <Loader2 className="text-blue-400 animate-spin mx-auto mb-6" size={56} />
            <h2 className="text-lg font-bold text-white mb-3">Waiting For Permission</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Please allow location access in your browser prompt to submit your exact GPS coordinates.
            </p>
          </div>
        )}

        {status === "captured" && (
          <div>
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-emerald-400" size={36} />
            </div>
            <h2 className="text-lg font-bold text-white mb-3">Location Shared</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Thank you. Your GPS location has been submitted to the search team.
            </p>
            {coords && (
              <div className="mt-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-left">
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-2">Submitted GPS</p>
                <p className="font-mono text-xs text-white">Lat: {coords.lat.toFixed(6)}</p>
                <p className="font-mono text-xs text-white">Lng: {coords.lng.toFixed(6)}</p>
                <p className="font-mono text-xs text-white">Accuracy: +/- {Math.round(coords.accuracy || 0)}m</p>
              </div>
            )}
          </div>
        )}

        {(status === "denied" || status === "unsupported") && (
          <div>
            <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-amber-400" size={36} />
            </div>
            <h2 className="text-lg font-bold text-white mb-3">
              {status === "unsupported" ? "Location Not Supported" : "Location Not Shared"}
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              {status === "unsupported"
                ? "This browser does not support GPS location sharing."
                : "Location permission was blocked. You can refresh this page and allow location access if you want to help the search team."}
            </p>
            {status === "denied" && (
              <button
                onClick={captureLocation}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-2xl transition-all"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        <div className="mt-8 border-t border-white/5 pt-6 text-[10px] text-slate-600 uppercase tracking-widest">
          Consent-based location request
        </div>
      </div>
    </div>
  );
};

export default AlertTracker;
