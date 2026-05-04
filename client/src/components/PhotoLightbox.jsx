import { useEffect } from "react";
import { X, ZoomIn } from "lucide-react";

export default function PhotoLightbox({ imageUrl, altText, onClose }) {
  // Prevent body scrolling when lightbox is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Click outside to close */}
      <div 
        className="absolute inset-0 cursor-zoom-out" 
        onClick={onClose} 
        aria-label="Close Lightbox"
      />

      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all active:scale-95"
        aria-label="Close full screen view"
      >
        <X size={24} />
      </button>

      {/* Image Container */}
      <div className="relative z-10 max-w-5xl w-full max-h-[90vh] p-4 flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
        <img
          src={imageUrl}
          alt={altText || "Full screen view"}
          className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl ring-1 ring-white/10"
        />
        <div className="absolute bottom-6 flex items-center gap-2 px-4 py-2 bg-black/50 text-white/70 text-sm rounded-full backdrop-blur-md pointer-events-none border border-white/10">
          <ZoomIn size={16} />
          <span>Press ESC to close</span>
        </div>
      </div>

    </div>
  );
}
