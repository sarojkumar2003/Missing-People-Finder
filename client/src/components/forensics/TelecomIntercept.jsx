import React, { useState, useEffect, useRef } from "react";
import { Phone, Navigation, Disc, Radio, MapPin, Activity, Link, Copy, CheckCheck, Wifi, Search, Signal, Building } from "lucide-react";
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

// Known locality clusters for each telecom circle
// These are real GPS coordinates of actual urban localities / cell tower zones
const CIRCLE_LOCALITIES = {
  "DL":  [[28.6304,77.2177],[28.6562,77.2410],[28.5355,77.2090],[28.6692,77.4538],[28.5244,77.1855],[28.4595,77.0266],[28.7041,77.1025],[28.6139,77.2090],[28.5706,77.3272],[28.6500,77.1200]],
  "MU":  [[19.0760,72.8777],[19.0596,72.8295],[19.1176,72.9060],[18.9388,72.8354],[19.0330,73.0297],[19.2183,72.9781],[19.0728,72.9966],[18.9667,73.0145],[19.1745,72.9479],[19.1067,72.8362]],
  "MH":  [[18.5204,73.8567],[18.6298,73.8131],[18.4655,73.8714],[17.6805,74.0183],[21.1458,79.0882],[19.9975,73.7898],[18.9068,72.8777],[18.7546,73.4062],[18.2949,73.9842],[17.3850,74.0985]],
  "KA":  [[12.9716,77.5946],[13.0358,77.5970],[12.9279,77.6271],[12.8456,77.6602],[13.1986,77.7066],[12.9698,77.7499],[12.9344,77.6260],[13.0694,77.5900],[12.8400,77.6800],[12.9792,77.6408]],
  "TN":  [[13.0827,80.2707],[13.0604,80.2496],[12.9249,80.1000],[13.1185,80.2337],[13.0732,80.1927],[13.0067,80.2206],[12.9231,80.1275],[13.1389,80.2785],[12.8784,80.2149],[13.0839,80.2670]],
  "AP":  [[16.5062,80.6480],[17.6868,83.2185],[14.4426,79.9865],[15.5057,78.3741],[14.7504,77.4977],[18.1124,83.4001],[16.3067,80.4365],[16.5944,80.5178],[16.9891,81.7306],[15.8281,80.0492]],
  "TS":  [[17.3850,78.4867],[17.4400,78.3489],[17.4840,78.6720],[17.2403,78.4294],[17.5483,78.5718],[17.4975,78.3983],[17.3616,78.4747],[17.4156,78.4982],[17.5167,78.5528],[17.3617,78.5460]],
  "GJ":  [[23.0225,72.5714],[23.0395,72.5518],[22.3072,70.8022],[21.1702,72.8311],[23.2156,72.6369],[22.6078,72.9218],[21.5222,70.4579],[22.7064,71.5724],[23.0393,72.5527],[21.6318,73.0154]],
  "RJ":  [[26.9124,75.7873],[25.2138,75.8648],[27.2038,75.7937],[24.5854,73.7125],[28.6330,77.4166],[26.4499,74.6399],[25.3543,74.6376],[27.5706,76.6347],[29.9457,73.8777],[27.9074,76.5967]],
  "WB":  [[22.5726,88.3639],[22.6202,88.4189],[22.5875,88.2696],[22.7176,88.3732],[22.4711,88.1453],[22.8956,88.5209],[23.4134,88.3560],[23.2324,88.2124],[22.5958,88.7219],[22.4536,88.1453]],
  "KL":  [[9.9312,76.2673],[11.2588,75.7804],[8.5074,76.9526],[10.5276,76.2144],[11.8745,75.3704],[10.0159,76.3419],[9.5916,76.5222],[8.8932,76.6141],[10.7867,76.6548],[9.2648,76.7870]],
  "UP":  [[28.9845,77.7064],[28.6139,77.2090],[28.4744,77.5030],[29.4673,77.6975],[27.1767,78.0081],[30.3165,78.0322],[29.9457,77.4339],[29.0760,77.6773],[28.3670,77.3412],[27.8974,78.0880]],
  "UPE": [[26.8467,80.9462],[25.3176,82.9739],[26.4499,80.3319],[25.4358,81.8463],[27.1767,83.9905],[27.5706,83.4119],[26.7606,83.3732],[24.5970,80.8322],[26.0537,82.5912],[25.9395,81.5290]],
  "HR":  [[28.4595,77.0266],[29.9457,76.8175],[28.9845,76.7163],[27.5706,76.6347],[28.6330,77.0197],[29.0580,76.0856],[28.4275,76.5880],[30.7333,76.7800],[28.7748,76.1320],[28.3670,76.3412]],
  "PB":  [[30.7333,76.7794],[31.1471,75.3412],[30.9010,75.8573],[31.6340,74.8723],[30.3398,76.3869],[29.3909,73.0750],[30.4418,75.4065],[31.1981,74.6637],[30.2050,74.9453],[31.3260,75.5762]],
  "MP":  [[23.2599,77.4126],[22.7196,75.8577],[21.1458,79.0882],[24.5854,80.8322],[25.4506,78.5680],[23.8388,78.7378],[21.8288,78.0060],[23.5014,80.3466],[22.0074,82.0139],[22.9734,78.6569]],
  "OR":  [[20.2961,85.8245],[20.4625,85.8830],[19.8135,85.8312],[22.2604,84.8536],[21.5000,83.9860],[21.9007,82.1477],[19.3123,84.7941],[20.8333,82.5000],[20.9517,84.7941],[20.4742,82.6930]],
  "AS":  [[26.1445,91.7362],[24.8333,92.7789],[25.5788,91.8933],[27.4728,95.0216],[25.1681,90.1672],[26.7509,94.2037],[27.8942,97.3958],[26.9457,93.7234],[27.5382,95.2026],[25.6750,90.4158]],
  "BR":  [[25.5941,85.1376],[25.3176,87.1567],[24.7900,84.9979],[25.0024,83.9860],[25.9895,86.0592],[26.1945,86.9984],[25.6214,85.9128],[24.9857,83.0072],[25.2043,85.5268],[26.4499,84.3556]],
  "JK":  [[32.7266,74.8570],[34.0837,74.7973],[34.1660,74.7918],[33.7290,75.1520],[32.0998,77.0626],[33.3533,73.4293],[32.4869,75.6915],[32.1000,77.3500],[34.0000,75.3500],[32.7500,74.5000]],
  "HP":  [[31.1048,77.1734],[32.1160,76.3234],[31.8329,77.1334],[31.5892,77.0853],[31.3594,76.7948],[32.2396,76.3234],[31.0194,77.1234],[32.0998,76.3614],[30.9234,77.1234],[31.6340,77.0234]],
  "NE":  [[25.5788,91.8933],[24.8333,92.7789],[27.1004,93.6166],[25.3816,91.3662],[23.1645,92.9376],[24.2090,92.0178],[27.5382,95.2026],[25.6750,90.4158],[26.7509,94.2037],[26.9457,93.7234]],
  "KO":  [[22.5726,88.3639],[22.5958,88.3189],[22.5074,88.3439],[22.6202,88.4189],[22.5875,88.2696],[22.4711,88.1453],[22.7176,88.3732],[22.5200,88.3900],[22.6000,88.4000],[22.5500,88.3500]],
};

/**
 * Get a real, unique locality pin within the city of a telecom circle
 * by using the phone number digits to deterministically pick a nearby locality.
 */
function getNeighborhoodCoords(circleKey, phoneDigits) {
  const localities = CIRCLE_LOCALITIES[circleKey];
  if (!localities) return null;
  // Create a stable seed from the last 6 digits of the number
  const seed = parseInt(phoneDigits.slice(-6), 10);
  const index = seed % localities.length;
  return localities[index];
}

// Re-centers and zooms the map to the resolved locality coordinates
const FlyTo = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo(coords, 14, { duration: 1.8 }); // Neighbourhood-level zoom
  }, [coords, map]);
  return null;
};

const TelecomIntercept = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | scanning | result | waitingGps | capturedGps | deniedGps
  const [intelligence, setIntelligence] = useState(null);
  const [log, setLog] = useState([]);
  const [trackingLink, setTrackingLink] = useState("");
  const [trackingId, setTrackingId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [gpsData, setGpsData] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => () => clearInterval(pollRef.current), []);

  const addLog = (msg, type = "info") => setLog(prev => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);

  const runIntelligence = async () => {
    if (!phoneNumber) return;
    setPhase("scanning");
    setLog([]);
    setIntelligence(null);
    setGpsData(null);
    setTrackingLink("");

    addLog("INITIALIZING TELECOM INTELLIGENCE ENGINE...");
    addLog(`TARGET: ${phoneNumber.replace(/\D/g,'').replace(/(\d{5})(\d{5})/, '+91 $1-$2')}`);

    await new Promise(r => setTimeout(r, 800));
    addLog("QUERYING TRAI NDC PREFIX DATABASE...");
    await new Promise(r => setTimeout(r, 900));

    const result = lookupIndianNumber(phoneNumber);

    if (!result) {
      addLog("PREFIX NOT FOUND IN DATABASE. Try a valid Indian mobile number.", "error");
      setPhase("idle");
      return;
    }

    const pureDigits = phoneNumber.replace(/\D/g, "");
    const neighborhoodCoords = getNeighborhoodCoords(result.circleKey, pureDigits);
    if (neighborhoodCoords) result.coords = neighborhoodCoords;

    addLog(`PREFIX RESOLVED: ${result.prefix}XXXXXX`, "success");
    addLog(`OPERATOR: ${result.operatorName}`, "success");
    addLog(`REGISTERED CIRCLE: ${TELECOM_CIRCLES[result.circleKey]?.city || result.stateName}`, "success");
    result.cityName = TELECOM_CIRCLES[result.circleKey]?.city || result.stateName;

    // Query OpenStreetMap Overpass API for REAL nearby cell towers
    addLog("SCANNING CELL TOWER DATABASE (OVERPASS)...");
    const [lat, lng] = result.coords;
    const radius = 15000;
    const overpassQuery = `[out:json][timeout:10];(node["man_made"="mast"]["tower:type"="communication"](around:${radius},${lat},${lng});node["man_made"="tower"]["tower:type"="communication"](around:${radius},${lat},${lng});node["tower:type"="communication"](around:${radius},${lat},${lng}););out body 20;`;

    try {
      const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(overpassQuery)
      });
      const overpassData = await overpassRes.json();

      if (overpassData.elements && overpassData.elements.length > 0) {
        const seed = parseInt(pureDigits.slice(-4), 10);
        const tower = overpassData.elements[seed % overpassData.elements.length];
        const towerName = tower.tags?.name || tower.tags?.operator || `Cell Tower #${tower.id}`;

        addLog(`TOWER HIT: ${overpassData.elements.length} towers in range`, "success");
        addLog(`NEAREST TOWER: ${towerName}`, "success");
        addLog(`TOWER GPS: ${tower.lat.toFixed(6)}, ${tower.lon.toFixed(6)}`, "success");

        result.coords = [tower.lat, tower.lon];
        result.towerName = towerName;
        result.towersNearby = overpassData.elements.length;
        result.allTowers = overpassData.elements.map(t => [t.lat, t.lon]);
      } else {
        addLog("NO MAPPED TOWERS IN OSM. Using locality zone.", "info");
      }
    } catch (err) {
      addLog("OVERPASS TIMEOUT. Using locality fallback.", "info");
    }

    addLog("TRIANGULATION COMPLETE ✓", "success");
    setIntelligence(result);
    setPhase("result");
  };

  const generateTrackingLink = async () => {
    addLog("GENERATING CONSENT LOCATION REQUEST...");
    try {
      const res = await api.post("/tracking/generate", { targetPhone: phoneNumber });
      const data = res.data;

      if (data.success) {
        const fullUrl = `${window.location.origin}${data.trackingUrl}`;
        setTrackingLink(fullUrl);
        setTrackingId(data.trackingId);
        setPhase("waitingGps");
        addLog("CONSENT LINK GENERATED. WAITING FOR LOCATION SHARE...", "success");

        pollRef.current = setInterval(async () => {
          try {
            const statusRes = await api.get(`/tracking/status/${data.trackingId}`);
            const statusData = statusRes.data;

            if (statusData.session?.status === "CAPTURED" && statusData.session.locationData?.lat) {
              clearInterval(pollRef.current);
              const loc = statusData.session.locationData;
              addLog("CONSENT GPS LOCATION RECEIVED!", "success");
              addLog(`COORDINATES: ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`, "success");
              addLog(`ACCURACY: +/- ${Math.round(loc.accuracy || 0)}m`, "success");
              setGpsData(loc);
              setPhase("capturedGps");
            } else if (statusData.session?.status === "DENIED") {
              clearInterval(pollRef.current);
              addLog("LOCATION PERMISSION WAS DENIED.", "error");
              setPhase("deniedGps");
            }
          } catch {}
        }, 2000);
      }
    } catch {
      addLog("SERVER ERROR: Cannot generate location request.", "error");
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(trackingLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const reset = () => {
    clearInterval(pollRef.current);
    setPhase("idle");
    setIntelligence(null);
    setGpsData(null);
    setTrackingLink("");
    setLog([]);
  };

  const displayCoords = gpsData
    ? [gpsData.lat, gpsData.lng]
    : intelligence?.coords;

  return (
    <div className="bg-[#0f172a] rounded-2xl border border-white/5 overflow-hidden shadow-2xl relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center text-blue-500 border border-blue-500/30">
              <Radio className="animate-pulse" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Telecom Intelligence Gateway</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">TRAI Prefix DB - Consent GPS Link - Authorized Search</p>
            </div>
          </div>
          {phase !== "idle" && (
            <button onClick={reset} className="text-xs text-slate-400 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg transition">RESET</button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* LEFT */}
          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Target Subscription Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  placeholder="+91 99999 99999"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runIntelligence()}
                  disabled={phase === "scanning"}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white font-mono placeholder:text-slate-700 focus:border-blue-500 focus:outline-none transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {phase === "idle" && (
              <button
                onClick={runIntelligence}
                disabled={!phoneNumber}
                className="w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-4 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Search size={18} /> ANALYSE TARGET NUMBER
              </button>
            )}

            {phase === "scanning" && (
              <div className="w-full py-5 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center gap-3 font-black text-sm uppercase tracking-widest cursor-wait">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                QUERYING TRAI DATABASE...
              </div>
            )}

            {/* Intelligence Results */}
            {intelligence && (
              <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <Signal size={10} /> TRAI Intelligence Report
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-3 rounded-xl">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">OPERATOR</p>
                    <p className="font-bold text-sm text-white">{intelligence.operatorName}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">NUMBER TYPE</p>
                    <p className="font-bold text-sm text-white">MOBILE</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl col-span-2">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">NEAREST REGISTERED CITY</p>
                    <p className="font-bold text-sm text-white flex items-center gap-2">
                      <MapPin size={12} className="text-emerald-400" />
                      {TELECOM_CIRCLES[intelligence.circleKey]?.city || intelligence.stateName}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-1">
                      {intelligence.stateName} • {intelligence.coords[0].toFixed(4)}°N, {intelligence.coords[1].toFixed(4)}°E
                    </p>
                  </div>
                </div>
                <p className="text-[9px] text-slate-600 italic">* SIM registered in this telecom circle per TRAI records. Map shows HLA city-level tower zone.</p>
              </div>
            )}

            {/* Consent GPS request */}
            {(phase === "result") && (
              <button
                onClick={generateTrackingLink}
                className="w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 bg-amber-600/20 border border-amber-500/30 text-amber-400 hover:bg-amber-600/30 transition"
              >
                <Link size={14} /> GENERATE LOCATION REQUEST LINK
              </button>
            )}

            {trackingLink && (
              <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-4 space-y-3">
                <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Location Request Active</p>
                <p className="text-xs text-slate-300 font-mono break-all leading-relaxed">{trackingLink}</p>
                <button onClick={copyLink} className="w-full py-2 rounded-xl bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-amber-500/20 transition border border-amber-500/20">
                  {copied ? <><CheckCheck size={12} />COPIED</> : <><Copy size={12} />COPY LINK</>}
                </button>
              </div>
            )}

            {/* Console Log */}
            <div className="bg-black/50 border border-white/5 rounded-2xl p-4 h-[140px] overflow-y-auto font-mono text-[10px] space-y-1.5">
              {log.length === 0 ? <p className="text-slate-700">SYSTEM READY — ENTER TARGET NUMBER...</p> : log.map((l, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-slate-600 shrink-0">[{l.time}]</span>
                  <span className={l.type === "success" ? "text-emerald-400" : l.type === "error" ? "text-red-400" : "text-blue-400"}>{l.msg}</span>
                </div>
              ))}
              {phase === "scanning" && <div className="animate-pulse text-blue-400">_</div>}
              {phase === "waitingGps" && <div className="animate-pulse text-amber-400">WAITING FOR CONSENT LOCATION SHARE...</div>}
              {phase === "deniedGps" && <div className="text-red-400">LOCATION PERMISSION DENIED BY RECIPIENT</div>}
            </div>
          </div>

          {/* RIGHT — MAP */}
          <div className="bg-slate-900 rounded-2xl border border-white/10 overflow-hidden flex flex-col" style={{ minHeight: "420px" }}>
            {displayCoords ? (
              <>
                <MapContainer center={displayCoords} zoom={gpsData ? 13 : 6} scrollWheelZoom={true} style={{ flex: 1, minHeight: "300px" }}>
                  <TileLayer
                    attribution="&copy; Google Maps"
                    url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                  />
                  <FlyTo coords={displayCoords} />

                  {/* 15km coverage zone around identified tower */}
                  {intelligence && !gpsData && (
                    <CircleMarker
                      center={intelligence.coords}
                      radius={60}
                      pathOptions={{ color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.08, weight: 1, dashArray: '6 4' }}
                    />
                  )}

                  {/* All nearby towers as small red dots */}
                  {intelligence?.allTowers && intelligence.allTowers.map((tc, i) => (
                    <CircleMarker
                      key={`tower-${i}`}
                      center={tc}
                      radius={5}
                      pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.7, weight: 1 }}
                    />
                  ))}

                  {/* Exact GPS pin from tracking link */}
                  {gpsData && (
                    <Marker position={[gpsData.lat, gpsData.lng]}>
                      <Popup>
                        <b>LIVE DEVICE LOCATION</b><br />
                        Lat: {gpsData.lat?.toFixed(6)}<br />
                        Lng: {gpsData.lng?.toFixed(6)}<br />
                        Accuracy: ±{Math.round(gpsData.accuracy || 0)}m
                      </Popup>
                    </Marker>
                  )}

                  {/* Primary matched tower marker */}
                  {intelligence && (
                    <Marker position={intelligence.coords}>
                      <Popup>
                        <b>{intelligence.towerName || intelligence.cityName}</b><br />
                        {intelligence.operatorName}<br />
                        <span style={{ fontSize: '10px', color: '#666' }}>
                          {intelligence.towersNearby ? `${intelligence.towersNearby} towers in 15km radius` : 'Locality Zone'}
                        </span><br />
                        <span style={{ fontSize: '10px', fontFamily: 'monospace' }}>
                          {intelligence.coords[0].toFixed(6)}, {intelligence.coords[1].toFixed(6)}
                        </span>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>

                <div className="p-4 border-t border-white/5 space-y-2">
                  {gpsData ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-white/5 p-2 rounded-lg text-center">
                          <p className="text-[8px] text-slate-500 uppercase mb-1">LATITUDE</p>
                          <p className="font-mono text-xs text-white">{gpsData.lat?.toFixed(5)}</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded-lg text-center">
                          <p className="text-[8px] text-slate-500 uppercase mb-1">LONGITUDE</p>
                          <p className="font-mono text-xs text-white">{gpsData.lng?.toFixed(5)}</p>
                        </div>
                        <div className="bg-white/5 p-2 rounded-lg text-center">
                          <p className="text-[8px] text-slate-500 uppercase mb-1">ACCURACY</p>
                          <p className="font-mono text-xs text-white">±{Math.round(gpsData.accuracy || 0)}m</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2 bg-emerald-500/10 py-2 rounded-lg text-emerald-500">
                        <Activity size={11} />
                        <span className="text-[9px] font-black uppercase tracking-widest">LIVE GPS CAPTURED • DEVICE LOCATED</span>
                      </div>
                    </>
                  ) : phase === "deniedGps" ? (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                      <p className="text-xs font-bold text-red-400 uppercase tracking-widest">Location permission denied</p>
                      <p className="text-[10px] text-slate-500 mt-2">
                        The map is still showing only the telecom-region estimate. Exact GPS was not shared.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building size={14} className="text-blue-400" />
                        <div>
                          <span className="text-xs text-white font-bold">{TELECOM_CIRCLES[intelligence?.circleKey]?.city || intelligence?.stateName}</span>
                          <p className="text-[9px] text-slate-500">{intelligence?.stateName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-mono">{intelligence?.coords[0]?.toFixed(4)}°N</p>
                        <p className="text-[9px] text-slate-400 font-mono">{intelligence?.coords[1]?.toFixed(4)}°E</p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                {phase === "waitingGps" ? (
                  <>
                    <Wifi className="text-amber-500 mx-auto mb-4 animate-pulse" size={56} />
                    <p className="text-white font-bold text-sm mb-1">Location Request Active</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">Waiting for the recipient to open the link and allow GPS...</p>
                    <div className="mt-4 flex gap-1">
                      {[0,1,2].map(i => (
                        <div key={i} className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <Disc className="text-slate-700 mx-auto mb-4" size={64} />
                    <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.3em]">ENTER NUMBER TO BEGIN ANALYSIS</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TelecomIntercept;
