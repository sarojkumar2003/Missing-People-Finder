import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

/**
 * Automaticaly fits the map view to contain all markers
 */
const FitBounds = ({ cases }) => {
  const map = useMap();
  useEffect(() => {
    if (cases && cases.length > 0) {
      const bounds = L.latLngBounds(cases.map(c => [c.locationData.lat, c.locationData.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [cases, map]);
  return null;
};

const CaseMap = ({ cases = [], height = "400px" }) => {
  // Center of the map (defaulting to a central point if no cases)
  const defaultCenter = [20.5937, 78.9629]; // India center-ish
  
  // Custom icons for different case types
  const missingIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  const foundIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // Only display cases that have highly accurate, city-level geocoded coordinates.
  // We exclude cases with no `city` property because they are generic country-level matches
  // that force the map to zoom all the way out across the world.
  const mappedCases = cases.filter(c => 
    c.locationData && 
    c.locationData.lat !== 0 && 
    c.locationData.lat !== undefined &&
    c.locationData.city && 
    c.locationData.city.trim() !== ""
  );

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-md relative" style={{ height }}>
      {/* City Precision HUD Overlay */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur-md p-3 rounded-xl border border-slate-200 shadow-lg pointer-events-none">
         <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1">Precision Tracking</p>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <p className="text-[9px] font-bold text-slate-500 uppercase">City Level Detail Enabled</p>
         </div>
      </div>

      <MapContainer 
        center={defaultCenter} 
        zoom={5} 
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <FitBounds cases={mappedCases} />

        {mappedCases.map((c, idx) => (
          <Marker 
            key={c._id || idx} 
            position={[c.locationData.lat, c.locationData.lng]}
            icon={c.caseType === 'found' ? foundIcon : missingIcon}
          >
            <Popup className="custom-popup">
              <div className="p-1 min-w-[180px]">
                <p className="font-bold text-slate-900 border-b mb-2 pb-1 uppercase tracking-tighter italic">
                  {c.caseType === 'found' ? 'FOUND PERSON' : 'MISSING PERSON'}
                </p>
                <div className="flex gap-3 items-center">
                  {c.photo && (
                    <img 
                       src={c.photo.startsWith('http') ? c.photo : `http://localhost:5000${c.photo}`} 
                       alt="Subject" 
                       className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-sm"
                    />
                  )}
                  <div className="min-w-0">
                    <h4 className="font-black text-sm text-slate-900 leading-tight truncate">{c.fullName || "IDENTIFIED"}</h4>
                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-0.5 truncate">
                      {c.locationData.city || c.lastSeenLocation || "STREET_LEVEL"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                   <div className="bg-slate-100 px-2 py-0.5 rounded text-[9px] font-black text-slate-600 uppercase">AGE: {c.age}</div>
                   <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${c.verificationStatus === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                     {c.verificationStatus}
                   </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Heatmap intensity simulated with circles */}
        {mappedCases.filter(c => c.caseType === 'missing').map((c, i) => (
          <CircleMarker 
            key={`heat-${i}`}
            center={[c.locationData.lat, c.locationData.lng]}
            radius={20}
            pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.1, weight: 0 }}
          />
        ))}
      </MapContainer>
    </div>
  );
};

export default CaseMap;
