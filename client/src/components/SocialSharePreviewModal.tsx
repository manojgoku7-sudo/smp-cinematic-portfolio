import { useRef, useState } from "react";
import { Check, Copy, Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useFocusTrap } from "@/hooks/useFocusTrap";

type PreviewPlatform = "linkedin" | "whatsapp" | "x";

interface SocialSharePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CARD_TITLE = "S Manoj Prabhu — Cinematic Portfolio";
const CARD_DESCRIPTION =
  "Frontend Developer, UI/UX Designer and Java Developer. Explore featured projects in machine learning, mobile design, and full-stack automation.";
const CARD_IMAGE = "/images/og-share-card.jpg";

export function SocialSharePreviewModal({ open, onOpenChange }: SocialSharePreviewModalProps) {
  const [platform, setPlatform] = useState<PreviewPlatform>("linkedin");
  const [copiedLink, setCopiedLink] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
  });

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "https://manojprabhu.dev/";
  const displayHost =
    typeof window !== "undefined" && window.location.hostname !== "localhost"
      ? window.location.hostname
      : "manojprabhu.dev";

  async function handleCopyLink() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(shareUrl);
      copied = true;
    } catch {
      try {
        const helper = document.createElement("textarea");
        helper.value = shareUrl;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      toast.error("Could not copy automatically", { description: shareUrl });
      return;
    }

    setCopiedLink(true);
    toast.success("Portfolio link copied", {
      description: "Paste it in LinkedIn, WhatsApp, or X to display the 1200×630 card.",
    });
    window.setTimeout(() => setCopiedLink(false), 2400);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="max-h-[calc(100svh-2rem)] max-w-2xl overflow-y-auto overscroll-contain border border-violet-300/20 bg-[#0d0a16]/95 p-4 text-white shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pr-8">
          <div>
            <p className="label flex items-center gap-2 text-violet-300">
              <Share2 size={12} aria-hidden="true" />
              Social Share Preview · 1200×630
            </p>
            <DialogTitle className="display mt-2 text-lg font-semibold text-white sm:text-xl">
              How your portfolio link appears when shared
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs leading-5 text-[#a9a2b8]">
              Open Graph and X summary-card metadata are active for LinkedIn, WhatsApp, Slack, and X.
            </DialogDescription>
          </div>
        </div>

        {/* Platform Switcher */}
        <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-1">
          {(
            [
              ["linkedin", "LinkedIn"],
              ["whatsapp", "WhatsApp"],
              ["x", "X / Twitter"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPlatform(id)}
              className={`min-h-[36px] rounded-md px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] transition-colors ${
                platform === id
                  ? "bg-violet-500/25 text-white shadow-[inset_0_0_0_1px_rgba(196,181,253,0.4)]"
                  : "text-[#9d96ad] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Live Platform Card Preview */}
        <div className="mt-3 rounded-xl border border-white/10 bg-[#07060c] p-3 sm:p-5">
          {platform === "linkedin" && (
            <div className="overflow-hidden rounded-lg border border-white/15 bg-[#1b1f23] shadow-xl">
              <img
                src={CARD_IMAGE}
                alt="S Manoj Prabhu 1200x630 Open Graph preview card"
                loading="lazy"
                decoding="async"
                className="aspect-[1200/630] w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="border-t border-white/10 px-3.5 py-2.5 sm:px-4 sm:py-3">
                <p className="truncate text-sm font-semibold text-white">{CARD_TITLE}</p>
                <p className="mt-0.5 truncate text-xs text-white/60">{displayHost}</p>
              </div>
            </div>
          )}

          {platform === "whatsapp" && (
            <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-emerald-400/20 bg-[#132920] p-2 shadow-xl">
              <div className="overflow-hidden rounded-lg bg-[#0d1f18]">
                <img
                  src={CARD_IMAGE}
                  alt="S Manoj Prabhu 1200x630 WhatsApp preview card"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1200/630] w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-white">{CARD_TITLE}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-white/70">{CARD_DESCRIPTION}</p>
                  <p className="mt-1 truncate text-[10px] text-emerald-300/80">{displayHost}</p>
                </div>
              </div>
              <p className="mt-2 break-all px-1 text-xs leading-4 text-emerald-200 underline decoration-emerald-400/40 underline-offset-2">
                {shareUrl}
              </p>
            </div>
          )}

          {platform === "x" && (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0f1016] shadow-xl">
              <div className="relative">
                <img
                  src={CARD_IMAGE}
                  alt="S Manoj Prabhu 1200x630 X preview card"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1200/630] w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute right-2.5 bottom-2.5 left-2.5 w-fit max-w-[calc(100%-1.25rem)] truncate rounded bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                  {CARD_TITLE}
                </span>
              </div>
              <div className="truncate px-3.5 py-2 text-xs text-white/55">From {displayHost}</div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[11px] text-[#8d869a]">JPEG · 1200 × 630 px · 1.91:1</span>
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <a
              href={CARD_IMAGE}
              download="S-Manoj-Prabhu-Share-Card-1200x630.jpg"
              className="signal-button min-h-[44px] w-full px-3.5 py-2 text-[11px] sm:min-h-0 sm:w-auto"
            >
              <Download size={13} aria-hidden="true" />
              Download image
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="signal-button primary min-h-[44px] w-full px-3.5 py-2 text-[11px] sm:min-h-0 sm:w-auto"
            >
              {copiedLink ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              {copiedLink ? "Link copied" : "Copy portfolio link"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
