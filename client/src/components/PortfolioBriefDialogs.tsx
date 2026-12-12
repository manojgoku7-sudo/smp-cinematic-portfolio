import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, CircleCheckBig, Github, X } from "lucide-react";
import { Dialog, Dialog as DialogRoot, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { LazyProjectImage } from "@/hooks/useLazyImage";
import { CyberTypingDescription } from "@/components/CyberTypingDescription";
import type { DecisionProjectId } from "@/components/EngineeringDecisionsBreakdown";

const EngineeringDecisionsBreakdown = lazy(() =>
  import("@/components/EngineeringDecisionsBreakdown").then((m) => ({ default: m.EngineeringDecisionsBreakdown }))
);

export interface CredentialRecord {
  readonly title: string;
  readonly issuer: string;
  readonly meta: string;
  readonly focus: string;
  readonly theme: string;
}

export interface CollectionProjectRecord {
  readonly id: string;
  readonly title: string;
  readonly label: string;
  readonly tagline: string;
  readonly category: string;
  readonly status: string;
  readonly role?: string;
  readonly context?: string;
  readonly description: string;
  readonly problem: string;
  readonly features: readonly string[];
  readonly technologies: readonly string[];
  readonly results?: readonly string[];
  readonly tags: readonly string[];
  readonly liveUrl?: string;
  readonly image: string;
}

const attackStudyBrief = {
  title: "Prediction of Perpetration Attack",
  category: "Machine Learning / Cybersecurity Evaluation",
  status: "Completed · 01/2024—04/2024",
  role: "ML Researcher & Developer",
  description:
    "Built and evaluated four supervised Python / Scikit-learn classifiers — XGBoost, SVM, Logistic Regression, and Gradient Boosting — on a cybersecurity dataset to detect perpetration attack patterns with 85% accuracy.",
  problem:
    "Separating genuine attack signatures from noisy network and behavioral signals requires disciplined preprocessing and fair multi-model evaluation rather than relying on a single default classifier.",
  features: [
    "Consistent feature preprocessing and train/test validation pipeline",
    "Side-by-side benchmarking across XGBoost, SVM, Logistic Regression, and Gradient Boosting",
    "Classification accuracy evaluation peaking at 85% with XGBoost",
    "Reproducible Python / Scikit-learn notebook and research documentation",
  ],
  stack: [
    { label: "Core ML", values: ["Python", "Scikit-learn", "XGBoost", "Gradient Boosting"] },
    { label: "Baselines", values: ["SVM", "Logistic Regression", "Model evaluation"] },
    { label: "Domain", values: ["Cybersecurity dataset", "Attack-pattern classification"] },
  ],
  tags: ["Python", "Scikit-learn", "XGBoost", "SVM", "Logistic Regression", "Gradient Boosting", "Cybersecurity ML"],
} as const;

const deliveryStudyBrief = {
  title: "Food Delivery Mobile App",
  category: "Mobile UI / UX Design · Product Flows",
  status: "Completed · 06/2023—08/2023",
  role: "UI / UX Designer",
  description:
    "Designed 15+ production-ready mobile screens covering onboarding, discovery, cart checkout, and live order tracking, guided by Material Design principles and refined across two usability review cycles.",
  problem:
    "Multi-step mobile food ordering often breaks down on compact screens when browsing, cart edits, and live delivery status compete for visual attention.",
  features: [
    "15+ production-ready mobile screens mapped end to end in Figma",
    "Cohesive onboarding, restaurant discovery, cart checkout, and live tracking flows",
    "Material Design component hierarchy tuned for thumb-reach clarity",
    "Refined through two structured usability review cycles",
  ],
  stack: [
    { label: "Design", values: ["Figma", "Material Design", "Component systems"] },
    { label: "UX Process", values: ["User flows", "Interactive prototyping", "Usability reviews"] },
    { label: "Deliverables", values: ["15+ mobile screens", "Developer handoff specs"] },
  ],
  tags: ["Figma", "Mobile UX", "Material Design", "Interaction Flows", "Usability Testing"],
} as const;

const aiContentStudio = {
  title: "YouTube Auto-Uploader & Autonomous AI Content Studio",
  category: "AI & Backend Automation / Media Processing Pipelines",
  status: "Production-Ready / Deployed",
  role: "Lead Backend & Automation Architect",
  description:
    "An autonomous YouTube content automation engine and media-processing pipeline built with Python for continuous cloud operation. It monitors multiple channels, creates vertical Shorts, prepares multilingual metadata and thumbnails, schedules publishing, and tracks operational risk.",
  problem:
    "Reduces repetitive manual work across content monitoring, downloading, editing, metadata preparation, and scheduling while managing reliability, quotas, duplicate processing, and content-risk monitoring.",
  features: [
    "Autonomous multi-channel ingestion and monitoring",
    "Resilient multi-tier download and processing paths",
    "Automated vertical Shorts generation with FFmpeg",
    "AI-assisted SEO tags and descriptions with Groq LLaMA",
    "Gemini-powered multimodal captions and thumbnail workflows",
    "Bilingual localization and metadata workflows",
    "Weekly mashup and collage generation",
    "SHA-256 and similarity-based deduplication",
    "Telegram remote control with approval workflows",
    "Copyright and content-risk alerts",
    "Cloud recovery, retries, and API quota management",
  ],
  highlights: [
    "Fallback routing when individual download or processing paths fail",
    "SHA-256 persistence, regex filtering, and fuzzy matching for duplicate reduction",
    "State and OAuth credential restoration through stateless cloud cold starts",
    "Thread-safe API client management with quota tracking",
    "Exponential-backoff retries for network and API failures",
    "Concurrent processing controls using locks and events",
  ],
  stack: [
    {
      label: "AI & APIs",
      values: ["YouTube Data API v3", "Google Gemini API", "Imagen 3", "Groq LLaMA", "Telegram Bot API", "Pyrogram", "JSONBin API", "Deep Translator"],
    },
    { label: "Media", values: ["FFmpeg", "FFprobe", "MoviePy", "Pillow", "yt-dlp"] },
    {
      label: "Cloud & reliability",
      values: ["Python 3.11+", "Render", "GitHub Actions", "Multithreading", "threading.Lock", "RLock", "Event", "urllib3", "Exponential Backoff"],
    },
  ],
  tags: [
    "Python",
    "YouTube API v3",
    "Google Gemini AI",
    "Imagen 3",
    "Groq LLaMA",
    "FFmpeg",
    "yt-dlp",
    "GitHub Actions",
    "Telegram Bot API",
    "Multithreading",
    "Pillow",
    "Render Cloud",
    "Media Automation",
  ],
} as const;

const polurCharm = {
  title: "Polur Charm",
  category: "Web Development / Travel & Civic Tech",
  status: "In Progress / Active",
  role: "Full-Stack Frontend Developer",
  description:
    "An interactive bilingual digital tourism and civic discovery platform for Polur, Parvathamalai, and surrounding heritage destinations.",
  problem:
    "Brings travel planning, pilgrimage information, civic essentials, local discovery, and safety guidance into a clearer digital experience for residents and visitors.",
  features: [
    "Local directory for attractions, cuisine, hotels, and agro-tourism",
    "Side-by-side destination comparison",
    "24/7 transit hub with bus schedules, train routes, fare estimator, and regional assistant",
    "English and Tamil localization",
    "Emergency contacts and public utility maps",
    "Gamified Heritage Quest with quiz trails, XP points, and collectible badges",
    "Smart trip planner, ghat road safety advisor, full moon trek alerts, and budget calculators",
  ],
  highlights: [
    "Structured travel and civic information into a single discovery system",
    "Designed bilingual content pathways for English and Tamil visitors",
    "Paired live-transit planning with public-service information",
    "Turned heritage exploration into guided, replayable quest journeys",
    "Applied SEO and Schema.org thinking to a regional discovery experience",
  ],
  stack: [
    { label: "Application", values: ["React 19", "TypeScript", "TanStack Start", "TanStack Router", "TanStack Query"] },
    { label: "Interface", values: ["Tailwind CSS v4", "Radix UI", "Vite", "Zod", "Recharts"] },
    { label: "Experience", values: ["i18n Localization", "SEO", "Schema.org", "Travel discovery", "Civic information"] },
  ],
  tags: [
    "React 19",
    "TypeScript",
    "TanStack Start",
    "TanStack Router",
    "Tailwind CSS",
    "Radix UI",
    "i18n Localization",
    "SEO",
    "Schema.org",
    "Travel Tech",
    "Civic Tech",
  ],
} as const;

export function CredentialPreviewDialog({
  credential,
  open,
  onOpenChange,
  motionPaused,
  lowDataMode,
}: {
  credential: CredentialRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  motionPaused: boolean;
  lowDataMode: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const staticMotion = reduceMotion || motionPaused || lowDataMode;
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
    initialFocusSelector: ".credential-preview-close",
  });

  if (!credential) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="credential-preview-dialog max-h-[min(44rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-2xl"
        showCloseButton={false}
      >
        <div className="credential-preview-shell">
          <div className={`credential-preview-reel ${staticMotion ? "is-static" : ""}`} aria-hidden="true">
            <span className="credential-preview-grid" />
            <span className="credential-preview-radius radius-one" />
            <span className="credential-preview-radius radius-two" />
            <span className="credential-preview-radius radius-three" />
            <span className="credential-preview-axis axis-one" />
            <span className="credential-preview-axis axis-two" />
            <span className="credential-preview-orbit one" />
            <span className="credential-preview-orbit two" />
            <span className="credential-preview-accretion" />
            <span className="credential-preview-inner-currents"><i /><i /><i /></span>
            <span className="credential-preview-spark-field">
              <i className="spark-one" />
              <i className="spark-two" />
              <i className="spark-three" />
              <i className="spark-four" />
              <i className="spark-five" />
              <i className="spark-six" />
            </span>
            <span className="credential-preview-pulse-ring" />
            <span className="credential-preview-horizon" />
            <span className="credential-preview-core" />
            <span className="credential-preview-scan" />
            <span className="credential-preview-stamp">SMP / EVENT HORIZON</span>
          </div>
          <div className="credential-preview-copy">
            <div className="flex items-start justify-between gap-4">
              <p className="label">Credential / preview</p>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close credential preview (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogTitle className="display mt-5 max-w-[16ch] text-3xl leading-[.94] text-white sm:text-5xl">
              {credential.title}
            </DialogTitle>
            <DialogDescription className="mt-4 max-w-md text-sm leading-6 text-[#c8c0d8]">
              A focused record preview for {credential.issuer}, highlighting the learning signal represented in this portfolio.
            </DialogDescription>
            <dl className="credential-preview-metadata">
              <div><dt>Issuer</dt><dd>{credential.issuer}</dd></div>
              <div><dt>Record</dt><dd>{credential.meta}</dd></div>
              <div><dt>Focus</dt><dd>{credential.focus}</dd></div>
            </dl>
            <div className="credential-preview-note">
              <span className="signal-dot" aria-hidden="true" />
              <p>
                <b>{credential.theme}</b>
                <br />
                Official verification can be added here when its credential-specific link is available.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AttackStudyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
    initialFocusSelector: ".credential-preview-close",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="max-h-[min(48rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl"
        showCloseButton={false}
      >
        <div className="ai-studio-dialog polur-charm-dialog">
          <div className="ai-studio-dialog-visual" aria-hidden="true">
            <LazyProjectImage src="/images/smp-project-security_4a7c2847.jpg" alt="" enabled={open} rootMargin="160px 0px" />
            <span>Study / 01</span>
          </div>
          <div className="p-6 sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="label text-cyan-100">Project / Machine Learning</p>
                <DialogTitle className="display mt-4 max-w-[18ch] text-3xl leading-[.94] text-white sm:text-5xl">
                  {attackStudyBrief.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close shrink-0"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Prediction of Perpetration Attack details (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogDescription className="mt-5 max-w-3xl text-sm leading-6 text-[#c8c0d8]">
              {attackStudyBrief.description}
            </DialogDescription>
            <dl className="ai-studio-summary polur-charm-summary">
              <div><dt>Category</dt><dd>{attackStudyBrief.category}</dd></div>
              <div><dt>Status</dt><dd>{attackStudyBrief.status}</dd></div>
              <div><dt>Role</dt><dd>{attackStudyBrief.role}</dd></div>
            </dl>
            <section className="ai-studio-detail-section">
              <p className="label">Problem solved</p>
              <p>{attackStudyBrief.problem}</p>
            </section>
            <Suspense fallback={null}>
              <EngineeringDecisionsBreakdown projectId="attack-study" tone="cyan" />
            </Suspense>
            <section className="ai-studio-detail-section">
              <p className="label">Main deliverables</p>
              <ul className="ai-studio-feature-list">
                {attackStudyBrief.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheckBig size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Technology stack</p>
              <div className="ai-studio-stack-grid">
                {attackStudyBrief.stack.map((group) => (
                  <div key={group.label}>
                    <b>{group.label}</b>
                    <p>{group.values.join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Tags</p>
              <div className="ai-studio-tags">
                {attackStudyBrief.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>
            <div className="polur-charm-dialog-actions">
              <a
                href="https://github.com/manojprabhu07/Research-Papers-Final-Year-Project"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open repository <Github size={15} />
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DeliveryStudyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
    initialFocusSelector: ".credential-preview-close",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="max-h-[min(48rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl"
        showCloseButton={false}
      >
        <div className="ai-studio-dialog">
          <div className="ai-studio-dialog-visual" aria-hidden="true">
            <LazyProjectImage src="/images/smp-project-food_c1b44933.jpg" alt="" enabled={open} rootMargin="160px 0px" />
            <span>Design / 02</span>
          </div>
          <div className="p-6 sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="label text-violet-200">Project / Mobile UI & UX</p>
                <DialogTitle className="display mt-4 max-w-[18ch] text-3xl leading-[.94] text-white sm:text-5xl">
                  {deliveryStudyBrief.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close shrink-0"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Food Delivery Mobile App details (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogDescription className="mt-5 max-w-3xl text-sm leading-6 text-[#c8c0d8]">
              {deliveryStudyBrief.description}
            </DialogDescription>
            <dl className="ai-studio-summary">
              <div><dt>Category</dt><dd>{deliveryStudyBrief.category}</dd></div>
              <div><dt>Status</dt><dd>{deliveryStudyBrief.status}</dd></div>
              <div><dt>Role</dt><dd>{deliveryStudyBrief.role}</dd></div>
            </dl>
            <section className="ai-studio-detail-section">
              <p className="label">Problem solved</p>
              <p>{deliveryStudyBrief.problem}</p>
            </section>
            <Suspense fallback={null}>
              <EngineeringDecisionsBreakdown projectId="delivery-study" tone="violet" />
            </Suspense>
            <section className="ai-studio-detail-section">
              <p className="label">Main deliverables</p>
              <ul className="ai-studio-feature-list">
                {deliveryStudyBrief.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheckBig size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Design stack</p>
              <div className="ai-studio-stack-grid">
                {deliveryStudyBrief.stack.map((group) => (
                  <div key={group.label}>
                    <b>{group.label}</b>
                    <p>{group.values.join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Tags</p>
              <div className="ai-studio-tags">
                {deliveryStudyBrief.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>
            <div className="ai-studio-dialog-actions">
              <a href="mailto:manojprabhu0707@gmail.com?subject=Case%20Study%20Request%20%E2%80%94%20Food%20Delivery%20Mobile%20App">
                Request full Figma walkthrough <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AIContentStudioDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
    initialFocusSelector: ".credential-preview-close",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="max-h-[min(48rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl"
        showCloseButton={false}
      >
        <div className="ai-studio-dialog">
          <div className="ai-studio-dialog-visual" aria-hidden="true">
            <LazyProjectImage src="/images/ai-content-studio-showcase_e194be53.jpg" alt="" enabled={open} rootMargin="160px 0px" />
            <span>Studio / 03</span>
          </div>
          <div className="p-6 sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="label text-violet-200">Project / Showcase only</p>
                <DialogTitle className="display mt-4 max-w-[18ch] text-3xl leading-[.94] text-white sm:text-5xl">
                  {aiContentStudio.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close shrink-0"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close project details (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogDescription className="sr-only">
              {aiContentStudio.description}
            </DialogDescription>
            <div className="mt-5">
              <CyberTypingDescription
                text={aiContentStudio.description}
                highlights={["Python", "continuous cloud operation", "vertical Shorts", "multilingual metadata", "operational risk"]}
                tone="violet"
                promptLabel="sys.brief_stream"
                speed={10}
              />
            </div>
            <dl className="ai-studio-summary">
              <div><dt>Category</dt><dd>{aiContentStudio.category}</dd></div>
              <div><dt>Status</dt><dd>{aiContentStudio.status}</dd></div>
              <div><dt>Role</dt><dd>{aiContentStudio.role}</dd></div>
            </dl>
            <section className="ai-studio-detail-section">
              <p className="label">Problem solved</p>
              <p>{aiContentStudio.problem}</p>
            </section>
            <Suspense fallback={null}>
              <EngineeringDecisionsBreakdown projectId="ai-content-studio" tone="violet" />
            </Suspense>
            <section className="ai-studio-detail-section">
              <p className="label">Main features</p>
              <ul className="ai-studio-feature-list">
                {aiContentStudio.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheckBig size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Technical highlights</p>
              <ul className="ai-studio-feature-list">
                {aiContentStudio.highlights.map((highlight) => (
                  <li key={highlight}>
                    <span className="ai-studio-bullet" aria-hidden="true" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Technology stack</p>
              <div className="ai-studio-stack-grid">
                {aiContentStudio.stack.map((group) => (
                  <div key={group.label}>
                    <b>{group.label}</b>
                    <p>{group.values.join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Tags</p>
              <div className="ai-studio-tags">
                {aiContentStudio.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>
            <p className="ai-studio-showcase-note">
              <span className="signal-dot" aria-hidden="true" />
              This is a portfolio showcase. No source repository, View Code, or public demo link is listed.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PolurCharmDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, {
    isActive: open,
    onEscape: () => onOpenChange(false),
    initialFocusSelector: ".credential-preview-close",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className="max-h-[min(48rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl"
        showCloseButton={false}
      >
        <div className="ai-studio-dialog polur-charm-dialog">
          <div className="ai-studio-dialog-visual" aria-hidden="true">
            <LazyProjectImage src="/images/polur-charm-portfolio-art_ee154405.jpg" alt="" enabled={open} rootMargin="160px 0px" />
            <span>Polur / 04</span>
          </div>
          <div className="p-6 sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="label text-cyan-100">Project / Active</p>
                <DialogTitle className="display mt-4 max-w-[18ch] text-3xl leading-[.94] text-white sm:text-5xl">
                  {polurCharm.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close shrink-0"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Polur Charm project details (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogDescription className="sr-only">
              {polurCharm.description}
            </DialogDescription>
            <div className="mt-5">
              <CyberTypingDescription
                text={polurCharm.description}
                highlights={["interactive bilingual digital tourism", "civic discovery platform", "Polur, Parvathamalai"]}
                tone="cyan"
                promptLabel="sys.civic_stream"
                speed={10}
              />
            </div>
            <dl className="ai-studio-summary polur-charm-summary">
              <div><dt>Category</dt><dd>{polurCharm.category}</dd></div>
              <div><dt>Status</dt><dd>{polurCharm.status}</dd></div>
              <div><dt>Role</dt><dd>{polurCharm.role}</dd></div>
            </dl>
            <section className="ai-studio-detail-section">
              <p className="label">Problem solved</p>
              <p>{polurCharm.problem}</p>
            </section>
            <Suspense fallback={null}>
              <EngineeringDecisionsBreakdown projectId="polur-charm" tone="cyan" />
            </Suspense>
            <section className="ai-studio-detail-section">
              <p className="label">Main features</p>
              <ul className="ai-studio-feature-list">
                {polurCharm.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheckBig size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Technical highlights</p>
              <ul className="ai-studio-feature-list">
                {polurCharm.highlights.map((highlight) => (
                  <li key={highlight}>
                    <span className="ai-studio-bullet" aria-hidden="true" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Technology stack</p>
              <div className="ai-studio-stack-grid">
                {polurCharm.stack.map((group) => (
                  <div key={group.label}>
                    <b>{group.label}</b>
                    <p>{group.values.join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ai-studio-detail-section">
              <p className="label">Tags</p>
              <div className="ai-studio-tags">
                {polurCharm.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>
            <div className="polur-charm-dialog-actions">
              <a href="https://polurcharm.com" target="_blank" rel="noopener noreferrer">
                Visit live site <ArrowUpRight size={15} />
              </a>
              <a href="https://github.com/gokuuchihatamil/polur-charm" target="_blank" rel="noopener noreferrer">
                Open repository <Github size={15} />
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CollectionDialogAperture({ staticMotion }: { staticMotion: boolean }) {
  return (
    <span className={`collection-dialog-aperture ${staticMotion ? "is-static" : ""}`} aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

function SmartAromaWorkflowLoop({ staticMotion }: { staticMotion: boolean }) {
  return (
    <section className={`smart-aroma-workflow ${staticMotion ? "is-static" : ""}`} aria-labelledby="smart-aroma-workflow-title">
      <div className="smart-aroma-workflow-head">
        <p className="label" id="smart-aroma-workflow-title">Diffusion control loop</p>
        <span><i aria-hidden="true" />Adaptive output</span>
      </div>
      <div className="smart-aroma-workflow-track">
        <span className="smart-aroma-workflow-packet" aria-hidden="true"><i /></span>
        <ol>
          <li><span>01</span><div><b>Sense</b><em>Temp + humidity</em></div></li>
          <li><span>02</span><div><b>Interpret</b><em>Fuzzy Logic</em></div></li>
          <li><span>03</span><div><b>Diffuse</b><em>Adaptive output</em></div></li>
        </ol>
      </div>
      <p className="smart-aroma-workflow-note">A compact visual loop of the prototype’s sensor-to-output control sequence.</p>
    </section>
  );
}

function SmartAromaWorkflowPortal({
  project,
  loading,
  motionPaused,
}: {
  project: CollectionProjectRecord | null;
  loading: boolean;
  motionPaused: boolean;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!project || loading || project.id !== "smart-aroma-diffuser") {
      setTarget(null);
      return;
    }
    const frame = window.requestAnimationFrame(() =>
      setTarget(document.querySelector<HTMLDivElement>(".collection-dialog-copy .collection-detail-section:nth-of-type(2)"))
    );
    return () => window.cancelAnimationFrame(frame);
  }, [loading, project]);
  if (!target || !project || project.id !== "smart-aroma-diffuser" || loading) return null;
  return createPortal(<SmartAromaWorkflowLoop staticMotion={motionPaused || Boolean(reduceMotion)} />, target);
}

function ProjectCollectionDialogBase({
  project,
  collection,
  loading,
  onOpenChange: onProjectOpenChange,
  onCloseAutoFocus,
  motionPaused,
}: {
  project: CollectionProjectRecord | null;
  collection: readonly CollectionProjectRecord[];
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: () => void;
  motionPaused: boolean;
}) {
  const [dialogImageReady, setDialogImageReady] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(Boolean(project));
  const [isClosing, setIsClosing] = useState(false);
  const onProjectOpenChangeRef = useRef(onProjectOpenChange);
  const reduceMotion = useReducedMotion();
  const staticMotion = reduceMotion || motionPaused;
  const dialogContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onProjectOpenChangeRef.current = onProjectOpenChange;
  }, [onProjectOpenChange]);

  useEffect(() => {
    if (project) {
      setDialogOpen(true);
      setIsClosing(false);
    }
  }, [project]);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setIsClosing(false);
        setDialogOpen(true);
        return;
      }
      if (staticMotion) setDialogOpen(false);
      else setIsClosing(true);
      onProjectOpenChangeRef.current(false);
    },
    [staticMotion]
  );

  const handleBackToCollection = useCallback(() => {
    document.getElementById("project-collection")?.scrollIntoView({ behavior: staticMotion ? "auto" : "smooth", block: "start" });
    onOpenChange(false);
  }, [onOpenChange, staticMotion]);

  const projectIndex = project ? collection.findIndex((entry) => entry.id === project.id) : -1;
  const previousProject = projectIndex > 0 ? collection[projectIndex - 1] : null;
  const nextProject = projectIndex >= 0 && projectIndex < collection.length - 1 ? collection[projectIndex + 1] : null;
  const navigateTo = useCallback((index: number) => {
    document.querySelector<HTMLButtonElement>(`.collection-card-${index + 1}`)?.click();
  }, []);

  useFocusTrap(dialogContentRef, {
    isActive: Boolean(project),
    onEscape: () => onOpenChange(false),
    onArrowLeft: () => {
      if (previousProject) navigateTo(projectIndex - 1);
    },
    onArrowRight: () => {
      if (nextProject) navigateTo(projectIndex + 1);
    },
    initialFocusSelector: ".credential-preview-close, .collection-dialog-breadcrumb button",
  });

  useEffect(() => {
    if (!project) return;
    setDialogImageReady(false);
    const priorityImage = new Image();
    priorityImage.decoding = "async";
    priorityImage.src = project.image;
    priorityImage.decode?.().then(() => setDialogImageReady(true)).catch(() => setDialogImageReady(true));
    return () => {
      priorityImage.onload = null;
      priorityImage.onerror = null;
    };
  }, [project]);

  if (!project) return null;
  if (loading)
    return (
      <DialogRoot open={dialogOpen} onOpenChange={onOpenChange}>
        <DialogContent
          ref={dialogContentRef}
          className={`collection-dialog collection-dialog-loading-shell ${isClosing ? "is-closing" : ""} ${staticMotion ? "is-static" : ""} rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl`}
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onCloseAutoFocus();
          }}
        >
          <CollectionDialogAperture staticMotion={staticMotion} />
          <DialogTitle className="sr-only">Loading {project.title}</DialogTitle>
          <DialogDescription className="sr-only">Preparing project collection details.</DialogDescription>
          <div className="collection-dialog-loader" role="status" aria-live="polite">
            <img
              className={`collection-dialog-loader-image ${dialogImageReady ? "is-ready" : ""}`}
              src={project.image}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
            />
            <div className="collection-dialog-loader-orbit">
              <Spinner className="size-7 text-violet-200" />
            </div>
            <p className="label text-violet-200">Aligning project signal</p>
            <span>Preparing {project.title}</span>
            <div className="collection-loader-progress" aria-hidden="true"><i /></div>
          </div>
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
            </span>
            <button
              type="button"
              className="credential-preview-close collection-dialog-loader-close static"
              onClick={() => onOpenChange(false)}
              aria-label="Close project collection details (Esc)"
            >
              <X size={16} />
            </button>
          </div>
        </DialogContent>
      </DialogRoot>
    );

  return (
    <DialogRoot open={dialogOpen} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialogContentRef}
        className={`collection-dialog ${isClosing ? "is-closing" : ""} ${staticMotion ? "is-static" : ""} max-h-[min(48rem,calc(100svh-2rem))] overflow-y-auto rounded-none border-white/15 bg-[#0b0912] p-0 text-[#f4f0ff] shadow-[0_28px_100px_rgba(0,0,0,.62)] sm:max-w-4xl`}
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onCloseAutoFocus();
        }}
      >
        <div className="collection-dialog-shell">
          <div className={`collection-dialog-visual ${dialogImageReady ? "is-image-ready" : ""}`} aria-hidden="true">
            <img
              src={project.image}
              alt=""
              fetchPriority="high"
              decoding="async"
              onLoad={() => setDialogImageReady(true)}
              onError={() => setDialogImageReady(true)}
            />
            <span>Collection / {String(projectIndex + 1).padStart(2, "0")}</span>
          </div>
          <div className="collection-dialog-copy">
            <div className="flex items-start justify-between gap-5">
              <div>
                <nav className="collection-dialog-breadcrumb" aria-label="Project Collection breadcrumb">
                  <button
                    type="button"
                    onClick={handleBackToCollection}
                    aria-label="Close project details and return to Project Collection"
                  >
                    <ChevronLeft size={13} aria-hidden="true" />
                    <span>Back to collection</span>
                  </button>
                </nav>
                <p className="label text-violet-200">Project collection</p>
                <DialogTitle className="display mt-4 max-w-[18ch] text-3xl leading-[.94] text-white sm:text-5xl">
                  {project.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd>
                </span>
                <button
                  type="button"
                  className="credential-preview-close shrink-0"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close project collection details (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <DialogDescription className="mt-5 max-w-3xl text-sm leading-6 text-[#d3cbdf]">
              {project.tagline}
            </DialogDescription>
            <p className="mt-5 text-sm leading-6 text-[#bcb4ca]">{project.description}</p>
            <dl className="collection-dialog-summary">
              <div><dt>Category</dt><dd>{project.category}</dd></div>
              <div><dt>Status</dt><dd>{project.status}</dd></div>
              <div>
                <dt>{project.role ? "Role" : "Context"}</dt>
                <dd>{project.role ?? project.context ?? "Project collection"}</dd>
              </div>
            </dl>
            <section className="collection-detail-section">
              <p className="label">Problem solved</p>
              <p>{project.problem}</p>
            </section>
            <Suspense fallback={null}>
              <EngineeringDecisionsBreakdown
                projectId={project.id as DecisionProjectId}
                tone={project.id === "smart-aroma-diffuser" ? "cyan" : "violet"}
              />
            </Suspense>
            <section className="collection-detail-section">
              <p className="label">Main features</p>
              <ul>
                {project.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheckBig size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="collection-detail-section">
              <p className="label">Technologies & skills</p>
              <div className="collection-tech-list">
                {project.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            </section>
            {project.results ? (
              <section className="collection-detail-section">
                <p className="label">Important results</p>
                <ul>
                  {project.results.map((result) => (
                    <li key={result}>
                      <span className="ai-studio-bullet" aria-hidden="true" />
                      <span>{result}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="collection-detail-section">
              <p className="label">Tags</p>
              <div className="collection-tag-list">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>
            {project.liveUrl ? (
              <a className="collection-live-demo" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                Live demo <ArrowUpRight size={15} />
              </a>
            ) : null}
            <p className="collection-security-note">
              <span className="signal-dot" aria-hidden="true" />
              This collection entry does not expose source code or repository links.
            </p>
          </div>
        </div>
      </DialogContent>
    </DialogRoot>
  );
}

function CollectionDialogNavigator({
  project,
  collection,
  loading,
}: {
  project: CollectionProjectRecord | null;
  collection: readonly CollectionProjectRecord[];
  loading: boolean;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!project || loading) {
      setTarget(null);
      return;
    }
    const frame = window.requestAnimationFrame(() =>
      setTarget(document.querySelector<HTMLDivElement>(".collection-dialog-copy > .flex"))
    );
    return () => window.cancelAnimationFrame(frame);
  }, [loading, project]);

  if (!project || !target) return null;
  const projectIndex = collection.findIndex((entry) => entry.id === project.id);
  const previousProject = collection[projectIndex - 1];
  const nextProject = collection[projectIndex + 1];
  const navigateTo = (index: number) => document.querySelector<HTMLButtonElement>(`.collection-card-${index + 1}`)?.click();

  return createPortal(
    <nav className="collection-dialog-nav" aria-label="Project Collection navigation">
      <button
        type="button"
        onClick={() => navigateTo(projectIndex - 1)}
        disabled={!previousProject}
        aria-label={previousProject ? `Previous project: ${previousProject.title} (Shortcut: Left Arrow)` : "No previous project"}
      >
        <ChevronLeft size={15} aria-hidden="true" />
        <span>Previous</span>
        <kbd
          className="hidden sm:inline-block ml-1 font-mono text-[9px] px-1 py-0.5 rounded bg-white/10 text-violet-300/80 border border-white/10"
          aria-hidden="true"
        >
          ←
        </kbd>
      </button>
      <p aria-live="polite">
        <span>Project</span> {String(projectIndex + 1).padStart(2, "0")} <i>/</i> {String(collection.length).padStart(2, "0")}
      </p>
      <button
        type="button"
        onClick={() => navigateTo(projectIndex + 1)}
        disabled={!nextProject}
        aria-label={nextProject ? `Next project: ${nextProject.title} (Shortcut: Right Arrow)` : "No next project"}
      >
        <kbd
          className="hidden sm:inline-block mr-1 font-mono text-[9px] px-1 py-0.5 rounded bg-white/10 text-violet-300/80 border border-white/10"
          aria-hidden="true"
        >
          →
        </kbd>
        <span>Next</span>
        <ChevronRight size={15} aria-hidden="true" />
      </button>
    </nav>,
    target
  );
}

export function ProjectCollectionDialog({
  project,
  collection,
  loading,
  onOpenChange,
  onCloseAutoFocus,
  motionPaused,
}: {
  project: CollectionProjectRecord | null;
  collection: readonly CollectionProjectRecord[];
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: () => void;
  motionPaused: boolean;
}) {
  return (
    <>
      <ProjectCollectionDialogBase
        project={project}
        collection={collection}
        loading={loading}
        onOpenChange={onOpenChange}
        onCloseAutoFocus={onCloseAutoFocus}
        motionPaused={motionPaused}
      />
      <CollectionDialogNavigator project={project} collection={collection} loading={loading} />
      <SmartAromaWorkflowPortal project={project} loading={loading} motionPaused={motionPaused} />
    </>
  );
}
