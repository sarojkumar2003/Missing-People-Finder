import { useMemo, useState } from "react";
import { Copy, Facebook, MessageCircle, Send, Share2 } from "lucide-react";
import { trackCaseShare } from "../services/caseService";

const buildShareText = (caseData) => {
  const name =
    caseData.displayName ||
    caseData.fullName ||
    `Unknown ${caseData.gender || "person"}`;
  const location = caseData.lastSeenLocation || caseData.locationFound || "an unknown location";

  return `Please help find ${name}. Last seen at ${location}. View the case details here:`;
};

export default function CaseShareActions({ caseData, onTracked }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/cases/${caseData._id}`;
  }, [caseData._id]);

  const shareText = useMemo(() => buildShareText(caseData), [caseData]);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${shareText} ${shareUrl}`);

  const recordShare = async (platform) => {
    try {
      const socialSharing = await trackCaseShare(caseData._id, platform);
      onTracked?.(socialSharing);
    } catch (error) {
      console.error("Share tracking failed");
    }
  };

  const openShareWindow = async (platform, url) => {
    await recordShare(platform);
    window.open(url, "_blank", "noopener,noreferrer,width=720,height=640");
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      await handleCopy();
      return;
    }

    try {
      await navigator.share({
        title: `Missing person alert: ${caseData.displayName || caseData.fullName || "Case details"}`,
        text: shareText,
        url: shareUrl,
      });
      await recordShare("native");
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Native share failed");
      }
    }
  };

  const handleCopy = async () => {
    const textToCopy = `${shareText} ${shareUrl}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch (error) {
      const textarea = document.createElement("textarea");
      textarea.value = textToCopy;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    await recordShare("copy");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Share This Alert</h3>
          <p className="text-xs text-slate-500 mt-1">
            Every share is visible to police for outreach tracking.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 transition"
        >
          <Share2 size={16} />
          Share
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => openShareWindow("whatsapp", `https://wa.me/?text=${encodedText}`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition"
        >
          <MessageCircle size={15} />
          WhatsApp
        </button>
        <button
          type="button"
          onClick={() => openShareWindow("facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition"
        >
          <Facebook size={15} />
          Facebook
        </button>
        <button
          type="button"
          onClick={() => openShareWindow("twitter", `https://twitter.com/intent/tweet?text=${encodedText}`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-slate-400 hover:text-slate-950 transition"
        >
          <Send size={15} />
          X
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-purple-300 hover:text-purple-700 transition"
        >
          <Copy size={15} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
