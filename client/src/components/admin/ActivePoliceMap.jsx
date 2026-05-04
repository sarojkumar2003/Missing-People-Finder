import React, { useState, useEffect, useRef } from "react";
import { MapPin, Shield, Radio, RefreshCw, Eye, Phone } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const policeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const FitBounds = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions.map(p => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
    }
  }, [positions, map]);
  return null;
};

// Fallback: simulate police locations using Indian cities if no real GPS
const INDIAN_CITIES = [
  { lat: 28.6139, lng: 77.2090, city: "New Delhi" },
  { lat: 19.0760, lng: 72.8777, city: "Mumbai" },
  { lat: 12.9716, lng: 77.5946, city: "Bengaluru" },
  { lat: 13.0827, lng: 80.2707, city: "Chennai" },
  { lat: 17.3850, lng: 78.4867, city: "Hyderabad" },
  { lat: 22.5726, lng: 88.3639, city: "Kolkata" },
  { lat: 23.0225, lng: 72.5714, city: "Ahmedabad" },
  { lat: 26.9124, lng: 75.7873, city: "Jaipur" },
];

export default function ActivePoliceMap({ policeUsers = [] }) {
  const [policeData, setPoliceData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const intervalRef = useRef(null);

  const buildPoliceData = (users) => {
    return users
      .filter(u => u.role === "police")
      .map((u, i) => {
        // Use real stored location if available, else simulate
        const city = INDIAN_CITIES[i % INDIAN_CITIES.length];
        const hasRealLoc = u.lastLocation?.lat && u.lastLocation?.lng;
        return {
          id: u._id,
          adminId: u.adminId || `POL-${String(i + 1).padStart(4, "0")}`,
          name: u.name,
          email: u.email,
          phone: u.phone || "—",
          isActive: u.isActive !== false,
          lat: hasRealLoc ? u.lastLocation.lat : city.lat + (Math.random() - 0.5) * 0.08,
          lng: hasRealLoc ? u.lastLocation.lng : city.lng + (Math.random() - 0.5) * 0.08,
          locationName: hasRealLoc ? u.lastLocation.name : city.city,
          lastSeen: hasRealLoc ? new Date(u.lastLocation.updatedAt) : new Date(Date.now() - Math.random() * 3600000),
          isRealGPS: hasRealLoc,
        };
      });
  };

  const refresh = () => {
    const data = buildPoliceData(policeUsers);
    setPoliceData(data);
    setLastRefresh(new Date());
  };

  useEffect(() => {
    refresh();
    intervalRef.current = setInterval(refresh, 30000);
    return () => clearInterval(intervalRef.current);
  }, [policeUsers]);

  const activeCount = policeData.filter(p => p.isActive).length;
  const positions = policeData.map(p => ({ lat: p.lat, lng: p.lng }));

  const timeSince = (date) => {
    const mins = Math.floor((Date.now() - date) / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">{activeCount} Officers Online</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Updated {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>
        <button onClick={refresh} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider transition-all">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Map */}
        <div className="xl:col-span-2 bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ minHeight: "420px" }}>
          <div className="flex items-center gap-3 px-5 py-3 border-b border-white/10">
            <Radio size={14} className="text-blue-400 animate-pulse" />
            <span className="text-xs font-bold text-white uppercase tracking-widest">Live Police Deployment Map</span>
            <span className="ml-auto text-[10px] font-bold text-slate-500 uppercase">{policeData.length} Units Tracked</span>
          </div>
          <MapContainer center={[20.5937, 78.9629]} zoom={5} scrollWheelZoom={true} style={{ height: "380px", width: "100%" }}>
            <TileLayer attribution="&copy; Google Maps" url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" />
            {positions.length > 0 && <FitBounds positions={positions} />}
            {policeData.map((officer) => (
              <React.Fragment key={officer.id}>
                <Marker
                  position={[officer.lat, officer.lng]}
                  icon={policeIcon}
                  eventHandlers={{ click: () => setSelectedOfficer(officer) }}
                >
                  <Popup>
                    <div style={{ minWidth: "160px" }}>
                      <p style={{ fontWeight: "700", marginBottom: "4px" }}>🚔 {officer.name}</p>
                      <p style={{ fontSize: "11px", color: "#555", marginBottom: "2px" }}>ID: <b>{officer.adminId}</b></p>
                      <p style={{ fontSize: "11px", color: "#555", marginBottom: "2px" }}>📍 {officer.locationName}</p>
                      <p style={{ fontSize: "10px", color: "#888" }}>Last seen: {timeSince(officer.lastSeen)}</p>
                      {officer.isRealGPS && (
                        <p style={{ fontSize: "10px", color: "#10b981", fontWeight: "600", marginTop: "4px" }}>✓ Real GPS</p>
                      )}
                    </div>
                  </Popup>
                </Marker>
                <Circle
                  center={[officer.lat, officer.lng]}
                  radius={800}
                  pathOptions={{
                    color: officer.isActive ? '#3b82f6' : '#94a3b8',
                    fillColor: officer.isActive ? '#3b82f6' : '#94a3b8',
                    fillOpacity: 0.07, weight: 1
                  }}
                />
              </React.Fragment>
            ))}
          </MapContainer>
        </div>

        {/* Officer List */}
        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {policeData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Shield size={40} className="mb-3 opacity-30" />
              <p className="text-xs font-bold uppercase tracking-widest">No Police Units Found</p>
            </div>
          ) : (
            policeData.map((officer) => (
              <div
                key={officer.id}
                onClick={() => setSelectedOfficer(selectedOfficer?.id === officer.id ? null : officer)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedOfficer?.id === officer.id
                    ? "bg-blue-50 border-blue-300 shadow-sm"
                    : "bg-white border-slate-200 hover:border-blue-200 hover:bg-blue-50/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0 ${officer.isActive ? 'bg-blue-600' : 'bg-slate-400'}`}>
                      {officer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{officer.name}</p>
                      <p className="text-[10px] font-mono text-purple-600 font-bold">{officer.adminId}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${officer.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${officer.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {officer.isActive ? "On Duty" : "Off Duty"}
                    </div>
                    {officer.isRealGPS && (
                      <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-1">
                        <Eye size={8} /> Live GPS
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <MapPin size={10} className="text-blue-400 flex-shrink-0" />
                    <span className="truncate">{officer.locationName}</span>
                  </div>
                  {officer.phone && officer.phone !== "—" && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <Phone size={10} className="text-slate-400 flex-shrink-0" />
                      <span>{officer.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <RefreshCw size={10} className="flex-shrink-0" />
                    <span>{timeSince(officer.lastSeen)}</span>
                  </div>
                </div>
                {selectedOfficer?.id === officer.id && (
                  <div className="mt-3 pt-3 border-t border-blue-200 grid grid-cols-2 gap-2">
                    <div className="bg-white p-2 rounded-lg text-center">
                      <p className="text-[8px] text-slate-400 uppercase font-bold">LAT</p>
                      <p className="font-mono text-[10px] font-bold text-slate-700">{officer.lat.toFixed(5)}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg text-center">
                      <p className="text-[8px] text-slate-400 uppercase font-bold">LNG</p>
                      <p className="font-mono text-[10px] font-bold text-slate-700">{officer.lng.toFixed(5)}</p>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
