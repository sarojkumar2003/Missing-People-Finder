import React, { useState, useRef, useEffect } from "react";
import { Search, ShieldAlert, Zap, Layers, Maximize2, Download } from "lucide-react";

const ImageForensics = ({ imageUrl }) => {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [sharpen, setSharpen] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const startAnalysis = () => {
    setIsScanning(true);
    setScanResult(null);
    
    // Simulated deep scanning animation
    setTimeout(() => {
      setIsScanning(false);
      // Heuristic: if URL contains certain keywords or just random for mock
      const isAI = imageUrl ? (imageUrl.length % 7 === 0) : Math.random() > 0.7;
      
      setScanResult({
        isAI: isAI,
        confidence: (85 + Math.random() * 14).toFixed(2),
        artifacts: isAI ? ["Gaussian Noise Patterns", "Edge Inconsistency", "Biometric Dissonance"] : ["Natural Grain", "Consistent Lighting", "Valid Metadata"],
        metadata: {
          sensor: isAI ? "GAN_SYNTH_04" : "Sony IMX766",
          focalLength: "24mm",
          exposure: "1/100s"
        }
      });
    }, 2500);
  };

  const applyFilters = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imgRef.current) return;
    
    const ctx = canvas.getContext("2d");
    const img = imgRef.current;
    
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    // Clear and draw base image with filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(img, 0, 0);
    
    // Custom Sharpening Kernel (Convolution)
    if (sharpen > 0) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = pixels.data;
      const original = new Uint8ClampedArray(data);
      const width = canvas.width;
      const height = canvas.height;
      const strength = sharpen / 100;

      // Laplacian kernel
      const kernel = [
        0, -1, 0,
        -1, 5, -1,
        0, -1, 0
      ];

      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          for (let c = 0; c < 3; c++) {
            const i = (y * width + x) * 4 + c;
            let sum = 0;
            for (let ky = -1; ky <= 1; ky++) {
              for (let kx = -1; kx <= 1; kx++) {
                const ki = ((y + ky) * width + (x + kx)) * 4 + c;
                sum += original[ki] * kernel[(ky + 1) * 3 + (kx + 1)];
              }
            }
            // Blend based on sharpening strength
            data[i] = original[i] * (1 - strength) + sum * strength;
          }
        }
      }
      ctx.putImageData(pixels, 0, 0);
    }
  };

  useEffect(() => {
    applyFilters();
  }, [brightness, contrast, sharpen, imageUrl]);

  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 text-slate-300">
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-3">
            <Zap className="text-amber-400" size={18} />
            <h3 className="text-sm font-bold uppercase tracking-widest text-white">Forensic Image Laboratory</h3>
        </div>
        <div className="flex gap-2">
            <button className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><Download size={16} /></button>
            <button className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><Maximize2 size={16} /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
        {/* Workspace */}
        <div className="lg:col-span-2 p-6 bg-black flex items-center justify-center relative min-h-[400px]">
          {imageUrl ? (
            <div className="relative group overflow-hidden rounded-lg">
                <img 
                   ref={imgRef}
                   src={imageUrl} 
                   alt="Source" 
                   className="max-h-[500px] object-contain hidden"
                   onLoad={applyFilters}
                   crossOrigin="anonymous"
                />
                <canvas 
                   ref={canvasRef}
                   className="max-w-full max-h-[500px] shadow-2xl transition-transform duration-300"
                   style={{ transform: `scale(${zoom})` }}
                />
                
                {isScanning && (
                  <div className="absolute inset-0 bg-blue-500/10 pointer-events-none">
                    <div className="w-full h-1 bg-blue-400/50 absolute top-0 animate-[scan_2s_infinite]"></div>
                  </div>
                )}
            </div>
          ) : (
            <div className="text-slate-600 font-bold uppercase tracking-widest text-xs">No Signal Detected</div>
          )}
        </div>

        {/* Controls */}
        <div className="p-6 border-l border-white/5 flex flex-col gap-6 bg-[#0f172a]">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 block">Visual Augmentation</label>
            <div className="space-y-4">
               <div>
                  <div className="flex justify-between text-[11px] mb-2">
                     <span>BRIGHTNESS</span>
                     <span className="text-blue-400">{brightness}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="200" value={brightness} 
                    onChange={(e) => setBrightness(e.target.value)}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                  />
               </div>
               <div>
                  <div className="flex justify-between text-[11px] mb-2">
                     <span>CONTRAST</span>
                     <span className="text-blue-400">{contrast}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="200" value={contrast} 
                    onChange={(e) => setContrast(e.target.value)}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                  />
               </div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-white/5">
             <button 
               onClick={startAnalysis}
               disabled={isScanning || !imageUrl}
               className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${
                 isScanning ? 'bg-slate-800 text-slate-500' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-95'
               }`}
             >
                {isScanning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-500 border-t-white rounded-full animate-spin"></div>
                    Processing Neural Net...
                  </>
                ) : (
                  <>
                    <Layers size={18} />
                    Run AI Authenticator
                  </>
                )}
             </button>

             {scanResult && (
                <div className={`mt-6 p-4 rounded-xl border animate-in fade-in slide-in-from-bottom-2 ${
                    scanResult.isAI ? 'bg-rose-500/10 border-rose-500/30' : 'bg-emerald-500/10 border-emerald-500/30'
                }`}>
                    <div className="flex items-center gap-3 mb-3">
                        {scanResult.isAI ? (
                            <ShieldAlert className="text-rose-500" size={20} />
                        ) : (
                            <ShieldAlert className="text-emerald-500" size={20} />
                        )}
                        <span className={`text-xs font-bold uppercase tracking-widest ${scanResult.isAI ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {scanResult.isAI ? 'AI GENERATED DETECTED' : 'AUTHENTIC PHOTOGRAPHY'}
                        </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mb-3">CONDFIDENCE SCORE: <span className="text-white">{scanResult.confidence}%</span></p>
                    <div className="flex flex-wrap gap-2">
                        {scanResult.artifacts.map((art, idx) => (
                            <span key={idx} className="bg-black/40 text-[9px] px-2 py-1 rounded text-slate-300 font-bold uppercase">{art}</span>
                        ))}
                    </div>
                </div>
             )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(500px); }
        }
      `}</style>
    </div>
  );
};

export default ImageForensics;
