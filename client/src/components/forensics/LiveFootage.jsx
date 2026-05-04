import React, { useRef, useState, useCallback, useEffect } from "react";
import Webcam from "react-webcam";
import { Camera, RefreshCw, Square, Scan, Eye, Activity } from "lucide-react";
import * as faceapi from 'face-api.js';

const LiveFootage = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [facesDetected, setFacesDetected] = useState(0);

  // Load models on mount
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = '/models';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
        console.log("Face-API Models Loaded");
      } catch (err) {
        console.error("Model Loading Error:", err);
      }
    };
    loadModels();
  }, []);

  const handleVideoLoad = () => {
    if (!modelsLoaded || !isLive) return;
    
    const detectFaces = async () => {
      if (webcamRef.current && webcamRef.current.video.readyState === 4) {
        const video = webcamRef.current.video;
        const canvas = canvasRef.current;
        
        if (!canvas) return;

        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);

        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 160 }));
        setFacesDetected(detections.length);

        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw real bounding boxes
        resizedDetections.forEach(detection => {
          const box = detection.box;
          ctx.strokeStyle = '#ef4444'; // Rose-500
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, box.width, box.height);
          
          // Tactical ID label
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('SUBJECT_ID: UNKNOWN', box.x, box.y > 15 ? box.y - 5 : 15);
        });
      }
      
      requestAnimationFrame(detectFaces);
    };

    detectFaces();
  };

  const toggleFeed = () => setIsLive(!isLive);

  useEffect(() => {
    if (isLive && modelsLoaded) {
      setTimeout(handleVideoLoad, 1000);
    }
  }, [isLive, modelsLoaded]);

  return (
    <div className="bg-[#0f172a] rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-3">
          <Eye className="text-rose-500 animate-pulse" size={18} />
          <h3 className="text-sm font-bold uppercase tracking-widest text-white">Live Field Monitoring</h3>
        </div>
        <div className="flex items-center gap-4">
           {isLive && (
             <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
                <span className="text-[10px] font-black text-rose-500">LIVE FEED</span>
             </div>
           )}
           <button 
             onClick={toggleFeed}
             className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
               isLive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
             }`}
           >
             {isLive ? 'Terminate Feed' : 'Establish Link'}
           </button>
        </div>
      </div>

      <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
        {isLive ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover opacity-80"
              videoConstraints={{ facingMode: "user" }}
            />
            {/* Real Face Detection Overlay */}
            <canvas 
              ref={canvasRef} 
              className="absolute inset-0 pointer-events-none"
            />
            
            {/* HUD Overlays */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Corner Brackets */}
                <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-white/30"></div>
                <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-white/30"></div>
                <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-white/30"></div>
                <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-white/30"></div>
                
                {/* Scan Box */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-blue-500/30 bg-blue-500/5 flex items-center justify-center">
                    <div className="w-full h-0.5 bg-blue-400 absolute animate-[scanline_3s_infinite] shadow-[0_0_10px_#60a5fa]"></div>
                     {facesDetected > 0 && (
                        <div className="absolute top-0 right-0 -translate-y-full bg-blue-600 text-white text-[8px] font-bold px-2 py-1 rounded-sm">
                            SUBJECT IDENTIFIED
                        </div>
                     )}
                </div>

                {/* Telemetry */}
                <div className="absolute bottom-8 left-10 space-y-2 font-mono text-[9px] text-blue-400">
                    <p>ISO: 800</p>
                    <p>EXP: AUTO</p>
                    <p>GEO: {facesDetected > 0 ? 'LOCKED' : 'SCANNING'}</p>
                </div>
                
                <div className="absolute bottom-8 right-10 text-right space-y-2 font-mono text-[9px] text-blue-400">
                    <p>FPS: 60.0</p>
                    <p>ENC: H.264</p>
                    <p className="flex items-center justify-end gap-2">NET: <Activity size={10} /> STABLE</p>
                </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 text-slate-700">
             <Camera size={48} className="opacity-20" />
             <p className="text-[10px] font-bold uppercase tracking-[0.4em]">Signal Encrypted / Link Idle</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/5 border-t border-white/5 grid grid-cols-3 gap-4">
          <div className="text-center">
              <p className="text-slate-500 text-[8px] font-bold uppercase mb-1">Face Count</p>
              <p className="text-white font-mono text-xl font-bold">{isLive ? facesDetected : '00'}</p>
          </div>
          <div className="text-center border-x border-white/5">
              <p className="text-slate-500 text-[8px] font-bold uppercase mb-1">Signal Strength</p>
              <p className="text-emerald-500 font-mono text-xl font-bold">{isLive ? '98%' : '0%'}</p>
          </div>
          <div className="text-center">
              <p className="text-slate-500 text-[8px] font-bold uppercase mb-1">Uptime</p>
              <p className="text-white font-mono text-xl font-bold">{isLive ? '00:12:04' : '--:--:--'}</p>
          </div>
      </div>

      <style>{`
        @keyframes scanline {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default LiveFootage;
