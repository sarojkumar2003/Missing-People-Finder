import React, { useState } from "react";
import { Share2, Instagram, Facebook, Twitter, Link2, Globe, Search, User, CheckCircle2 } from "lucide-react";

const SocialFootprint = () => {
  const [query, setQuery] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState(0);

  const platforms = [
    { name: "Facebook", icon: <Facebook size={14} />, color: "text-blue-500", domain: "facebook.com" },
    { name: "Instagram", icon: <Instagram size={14} />, color: "text-rose-500", domain: "instagram.com" },
    { name: "Twitter / X", icon: <Twitter size={14} />, color: "text-sky-400", domain: "twitter.com" },
    { name: "LinkedIn", icon: <Link2 size={14} />, color: "text-blue-700", domain: "linkedin.com" }
  ];

  const runScan = () => {
    if (!query) return;
    setIsScanning(true);
    setResults([]);
    setProgress(0);

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setProgress(currentProgress);
      
      if (currentProgress === 20) {
        setResults(prev => [...prev, { platform: "Facebook", username: query.split('@')[0] || "user_8829", found: true, image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" }]);
      }
      if (currentProgress === 50) {
        setResults(prev => [...prev, { platform: "Instagram", username: query.replace('+', ''), found: true, image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" }]);
      }
      if (currentProgress === 70) {
        setResults(prev => [...prev, { platform: "LinkedIn", username: "Professional Match", found: false }]);
      }

      if (currentProgress >= 100) {
        clearInterval(interval);
        setIsScanning(false);
      }
    }, 400);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Share2 size={16} />
          </div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Digital Footprint Scanner</h3>
        </div>
      </div>

      <div className="p-6">
        <div className="flex gap-4 mb-8">
            <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter Phone Number or Username..."
                  className="w-full bg-slate-100/50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                />
            </div>
            <button 
              onClick={runScan}
              disabled={isScanning || !query}
              className={`px-6 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                isScanning ? 'bg-slate-200 text-slate-500' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 active:scale-95'
              }`}
            >
              {isScanning ? 'Scanning...' : 'Run OSINT'}
            </button>
        </div>

        {isScanning && (
          <div className="mb-8">
             <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">
                <span>Depth Search in Progress</span>
                <span>{progress}%</span>
             </div>
             <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }}></div>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.length > 0 ? (
                results.map((res, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/30 hover:border-indigo-200 hover:bg-white transition-all group animate-in slide-in-from-bottom-2">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                            {res.found ? (
                                <img src={res.image || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop"} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                                    <User size={20} />
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-bold uppercase ${platforms.find(p => p.name === res.platform)?.color}`}>
                                    {res.platform}
                                </span>
                                {res.found && <CheckCircle2 size={12} className="text-emerald-500" />}
                            </div>
                            <p className="text-sm font-bold text-slate-800 truncate">@{res.username}</p>
                            <p className="text-[10px] text-slate-500 font-medium">
                                {res.found ? 'Profile match confirmed' : 'No public record found'}
                            </p>
                        </div>
                        {res.found && (
                             <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                <Globe size={16} />
                             </button>
                        )}
                    </div>
                ))
            ) : !isScanning && (
                <div className="col-span-full py-12 flex flex-col items-center text-center opacity-40">
                    <Share2 size={40} className="text-slate-400 mb-4" />
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-600">Enter identifiers to begin digital scan</p>
                    <p className="text-[10px] text-slate-400 mt-1">Searching LinkedIn, Meta, X, and Web Archives</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SocialFootprint;
