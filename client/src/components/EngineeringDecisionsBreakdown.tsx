import { useState } from "react";
import { ChevronDown, GitBranch, Scale, Sparkles } from "lucide-react";

export type DecisionProjectId =
  | "attack-study"
  | "delivery-study"
  | "ai-content-studio"
  | "polur-charm"
  | "anime-pinterest-automation"
  | "social-reaction-publisher"
  | "myjob-ai-radar"
  | "smart-aroma-diffuser";

interface EngineeringDecision {
  code: string;
  title: string;
  choice: string;
  tradeoff: string;
  outcome: string;
}

const DECISIONS_BY_PROJECT: Record<DecisionProjectId, readonly EngineeringDecision[]> = {
  "attack-study": [
    {
      code: "ADR-01",
      title: "Model Selection · XGBoost over Linear & Margin Baselines",
      choice: "Benchmarked XGBoost, SVM, Logistic Regression, and Gradient Boosting on the same cybersecurity dataset.",
      tradeoff: "Accepted extra hyperparameter tuning over simpler linear models to capture non-linear attack feature interactions.",
      outcome: "Selected XGBoost as the strongest classifier at 85% classification accuracy.",
    },
    {
      code: "ADR-02",
      title: "Unified Preprocessing & Reproducible Evaluation Flow",
      choice: "Standardized feature preparation and evaluation splits across all four Scikit-learn classifiers.",
      tradeoff: "Avoided model-specific shortcuts so every candidate was measured under identical data conditions.",
      outcome: "Produced directly comparable metrics and prevented evaluation leakage across experiments.",
    },
  ],
  "delivery-study": [
    {
      code: "ADR-01",
      title: "Task-First Mobile Ordering Hierarchy",
      choice: "Structured the primary flow around direct discovery → cart → live order tracking rather than dense multi-tab menus.",
      tradeoff: "Trimmed secondary browsing chrome to preserve thumb-friendly clarity on compact mobile screens.",
      outcome: "Mapped 15+ cohesive Figma screens with clear checkout and delivery-state transitions.",
    },
    {
      code: "ADR-02",
      title: "Material Design System + Dual Usability Cycles",
      choice: "Built reusable Material Design components and refined layouts across two usability review rounds.",
      tradeoff: "Invested extra iteration time in hierarchy, spacing, and touch targets before finalizing handoff.",
      outcome: "Delivered cleaner, developer-ready mobile interaction flows with lower cognitive friction.",
    },
  ],
  "ai-content-studio": [
    {
      code: "ADR-01",
      title: "Multi-Tier Fallback Routing & Exponential Backoff",
      choice: "Layered resilient download/processing paths with urllib3 exponential-backoff retries and API quota tracking.",
      tradeoff: "Added routing complexity compared to a single linear script so transient upstream failures do not halt runs.",
      outcome: "Maintains continuous cloud execution across stateless cold starts on Render and GitHub Actions.",
    },
    {
      code: "ADR-02",
      title: "SHA-256 + Fuzzy Deduplication with Thread Safety",
      choice: "Combined SHA-256 hash persistence, regex filtering, fuzzy matching, and threading.Lock / RLock synchronization.",
      tradeoff: "Maintained explicit lock boundaries and persisted state instead of lightweight fire-and-forget workers.",
      outcome: "Prevents duplicate uploads and race conditions during concurrent multi-channel processing.",
    },
    {
      code: "ADR-03",
      title: "Split AI Pipeline · Groq LLaMA + Gemini / Imagen 3",
      choice: "Delegated fast SEO tags and descriptions to Groq LLaMA while using Gemini and Imagen 3 for multimodal captions and thumbnails.",
      tradeoff: "Orchestrated multiple AI providers instead of one monolithic call to match model strengths to each stage.",
      outcome: "Balanced fast publishing throughput with richer bilingual metadata and thumbnail quality.",
    },
  ],
  "polur-charm": [
    {
      code: "ADR-01",
      title: "Unified Travel & Civic Information Architecture",
      choice: "Merged heritage directories, 24/7 transit planning, ghat safety advisories, and public utilities into one platform.",
      tradeoff: "Designed deeper navigation categorization rather than splitting tourism and civic utilities into separate apps.",
      outcome: "Serves both local residents and Parvathamalai visitors from a single reliable discovery hub.",
    },
    {
      code: "ADR-02",
      title: "Bilingual English / Tamil i18n with Schema.org SEO",
      choice: "Built localization pathways and structured Schema.org metadata directly into React 19 + TanStack Router.",
      tradeoff: "Structured content models upfront for dual-language parity instead of bolting translation on later.",
      outcome: "Improves regional search visibility while keeping English and Tamil navigation consistent.",
    },
    {
      code: "ADR-03",
      title: "Gamified Heritage Quest Engagement Layer",
      choice: "Layered quiz trails, XP progression, and collectible badges onto regional destination listings.",
      tradeoff: "Expanded scope beyond a static directory to encourage repeat exploration across nearby heritage spots.",
      outcome: "Turns passive landmark lookup into guided, replayable cultural discovery.",
    },
  ],
  "anime-pinterest-automation": [
    {
      code: "ADR-01",
      title: "Standardized 1000×1500 Image Pipeline before Publishing",
      choice: "Normalized scraped Telegram assets with Pillow resizing, cropping, and watermarking ahead of API submission.",
      tradeoff: "Added local image-processing overhead rather than forwarding raw source images directly.",
      outcome: "Ensured consistent vertical pin framing and reduced Pinterest API rejections.",
    },
    {
      code: "ADR-02",
      title: "Rate-Limited Background Posting Queue",
      choice: "Buffered publishing through a scheduled queue enforcing daily posting quotas and API rate limits.",
      tradeoff: "Delayed immediate posting in favor of steady, compliant publishing cadence.",
      outcome: "Protected account health and kept automated affiliate publishing stable over continuous runs.",
    },
  ],
  "social-reaction-publisher": [
    {
      code: "ADR-01",
      title: "Automated 9:16 Split-Screen FFmpeg Rendering + Audio Normalization",
      choice: "Built an FFmpeg pipeline that composes vertical reaction layouts and normalizes audio levels automatically.",
      tradeoff: "Accepted heavier CPU media encoding on cloud runs instead of manual editing presets.",
      outcome: "Delivered consistent Shorts and Reels output ready for multi-platform publishing.",
    },
    {
      code: "ADR-02",
      title: "Human-in-the-Loop Telegram Approval Gate",
      choice: "Inserted Telegram approval controls and SQLite state tracking between AI generation and upload.",
      tradeoff: "Introduced an explicit review checkpoint rather than fully unguarded auto-posting.",
      outcome: "Preserved quality control and upload-limit discipline across YouTube and Instagram.",
    },
  ],
  "myjob-ai-radar": [
    {
      code: "ADR-01",
      title: "Multi-Source Monitoring + AI Compatibility Scoring",
      choice: "Aggregated fragmented job feeds with Playwright and scored role fit using Gemini and Groq before alerting.",
      tradeoff: "Maintained scraper and recovery logic instead of relying on a single job board API.",
      outcome: "Surfaced higher-signal entry-level roles with far less manual searching.",
    },
    {
      code: "ADR-02",
      title: "Telegram Bot + Companion Mini-App Workflow",
      choice: "Paired instant Telegram alerts with an interactive Mini-App and Notion/FPDF tracking pipeline.",
      tradeoff: "Designed a lightweight mobile-first control layer rather than a heavy standalone dashboard.",
      outcome: "Enabled fast filtering, tailored material generation, and tracking directly inside daily messaging.",
    },
  ],
  "smart-aroma-diffuser": [
    {
      code: "ADR-01",
      title: "Fuzzy Logic Control over Fixed Time-Based Diffusion",
      choice: "Modeled temperature and humidity sensor inputs with Fuzzy Logic rules to modulate aroma output dynamically.",
      tradeoff: "Added rule-base design and sensor calibration compared to a simple timer relay.",
      outcome: "Adapted diffusion intensity to live ambient conditions while improving efficiency.",
    },
    {
      code: "ADR-02",
      title: "Controlled Side-by-Side Benchmarking with SPSS",
      choice: "Evaluated Fuzzy Logic against a traditional Time-Based Algorithm using experimental prototype trials.",
      tradeoff: "Ran structured comparative measurements rather than relying on qualitative observation alone.",
      outcome: "Validated power-consumption and efficiency gains with quantitative statistical evidence.",
    },
  ],
};

interface EngineeringDecisionsBreakdownProps {
  projectId: DecisionProjectId;
  tone?: "violet" | "cyan";
}

export function EngineeringDecisionsBreakdown({
  projectId,
  tone = "violet",
}: EngineeringDecisionsBreakdownProps) {
  const decisions = DECISIONS_BY_PROJECT[projectId];
  const [expandedIndex, setExpandedIndex] = useState<number>(0);

  if (!decisions?.length) return null;

  const isCyan = tone === "cyan";

  return (
    <div
      role="region"
      className="ai-studio-detail-section engineering-decisions-block"
      aria-label="Engineering decisions breakdown"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={`label flex items-center gap-2 text-[0.52rem] font-extrabold tracking-[0.12em] ${
            isCyan ? "text-[#a5f3fc]" : "text-[#c4b5fd]"
          }`}
        >
          <GitBranch
            size={12}
            aria-hidden="true"
            className={isCyan ? "text-cyan-300" : "text-violet-300"}
          />
          Engineering decisions
        </p>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
          Choice · Trade-off · Outcome
        </span>
      </div>

      <div className="mt-3 grid gap-2.5">
        {decisions.map((item, index) => {
          const isOpen = expandedIndex === index;
          return (
            <div
              key={item.code}
              className={`overflow-hidden border transition-colors ${
                isOpen
                  ? isCyan
                    ? "border-cyan-300/35 bg-cyan-950/20"
                    : "border-violet-300/35 bg-violet-950/25"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedIndex(isOpen ? -1 : index)}
                aria-expanded={isOpen}
                className="flex min-h-[44px] w-full items-start justify-between gap-3 px-3.5 py-3 text-left sm:items-center sm:px-4"
              >
                <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-3">
                  <span
                    className={`mt-0.5 shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] sm:mt-0 ${
                      isCyan
                        ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-200"
                        : "border-violet-300/30 bg-violet-400/10 text-violet-200"
                    }`}
                  >
                    {item.code}
                  </span>
                  <span className="text-xs leading-snug font-semibold tracking-[0.01em] text-white sm:text-[0.82rem]">
                    {item.title}
                  </span>
                </div>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className={`mt-0.5 shrink-0 text-white/55 transition-transform duration-200 sm:mt-0 ${
                    isOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {isOpen ? (
                <div className="grid gap-3 border-t border-white/10 px-4 py-3.5 sm:grid-cols-3">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55">
                      <GitBranch size={11} aria-hidden="true" />
                      Decision
                    </p>
                    <p className="text-xs leading-5 text-[#d8d1e6]">{item.choice}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55">
                      <Scale size={11} aria-hidden="true" />
                      Trade-off
                    </p>
                    <p className="text-xs leading-5 text-[#c2b9d4]">{item.tradeoff}</p>
                  </div>
                  <div className="space-y-1">
                    <p
                      className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        isCyan ? "text-cyan-200" : "text-violet-200"
                      }`}
                    >
                      <Sparkles size={11} aria-hidden="true" />
                      Outcome
                    </p>
                    <p className="text-xs leading-5 text-white/95">{item.outcome}</p>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
