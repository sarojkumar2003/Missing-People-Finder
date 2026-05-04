import React, { useState, useEffect } from "react";
import { Phone, Search, MapPin, Signal, Radio, Navigation } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { lookupIndianNumber, TELECOM_CIRCLES } from "../../data/indianPrefixDB";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const FlyTo = ({ coords }) => {
  const map = useMap();
  useEffect(() => { if (coords) map.flyTo(coords, 14, { duration: 1.5 }); }, [coords, map]);
  return null;
};

const PhoneLocator = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const lookup = () => {
    setError(""); setResult(null);
    if (!phoneNumber.replace(/\D/g, "")) { setError("Enter a valid phone number."); return; }
    const r = lookupIndianNumber(phoneNumber);
    if (!r) { setError("Unrecognised number. Use a valid 10-digit Indian mobile."); return; }
    r.cityName = TELECOM_CIRCLES[r.circleKey]?.city || r.stateName;
    setResult(r);
  };

  return (
    <div className="bg-[#0f172a] rounded-2xl border border-white/5 overflow-hidden shadow-2xl relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
      <div className="relative z-10 p-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-purple-600/20 rounded-2xl flex items-center justify-center text-purple-500 border border-purple-500/30">
            <Radio className="animate-pulse" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Phone Locator</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">TRAI Prefix DB • Google Maps • Instant Lookup</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Target Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input type="text" placeholder="+91 99999 99999" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} onKeyDown={(e) => e.key === "Enter" && lookup()}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white font-mono placeholder:text-slate-700 focus:border-purple-500 focus:outline-none transition-all" />
              </div>
            </div>
            <button onClick={lookup} disabled={!phoneNumber}
              className="w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-4 bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <Search size={18} /> LOCATE NUMBER
            </button>
            {error && <p className="text-sm text-red-400 bg-red-900/20 p-3 rounded-xl border border-red-500/20">{error}</p>}

            {result && (
              <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2"><Signal size={10} /> Intelligence Report</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-3 rounded-xl"><p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Operator</p><p className="font-bold text-sm text-white">{result.operatorName}</p></div>
                  <div className="bg-white/5 p-3 rounded-xl"><p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Type</p><p className="font-bold text-sm text-white">MOBILE</p></div>
                  <div className="bg-white/5 p-3 rounded-xl col-span-2">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Registered City</p>
                    <p className="font-bold text-sm text-white flex items-center gap-2"><MapPin size={12} className="text-emerald-400" />{result.cityName}</p>
                    <p className="text-[9px] text-slate-400 mt-1">{result.stateName} • {result.coords[0].toFixed(4)}°N, {result.coords[1].toFixed(4)}°E</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Map Panel */}
          <div className="bg-slate-900 rounded-2xl border border-white/10 overflow-hidden flex flex-col" style={{ minHeight: "420px" }}>
            {result ? (
              <>
                <MapContainer center={result.coords} zoom={12} scrollWheelZoom={true} style={{ flex: 1, minHeight: "300px" }}>
                  <TileLayer attribution="&copy; Google Maps" url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" />
                  <FlyTo coords={result.coords} />
                  <Marker position={result.coords}><Popup><b>{result.cityName}</b><br/>{result.operatorName}</Popup></Marker>
                  <CircleMarker center={result.coords} radius={60} pathOptions={{ color: '#a855f7', fillColor: '#a855f7', fillOpacity: 0.08, weight: 1, dashArray: '6 4' }} />
                </MapContainer>
                <div className="p-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2"><MapPin size={14} className="text-purple-400" /><span className="text-xs text-white font-bold">{result.cityName}</span></div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-400 font-mono">{result.coords[0]?.toFixed(4)}°N</p>
                    <p className="text-[9px] text-slate-400 font-mono">{result.coords[1]?.toFixed(4)}°E</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <Navigation className="text-slate-700 mx-auto mb-4" size={64} />
                <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.3em]">Enter Number to Begin</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneLocator;
