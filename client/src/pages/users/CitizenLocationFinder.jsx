import React, { useState, useEffect } from "react";
import { MapPin, Phone, Search, Navigation, RefreshCw, Share2, CheckCircle, Signal, Locate } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { lookupIndianNumber, TELECOM_CIRCLES } from "../../data/indianPrefixDB";
import api from "../../config/apiConfig";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const phoneIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const FlyTo = ({ coords, zoom = 14 }) => {
  const map = useMap();
  useEffect(() => { if (coords) map.flyTo(coords, zoom, { duration: 1.5 }); }, [coords, map, zoom]);
  return null;
};

export default function CitizenLocationFinder() {
  const [userCoords, setUserCoords] = useState(null);
  const [locationName, setLocationName] = useState("");
  const [gpsStatus, setGpsStatus] = useState("idle");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneResult, setPhoneResult] = useState(null);
  const [phoneError, setPhoneError] = useState("");
  const [shared, setShared] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);

  const acquireLocation = () => {
    setGpsStatus("acquiring");
    if (!navigator.geolocation) { setGpsStatus("denied"); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setFlyTarget([latitude, longitude]);
        setGpsStatus("success");
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          const name = data.address.suburb || data.address.neighbourhood || data.address.city || data.address.town || data.address.state || "Your Location";
          setLocationName(name);
          
          // Report to backend
          await api.post("/tracking/report-location", {
            lat: latitude,
            lng: longitude,
            name: name,
            phone: phoneNumber // Optional
          });
        } catch (err) { 
          console.error("Geocoding or Reporting error:", err);
          setLocationName("Your Location"); 
        }
      },
      () => setGpsStatus("denied"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => { acquireLocation(); }, []);

  const lookupPhone = () => {
    setPhoneError(""); setPhoneResult(null);
    if (!phoneNumber.replace(/\D/g, "")) { setPhoneError("Please enter a valid phone number."); return; }
    const result = lookupIndianNumber(phoneNumber);
    if (!result) { setPhoneError("Could not identify. Try a valid 10-digit Indian mobile number."); return; }
    result.cityName = TELECOM_CIRCLES[result.circleKey]?.city || result.stateName;
    setPhoneResult(result);
    setFlyTarget(result.coords);
  };

  const shareLocation = () => {
    if (!userCoords) return;
    navigator.clipboard.writeText(`https://www.google.com/maps?q=${userCoords.lat},${userCoords.lng}`);
    setShared(true); setTimeout(() => setShared(false), 3000);
  };

  const mapCenter = userCoords ? [userCoords.lat, userCoords.lng] : [20.5937, 78.9629];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Hero */}
      <section className="relative bg-slate-900 border-b border-slate-800 overflow-hidden pt-24 pb-16">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-600/20 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-blue-600/20 blur-[100px]" />
        </div>
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm font-medium mb-6">
            <Locate size={16} /><span>GPS & Telecom Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Find <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">Current Location</span>
          </h1>
          <p className="mt-4 text-slate-300 text-lg max-w-2xl mx-auto">
            View your live GPS location on Google Maps or look up any Indian mobile number to find its registered telecom region.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left Panel */}
          <div className="space-y-6">
            {/* GPS Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100"><Navigation size={20} /></div>
                <div><h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Your GPS Location</h3><p className="text-xs text-slate-500">Live device coordinates</p></div>
              </div>
              {gpsStatus === "acquiring" && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-medium text-blue-700">Acquiring GPS signal...</span>
                </div>
              )}
              {gpsStatus === "success" && userCoords && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <CheckCircle size={16} className="text-emerald-500" />
                    <span className="text-sm font-bold text-emerald-700">{locationName}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl text-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Latitude</p>
                      <p className="font-mono text-sm font-bold text-slate-800">{userCoords.lat.toFixed(5)}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl text-center">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Longitude</p>
                      <p className="font-mono text-sm font-bold text-slate-800">{userCoords.lng.toFixed(5)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={acquireLocation} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider transition-all"><RefreshCw size={14} /> Refresh</button>
                    <button onClick={shareLocation} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold uppercase tracking-wider transition-all">
                      {shared ? <><CheckCircle size={14} /> Copied!</> : <><Share2 size={14} /> Share</>}
                    </button>
                  </div>
                </div>
              )}
              {gpsStatus === "denied" && (
                <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 space-y-3">
                  <p className="text-sm font-medium text-rose-700">Location access denied.</p>
                  <button onClick={acquireLocation} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider transition-all">Retry GPS</button>
                </div>
              )}
              {gpsStatus === "idle" && (
                <button onClick={acquireLocation} className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"><Locate size={18} /> Get My Location</button>
              )}
            </div>

            {/* Phone Lookup Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100"><Phone size={20} /></div>
                <div><h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Phone Number Lookup</h3><p className="text-xs text-slate-500">Find telecom region</p></div>
              </div>
              <div className="relative mb-3">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input type="text" placeholder="+91 99999 99999" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} onKeyDown={(e) => e.key === "Enter" && lookupPhone()}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-slate-800 font-mono placeholder:text-slate-300 focus:border-blue-400 focus:outline-none transition-all text-sm" />
              </div>
              <button onClick={lookupPhone} disabled={!phoneNumber} className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-40 flex items-center justify-center gap-2"><Search size={16} /> Lookup Number</button>
              {phoneError && <p className="mt-3 text-sm text-rose-600 font-medium bg-rose-50 p-3 rounded-xl border border-rose-100">{phoneError}</p>}
              {phoneResult && (
                <div className="mt-4 space-y-3">
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-blue-700"><Signal size={14} /><span className="text-xs font-bold uppercase tracking-wider">Telecom Intelligence</span></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white p-3 rounded-lg"><p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Operator</p><p className="text-sm font-bold text-slate-800">{phoneResult.operatorName}</p></div>
                      <div className="bg-white p-3 rounded-lg"><p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Type</p><p className="text-sm font-bold text-slate-800">Mobile</p></div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Registered City</p>
                      <p className="text-sm font-bold text-slate-800 flex items-center gap-2"><MapPin size={14} className="text-blue-500" />{phoneResult.cityName}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{phoneResult.stateName} • {phoneResult.coords[0].toFixed(4)}°N, {phoneResult.coords[1].toFixed(4)}°E</p>
                    </div>
                  </div>
                  <button onClick={() => setFlyTarget(phoneResult.coords)} className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"><MapPin size={14} /> Center Map</button>
                </div>
              )}
            </div>
          </div>

          {/* Map Panel */}
          <div className="xl:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" style={{ minHeight: "600px" }}>
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" /><h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Live Map View</h3></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Google Maps Tiles</span>
              </div>
              <MapContainer center={mapCenter} zoom={userCoords ? 14 : 5} scrollWheelZoom={true} style={{ height: "560px", width: "100%" }}>
                <TileLayer attribution="&copy; Google Maps" url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" />
                {flyTarget && <FlyTo coords={flyTarget} zoom={14} />}
                {userCoords && (
                  <>
                    <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}><Popup><b>📍 Your Location</b><br/>{locationName}</Popup></Marker>
                    <CircleMarker center={[userCoords.lat, userCoords.lng]} radius={40} pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.08, weight: 1.5, dashArray: '6 4' }} />
                  </>
                )}
                {phoneResult && (
                  <>
                    <Marker position={phoneResult.coords} icon={phoneIcon}><Popup><b>📱 {phoneResult.cityName}</b><br/>{phoneResult.operatorName}</Popup></Marker>
                    <CircleMarker center={phoneResult.coords} radius={50} pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.08, weight: 1.5, dashArray: '6 4' }} />
                  </>
                )}
              </MapContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-6 px-2">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500" /><span className="text-xs font-medium text-slate-600">Your GPS Location</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-xs font-medium text-slate-600">Phone Number Region</span></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
