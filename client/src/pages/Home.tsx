/**
 * Obsidian Studio page — an asymmetric editorial reel with ultraviolet signals and purposeful micro-motion.
 * Hero portrait: calibrated video frames follow the cursor on fine-pointer devices, with a static fallback.
 */
import { type CSSProperties, FocusEvent, FormEvent, lazy, memo, MouseEvent, PointerEvent as ReactPointerEvent, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, type Variants } from "framer-motion";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { toast } from "sonner";
import { AmbientBackground } from "@/components/AmbientBackground";
import { MagneticNav } from "@/components/MagneticNav";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { CursorPortrait } from "@/components/CursorPortrait";
import { LazyProjectImage, markImagePredecoded } from "@/hooks/useLazyImage";
import { scrollToElement } from "@/hooks/useSmoothScroll";

const ExperienceConnectionMap = lazy(() =>
  import("@/components/ExperienceConnectionMap").then((m) => ({ default: m.ExperienceConnectionMap }))
);
const MobileNavDrawer = lazy(() =>
  import("@/components/MobileNavDrawer").then((m) => ({ default: m.MobileNavDrawer }))
);
const ProjectOrbitSelector = lazy(() =>
  import("@/components/ProjectOrbitSelector").then((m) => ({ default: m.ProjectOrbitSelector }))
);
const SocialSharePreviewModal = lazy(() =>
  import("@/components/SocialSharePreviewModal").then((m) => ({ default: m.SocialSharePreviewModal }))
);
const FloatingCardSuitsField = lazy(() =>
  import("@/components/FloatingCardSuitsField").then((m) => ({ default: m.FloatingCardSuitsField }))
);
const CredentialsSignalCanvas = lazy(() =>
  import("@/components/CredentialsSignalCanvas").then((m) => ({ default: m.CredentialsSignalCanvas }))
);
const ExperienceContoursCanvas = lazy(() =>
  import("@/components/ExperienceContoursCanvas").then((m) => ({ default: m.ExperienceContoursCanvas }))
);
const CollectionFieldCanvas = lazy(() =>
  import("@/components/CollectionFieldCanvas").then((m) => ({ default: m.CollectionFieldCanvas }))
);
const MjLogoCometOverlay = lazy(() =>
  import("@/components/MjLogoCometOverlay").then((m) => ({ default: m.MjLogoCometOverlay }))
);
const CredentialPreviewDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.CredentialPreviewDialog }))
);
const AttackStudyDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.AttackStudyDialog }))
);
const DeliveryStudyDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.DeliveryStudyDialog }))
);
const AIContentStudioDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.AIContentStudioDialog }))
);
const PolurCharmDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.PolurCharmDialog }))
);
const ProjectCollectionDialog = lazy(() =>
  import("@/components/PortfolioBriefDialogs").then((m) => ({ default: m.ProjectCollectionDialog }))
);
import {
  ArrowDownRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  CircleCheckBig,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Download,
  Github,
  GraduationCap,
  Layers3,
  Layout,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Palette,
  Pause,
  Phone,
  Play,
  Send,
  Server,
  Share2,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";

const navItems = [
  ["About", "about"],
  ["Work", "work"],
  ["Experience", "experience"],
  ["Contact", "contact"],
] as const;

const HERO_NAME_SPARKS = [
  { left: "8%", top: "22%", dx: "34px", dy: "-10px", tilt: "-28deg", delay: "-1.1s" },
  { left: "56%", top: "14%", dx: "22px", dy: "14px", tilt: "36deg", delay: "-3.2s" },
  { left: "82%", top: "63%", dx: "-28px", dy: "-12px", tilt: "-48deg", delay: "-4.7s" },
  { left: "27%", top: "76%", dx: "42px", dy: "-8px", tilt: "12deg", delay: "-5.8s" },
] as const;

const skills = [
  { title: "Languages", code: "01", items: ["Java", "JavaScript", "TypeScript", "Python", "SQL", "PL/SQL"] },
  { title: "Frontend", code: "02", items: ["HTML5", "CSS3", "React fundamentals", "Responsive Design"] },
  { title: "UI / UX", code: "03", items: ["Figma", "Wireframing", "Prototyping", "Material Design", "Usability Testing"] },
  { title: "Backend", code: "04", items: ["Java", "Spring Boot", "REST API", "MySQL", "Firebase Realtime DB"] },
  { title: "Cloud, Tools & Process", code: "05", items: ["Git", "GitHub", "VS Code", "Oracle APEX", "Agile", "Scrum"] },
  { title: "Applied ML", code: "06", items: ["Scikit-learn", "XGBoost", "SVM", "Logistic Regression", "Gradient Boosting"] },
];

const experience = [
  {
    period: "09/2025 — 11/2025",
    role: "Project Intern",
    company: "Infosys Springboard · Internship 6.0",
    place: "Remote",
    details: [
      "Built a full-stack Dynamic Ride Sharing and Carpooling Platform using Java, Spring Boot, and MySQL.",
      "Implemented 8+ RESTful APIs for user registration, trip matching, booking, and route tracking.",
    ],
    tags: ["Java", "Spring Boot", "REST APIs", "MySQL"],
  },
  {
    period: "01/2024 — 03/2024",
    role: "UI/UX Design Intern",
    company: "Fluezen Technology",
    place: "Chennai, Tamil Nadu",
    details: [
      "Designed and delivered 10+ mobile and web UI screens in Figma within a two-month sprint.",
      "Conducted usability testing across 3 iterative design cycles, reducing handoff time by approximately 25%.",
    ],
    tags: ["Figma", "Mobile UI", "Design Systems", "Usability Testing"],
  },
  {
    period: "06/2023 — 08/2023",
    role: "UI/UX Design Intern",
    company: "Kaashiv Infotech",
    place: "Chennai, Tamil Nadu",
    details: [
      "Developed a Figma component library of 20+ UI elements, reducing screen design time by 30%.",
      "Designed mobile application screens applying Material Design principles and 8-point grid systems.",
    ],
    tags: ["Material Design", "Component Library", "8-pt Grid", "Prototyping"],
  },
  {
    period: "09/2021 — 05/2025",
    role: "B.Tech in Information Technology",
    company: "Saveetha School of Engineering",
    place: "Chennai, Tamil Nadu",
    details: [
      "Graduated with 8.0 / 10.0 CGPA; delivered capstone ML research achieving 85% accuracy on network intrusion attack detection.",
      "Built rigorous foundations across Data Structures & Algorithms, Java OOP, Relational Databases (MySQL), and Software Engineering.",
    ],
    tags: ["Data Structures", "Java OOP", "MySQL", "ML Capstone (85%)"],
    highlights: [
      { label: "Status", value: "Graduated" },
      { label: "CGPA", value: "8.0 / 10.0" },
      { label: "ML Capstone", value: "85% Accuracy" },
    ],
  },
];

const certifications = [
  { issuer: "Oracle", title: "APEX Cloud Developer Professional", meta: "1Z0-771", theme: "Application development", focus: "Cloud delivery" },
  { issuer: "IBM", title: "Artificial Intelligence Fundamentals", meta: "SkillsBuild", theme: "Applied intelligence", focus: "AI foundations" },
  { issuer: "NPTEL", title: "Introduction to IoT", meta: "Credential", theme: "Connected systems", focus: "IoT concepts" },
  { issuer: "Infosys", title: "Springboard Internship 6.0", meta: "Certificate", theme: "Industry practice", focus: "Product delivery" },
] as const;

const reelItems = ["React interfaces", "Figma systems", "Java services", "REST APIs", "Product thinking", "Applied ML"];
const professionalRoles = ["Frontend Developer", "UI/UX Designer", "Java Developer"];
// Obsidian Studio gaze calibration: make the iris visibly responsive while keeping a safety margin inside each white socket.
const orbitProjects = [
  { id: "attack-study", index: "01", title: "Attack Prediction Model", discipline: "Machine Learning · Python", signal: "85% Accuracy" },
  { id: "delivery-study", index: "02", title: "Food Delivery App", discipline: "Mobile UI/UX · Figma", signal: "15+ Screens" },
  { id: "ai-content-studio", index: "03", title: "Autonomous AI Studio", discipline: "Video Engineering · LLaMA", signal: "Auto Pipeline" },
  { id: "polur-charm", index: "04", title: "Polur Charm Civic Hub", discipline: "Civic Web · React 19", signal: "24/7 Transit" },
] as const;
type OrbitProjectId = (typeof orbitProjects)[number]["id"];
const recruiterReviewSteps = [
  { id: "top", index: "01", label: "Availability", note: "Open to internships and collaborative product work." },
  { id: "about", index: "02", label: "Core proof", note: "React components, Figma screens, and 85% ML accuracy." },
  { id: "work", index: "03", label: "Selected work", note: "Machine-learning evaluation and mobile product design." },
  { id: "contact", index: "04", label: "Contact", note: "Reply within 1–2 days." },
] as const;
const caseSignals = {
  "attack-study": {
    challenge: "Separate high-signal attack patterns from a noisy cybersecurity dataset.",
    approach: "Compared four supervised learning models with a consistent evaluation flow.",
    outcome: "XGBoost delivered the strongest result at 85% classification accuracy.",
  },
  "delivery-study": {
    challenge: "Make a multi-step ordering journey feel direct on a small mobile screen.",
    approach: "Mapped discovery, cart, and tracking across a cohesive Figma flow.",
    outcome: "Refined 15+ screens through two usability review cycles.",
  },
  "polur-charm": {
    challenge: "Make regional travel information, public services, and heritage discovery easier to use in one bilingual place.",
    approach: "Combined local directories, transit planning, safety information, public utility maps, and game-like exploration tools.",
    outcome: "An active digital guide for residents and travellers exploring Polur, Parvathamalai, and nearby destinations.",
  },
} as const;
type CaseStudyId = keyof typeof caseSignals;
const projectCollection = [
  {
    id: "anime-pinterest-automation",
    title: "Anime Pinterest Automation Bot",
    label: "Backend automation",
    tagline: "Automated scraping, image processing, and affiliate monetization pipeline for Pinterest.",
    category: "Backend Development & Automation",
    status: "Completed",
    description: "A Python automation service that processes art content from Telegram channels, prepares Pinterest-friendly images, generates contextual affiliate links, and publishes pins through the Pinterest API with rate limiting and daily quotas.",
    problem: "Streamlines repeated content extraction, preparation, affiliate linking, and scheduled publishing into one controlled workflow.",
    features: ["Automated content extraction and processing", "1000×1500 resizing, cropping, and watermarking", "Affiliate-link and hashtag generation", "Background posting queue with daily limits", "Pinterest media publishing and board selection"],
    technologies: ["Python", "BeautifulSoup4", "Pillow", "Pinterest API v5", "Flask", "Requests", "Render"],
    tags: ["Python", "Automation", "Web Scraping", "REST APIs", "Image Processing", "Social Media Bot"],
    image: "/images/project-collection-pinterest-automation_0e75a634.jpg",
    placeholder: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAlABwDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAMEBQYC/8QAJRAAAgIBBAEDBQAAAAAAAAAAAQIAAxEEEiExUQUGYRMkMkFS/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFREBAQAAAAAAAAAAAAAAAAAAAAH/2gAMAwEAAhEDEQA/AOPEq0elbU3Vp+IdtoY9AyaW6W96xT3tV901Btaj28ml0TXKzWMBkkgACc/dWaXCuRkjPE3vU/VbrTZ9M/bmtUGfPxOfvzvG5i3A5MLSQY+g4bBwQQeCYkAnqOVyqhSoOPIiIttRBpECWF8HO3+ZnvhmyuAI3fWSC1fnoyc9mKoB8cRy3nIBVT+usQhER4d8nrEVu+IQkH//2Q==",
    alt: "Original cinematic image automation visual with abstract creative image tiles and content-processing signals",
  },
  {
    id: "social-reaction-publisher",
    title: "Automated Social Media Reaction & Content Publishing Bot",
    label: "AI media processing",
    tagline: "End-to-end automated video reaction rendering, AI metadata generation, and multi-platform publishing pipeline.",
    category: "Backend & Automation Engineering / AI Media Processing",
    status: "Complete / Production-Ready",
    role: "Sole Developer / Architect",
    description: "An automated Python application for continuous cloud execution that processes short-form video, renders vertical split-screen reactions with FFmpeg, generates AI-assisted SEO metadata, and supports YouTube Shorts and Instagram Reels publishing workflows.",
    problem: "Reduces manual video processing, metadata preparation, approval, and multi-platform publishing work.",
    features: ["Multi-tier fallback content ingestion", "9:16 split-screen reaction rendering", "Adaptive audio normalization", "AI-generated titles, descriptions, and hashtags", "Telegram approvals, scheduling, and upload limits"],
    technologies: ["Python", "FFmpeg", "TeleBot", "Groq API", "YouTube Data API v3", "Meta Graph API", "Instagrapi", "SQLite", "Render"],
    tags: ["Python", "AI", "Automation", "FFmpeg", "Media Processing", "Groq LLM", "YouTube API", "Instagram API"],
    image: "/images/project-collection-social-publishing_227bb808.jpg",
    placeholder: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAlABwDASIAAhEBAxEB/8QAGgAAAwADAQAAAAAAAAAAAAAAAAMEAQIFBv/EACcQAAICAQQABAcAAAAAAAAAAAECABEDBBIhMRNBUZEFIjJCYXGx/8QAFwEBAQEBAAAAAAAAAAAAAAAAAgABA//EABkRAQADAQEAAAAAAAAAAAAAAAABAhEhMf/aAAwDAQACEQMRAD8A8aJRpcSOzHKflVSaBomIEuwtiXSbPCY5nb6z1X4jpGyiBhOwmgSBwK9Yhl2tXmO50/iFIcSHFVKO1q+P5c5zgKdpXkDnmK0YxjYR2D7S7THNqPDwKu4XxQhjXM6hXVXP27zz73GY8yYQwKK22+RxzXl+o6Vz0vCNaT4rWNoBIEjJF9R+rzDKw2FtoFCzcmnO89CscbhyAT2fWYZ2bs3CEOyTWEIQp//Z",
    alt: "Original cinematic AI media publishing visual with abstract vertical video frames and automation signals",
  },
  {
    id: "myjob-ai-radar",
    title: "MyJob AI Radar",
    label: "AI career intelligence",
    tagline: "Autonomous AI-powered job radar and application assistant with multi-source job monitoring and Telegram-based management.",
    category: "AI Automation / Career Intelligence",
    status: "Production-Ready",
    description: "An AI-powered career intelligence platform that aggregates entry-level technology opportunities, analyzes job postings, prepares tailored application materials, and helps track opportunities through Telegram management and a companion Mini-App.",
    problem: "Reduces time spent searching fragmented job sources, preparing repetitive application materials, and tracking applications.",
    features: ["Multi-source job monitoring and aggregation", "AI job analysis and compatibility scoring", "Tailored résumé and cover-letter generation", "Telegram Bot management and Mini-App filtering", "Application tracking, monitoring, and error recovery"],
    technologies: ["Python", "Flask", "Telegram Bot API", "Playwright", "Google Gemini API", "Groq API", "FPDF", "Notion API", "Docker", "GitHub Actions"],
    tags: ["Python", "Telegram Bot", "Playwright", "Generative AI", "Google Gemini", "Groq", "Web Automation", "Flask", "Docker", "CI/CD"],
    liveUrl: "https://nm969989-cmd.github.io/myjob-ai-bot/",
    image: "/images/project-collection-myjob-radar_8cc39039.jpg",
    placeholder: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAlABwDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAIDAQQG/8QAHxABAAMAAgIDAQAAAAAAAAAAAQACERIhAzETQWEi/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAIBA//EABcRAQEBAQAAAAAAAAAAAAAAAAARAQL/2gAMAwEAAhEDEQA/APInHgmdv3HQ4Jmon9HqSq/WbsrTCqa/pOuMJeoKCJvvIlgHCdXw0fFzfJWveZnc57gWcd/Y65gQYxZHSJNkUXPLtGvE97sivfcp4aPk5BvRvUk+5W2DIQhIaYs19OTIQgf/2Q==",
    alt: "Original cinematic AI career radar with abstract opportunity cards and scanning signals",
  },
  {
    id: "smart-aroma-diffuser",
    title: "Smart Aroma Diffuser",
    label: "IoT & fuzzy logic",
    tagline: "Fuzzy Logic Control versus Time-Based Algorithms for efficient and adaptive aroma diffusion.",
    category: "IoT / Smart Systems / Research & Automation",
    status: "Completed",
    context: "College academic project / research prototype",
    description: "A smart aroma diffuser prototype comparing Fuzzy Logic Control with a traditional Time-Based Algorithm for adaptive aroma diffusion under changing temperature and humidity conditions.",
    problem: "Fixed-interval diffusers cannot dynamically adapt to changing environmental conditions.",
    features: ["Temperature and humidity sensing", "Fuzzy Logic Control for adaptive aroma output", "Time-Based Algorithm comparison", "Power-consumption and efficiency analysis", "Experimental prototype testing with SPSS comparison"],
    technologies: ["Fuzzy Logic Control", "Time-Based Control", "Environmental Sensors", "IoT Concepts", "SPSS", "Data Analysis", "Prototype Development"],
    results: ["92.5% FLC mean accuracy", "85.2% FLC mean efficiency", "18–20% reported FLC battery consumption", "FLC outperformed the Time-Based Algorithm across reported performance measures"],
    tags: ["Fuzzy Logic", "IoT", "Sensors", "Smart Automation", "SPSS", "Data Analysis", "Research Prototype"],
    image: "/images/project-collection-aroma-diffuser_04698510.jpg",
    placeholder: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAlABwDASIAAhEBAxEB/8QAGgAAAwADAQAAAAAAAAAAAAAAAIDAQQFBv/EACEQAAICAgIDAAMAAAAAAAAAAAECABEDIRIxBEFhUXGB/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFxEBAQEBAAAAAAAAAAAAAAAAAAERAv/aAAwDAQACEQMRAD8A8fUooqIJZbIW64/ZqIucdYQWHYsTRYbnU8p+fj4yKs+5zuNy9TFTBlFLGlFn8CItGWwqwyK60aN9iZRXyVbDkXA5vguwPRPYkHNNRoTLcy7lhZPu4rLbWTv9xqpqaN6/scuCdqL+ahCAHQ0YhY33CED/2Q==",
    alt: "Original cinematic smart aroma diffuser research visual with sensor halos and fuzzy-logic light curves",
  },
] as const;
type CollectionProject = (typeof projectCollection)[number];
type ConnectionPrefetchProfile = { enabled: boolean; intentDistance: number; velocityThreshold: number };

function getConnectionPrefetchProfile(): ConnectionPrefetchProfile {
  const fallback = { enabled: true, intentDistance: 18, velocityThreshold: .35 };
  if (typeof navigator === "undefined") return fallback;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number; rtt?: number } }).connection;
  if (!connection) return fallback;
  const constrained = connection.saveData || connection.effectiveType === "slow-2g" || connection.effectiveType === "2g" || (typeof connection.downlink === "number" && connection.downlink < 1.5) || (typeof connection.rtt === "number" && connection.rtt > 600);
  if (constrained) return { enabled: false, intentDistance: Number.POSITIVE_INFINITY, velocityThreshold: Number.POSITIVE_INFINITY };
  const cautious = connection.effectiveType === "3g" || (typeof connection.downlink === "number" && connection.downlink < 3) || (typeof connection.rtt === "number" && connection.rtt > 250);
  return cautious ? { enabled: true, intentDistance: 32, velocityThreshold: .55 } : fallback;
}

const nebulaStars = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  left: 6 + ((index * 37) % 88),
  top: 7 + ((index * 61) % 81),
  size: 1 + ((index * 7) % 3),
  opacity: 0.28 + ((index * 13) % 52) / 100,
  delay: -((index * 17) % 43) / 10,
  speed: 3.8 + ((index * 11) % 31) / 10,
  tone: index % 9 === 0 ? "is-rose" : index % 4 === 0 ? "is-violet" : "",
}));
type InteractionPoint = { id: number; x: number; y: number };
const skillProficiency: Record<string, { level: "Learning" | "Working" | "Proficient" | "Advanced"; dots: number; stars: number }> = {
  // 01 Languages
  Java: { level: "Advanced", dots: 4, stars: 4 },
  JavaScript: { level: "Proficient", dots: 3, stars: 3 },
  TypeScript: { level: "Proficient", dots: 3, stars: 3 },
  Python: { level: "Working", dots: 2, stars: 2 },
  SQL: { level: "Proficient", dots: 3, stars: 3 },
  "PL/SQL": { level: "Working", dots: 2, stars: 2 },

  // 02 Frontend
  HTML5: { level: "Advanced", dots: 4, stars: 4 },
  CSS3: { level: "Advanced", dots: 4, stars: 4 },
  "React fundamentals": { level: "Proficient", dots: 3, stars: 3 },
  "Responsive Design": { level: "Advanced", dots: 4, stars: 4 },
  "React (basic)": { level: "Learning", dots: 1, stars: 1 },

  // 03 UI / UX
  Figma: { level: "Advanced", dots: 4, stars: 4 },
  Wireframing: { level: "Proficient", dots: 3, stars: 3 },
  Prototyping: { level: "Proficient", dots: 3, stars: 3 },
  "Material Design": { level: "Proficient", dots: 3, stars: 3 },
  "Usability Testing": { level: "Working", dots: 2, stars: 2 },
  "Component Library": { level: "Proficient", dots: 3, stars: 3 },

  // 04 Backend
  "Spring Boot": { level: "Proficient", dots: 3, stars: 3 },
  "REST API": { level: "Advanced", dots: 4, stars: 4 },
  MySQL: { level: "Proficient", dots: 3, stars: 3 },
  "Firebase Realtime DB": { level: "Working", dots: 2, stars: 2 },
  Firebase: { level: "Working", dots: 2, stars: 2 },

  // 05 Cloud, Tools & Process
  Git: { level: "Proficient", dots: 3, stars: 3 },
  GitHub: { level: "Proficient", dots: 3, stars: 3 },
  "VS Code": { level: "Advanced", dots: 4, stars: 4 },
  "Oracle APEX": { level: "Learning", dots: 1, stars: 1 },
  Agile: { level: "Working", dots: 2, stars: 2 },
  Scrum: { level: "Working", dots: 2, stars: 2 },

  // 06 Applied ML
  "Scikit-learn": { level: "Proficient", dots: 3, stars: 3 },
  XGBoost: { level: "Proficient", dots: 3, stars: 3 },
  SVM: { level: "Working", dots: 2, stars: 2 },
  "Logistic Regression": { level: "Working", dots: 2, stars: 2 },
  "Gradient Boosting": { level: "Proficient", dots: 3, stars: 3 },
};

interface SkillProof {
  project: string;
  metric: string;
  detail: string;
  linkId: string;
  label: string;
}

const skillProofMap: Record<string, SkillProof> = {
  // 01 Languages
  Java: {
    project: "Infosys Springboard",
    metric: "Ride Sharing Backend",
    detail: "Object-oriented services & booking workflows",
    linkId: "experience",
    label: "Internship",
  },
  JavaScript: {
    project: "Polur Charm",
    metric: "Civic Web Platform",
    detail: "Dynamic client routing, search & interactive filters",
    linkId: "polur-charm",
    label: "Live Site",
  },
  TypeScript: {
    project: "Polur Charm",
    metric: "Type-Safe Architecture",
    detail: "Strict models for transit lines, safety & places",
    linkId: "polur-charm",
    label: "Production",
  },
  Python: {
    project: "Attack Model Study",
    metric: "85% Classification Accuracy",
    detail: "Data pipeline & 4 cybersecurity evaluation models",
    linkId: "attack-study",
    label: "ML Study",
  },
  SQL: {
    project: "Infosys Springboard",
    metric: "Relational Data Modeling",
    detail: "Normalized MySQL schema & transactional queries",
    linkId: "experience",
    label: "Database",
  },
  "PL/SQL": {
    project: "Oracle APEX Cloud",
    metric: "Certified 1Z0-771",
    detail: "Stored procedures & cloud database routines",
    linkId: "credentials",
    label: "Certification",
  },

  // 02 Frontend
  HTML5: {
    project: "Polur Charm",
    metric: "Semantic DOM & SEO",
    detail: "Accessible landmarks, rich cards & structured metadata",
    linkId: "polur-charm",
    label: "Live Project",
  },
  CSS3: {
    project: "Polur Charm & Portfolio",
    metric: "Dark Glassmorphism",
    detail: "Modern backdrop blur, responsive layouts & keyframe effects",
    linkId: "polur-charm",
    label: "Design System",
  },
  "React fundamentals": {
    project: "Polur Charm",
    metric: "React 19 Architecture",
    detail: "Component hierarchy, custom hooks & reactive state",
    linkId: "polur-charm",
    label: "Frontend",
  },
  "Responsive Design": {
    project: "Food Delivery & Polur",
    metric: "Multi-Breakpoint Layouts",
    detail: "Fluid layouts tested from 360px phones to 4K displays",
    linkId: "delivery-study",
    label: "Mobile-First",
  },

  // 03 UI / UX
  Figma: {
    project: "Food Delivery Mobile App",
    metric: "15+ Production Screens",
    detail: "High-fidelity mobile UI & reusable component tokens",
    linkId: "delivery-study",
    label: "Case Study",
  },
  Wireframing: {
    project: "Fluezen Technology",
    metric: "10+ Screens Mapped",
    detail: "Low-to-high fidelity user journeys mapped in sprints",
    linkId: "experience",
    label: "Internship",
  },
  Prototyping: {
    project: "Food Delivery Mobile App",
    metric: "Interactive Task Flows",
    detail: "Order discovery, cart checkout & simulated live tracking",
    linkId: "delivery-study",
    label: "Case Study",
  },
  "Material Design": {
    project: "Kaashiv Infotech",
    metric: "20+ Element UI Kit",
    detail: "8-point grid rhythm, standardized states & elevation",
    linkId: "experience",
    label: "Design System",
  },
  "Usability Testing": {
    project: "Fluezen Technology",
    metric: "3 Review Cycles",
    detail: "User feedback iterations reduced handoff time by 25%",
    linkId: "experience",
    label: "UX Research",
  },

  // 04 Backend
  "Spring Boot": {
    project: "Infosys Springboard",
    metric: "8+ REST Web Services",
    detail: "Dependency injection, route security & business logic",
    linkId: "experience",
    label: "Spring Framework",
  },
  "REST API": {
    project: "Infosys Springboard",
    metric: "8+ Endpoints Shipped",
    detail: "RESTful endpoints for auth, booking & route match",
    linkId: "experience",
    label: "API Design",
  },
  MySQL: {
    project: "Infosys Springboard",
    metric: "Relational Persistence",
    detail: "Indexed tables & normalized ride data schema",
    linkId: "experience",
    label: "Database",
  },
  "Firebase Realtime DB": {
    project: "Realtime Data Sync",
    metric: "Event Synchronization",
    detail: "Document streaming & reactive client subscriptions",
    linkId: "work",
    label: "Cloud DB",
  },

  // 05 Cloud, Tools & Process
  Git: {
    project: "Production Codebases",
    metric: "Branch & Merge Hygiene",
    detail: "Semantic commit history & trunk-based development",
    linkId: "work",
    label: "Tooling",
  },
  GitHub: {
    project: "Public Repositories",
    metric: "Open-Source Codebases",
    detail: "Releases, documentation & collaboration pipelines",
    linkId: "work",
    label: "DevOps",
  },
  "VS Code": {
    project: "Primary Development IDE",
    metric: "Full-Stack Tooling",
    detail: "Configured extensions, linting & debugger setups",
    linkId: "about",
    label: "Workflow",
  },
  "Oracle APEX": {
    project: "Oracle Cloud Developer",
    metric: "1Z0-771 Professional",
    detail: "Certified low-code cloud delivery & SQL integration",
    linkId: "credentials",
    label: "Certification",
  },
  Agile: {
    project: "Fluezen & Kaashiv Sprints",
    metric: "2-Month Agile Sprints",
    detail: "Cross-functional design-to-engineering delivery cycles",
    linkId: "experience",
    label: "Process",
  },
  Scrum: {
    project: "Product Delivery Cycles",
    metric: "Standups & Handoffs",
    detail: "Sprint planning, backlog grooming & retrospectives",
    linkId: "experience",
    label: "Process",
  },

  // 06 Applied ML
  "Scikit-learn": {
    project: "Attack Prediction Study",
    metric: "4-Model Evaluation Pipeline",
    detail: "Standardized cross-validation & confusion matrix scoring",
    linkId: "attack-study",
    label: "ML Pipeline",
  },
  XGBoost: {
    project: "Attack Prediction Study",
    metric: "85% Peak Accuracy",
    detail: "Top performing model selected after comparative evaluation",
    linkId: "attack-study",
    label: "Top Performer",
  },
  SVM: {
    project: "Attack Prediction Study",
    metric: "Support Vector Classifier",
    detail: "Optimal margin boundary separation on cybersecurity dataset",
    linkId: "attack-study",
    label: "Evaluation",
  },
  "Logistic Regression": {
    project: "Attack Prediction Study",
    metric: "Probabilistic Baseline",
    detail: "Standard baseline for binary attack pattern classification",
    linkId: "attack-study",
    label: "Baseline",
  },
  "Gradient Boosting": {
    project: "Attack Prediction Study",
    metric: "Ensemble Classifier",
    detail: "Sequential error minimization across attack vectors",
    linkId: "attack-study",
    label: "Ensemble",
  },
};

function scrollToSection(id: string) {
  scrollToElement(id, -84);
}

async function downloadResume() {
  const pdfPath = "/S_Manoj_Prabhu_Resume.pdf";
  const versionedPdfPath = `${pdfPath}?v=2026-04-b`;
  const fileName = "S_Manoj_Prabhu_Resume.pdf";

  try {
    const res = await fetch(versionedPdfPath, {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });
    if (res.ok) {
      const buffer = await res.arrayBuffer();
      const header = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
      const isValidPdf =
        header.length === 5 &&
        header[0] === 0x25 && // %
        header[1] === 0x50 && // P
        header[2] === 0x44 && // D
        header[3] === 0x46 && // F
        header[4] === 0x2d; // -

      if (isValidPdf) {
        const pdfBlob = new Blob([buffer], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(pdfBlob);
        const anchor = document.createElement("a");
        anchor.href = blobUrl;
        anchor.download = fileName;
        anchor.rel = "noopener noreferrer";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
        toast.success("Résumé PDF downloaded", {
          description: `${fileName} · Saved to your device.`,
        });
        return;
      }
    }
  } catch {
    // Fall back to plain-text résumé below
  }

  const resume = `S MANOJ PRABHU
Java Developer | UI/UX Developer | Python Developer

CONTACT
Email: manojprabhu0707@gmail.com
Phone: +91 9677518268
Location: Polur, Tamil Nadu
Portfolio: https://manoj-prabhu-portfolio.pages.dev
GitHub: https://github.com/manojprabhu07
LinkedIn: https://www.linkedin.com/in/manojprabhu07

PROFESSIONAL SUMMARY
Software developer specializing in Java, UI/UX, and Python with hands-on experience building full-stack and backend applications using Java, Spring Boot, RESTful APIs, and MySQL. Proven ability to design intuitive, user-centric interfaces in Figma (15+ production-ready screens and 20+ reusable UI components) and apply Python and Scikit-learn for Machine Learning (up to 85% classification accuracy).

INTERNSHIP EXPERIENCE
1. Project Intern — Infosys Springboard (Internship 6.0) (09/2025 – 11/2025 | Remote)
   Repository: https://github.com/manojprabhu07/-SmartRide---Dynamic-Ride-Sharing-and-Carpooling-Platform
   • Built a full-stack Dynamic Ride Sharing and Carpooling Platform using Java, Spring Boot, Spring Data JPA, and MySQL.
   • Implemented and tested 8+ RESTful APIs (Postman) for user registration, trip matching, booking, and route tracking.

2. UI/UX Design Intern — Fluezen Technology (01/2024 – 03/2024 | Chennai, Tamil Nadu)
   • Designed and delivered 10+ mobile and web UI screens in Figma within a 2-month sprint.
   • Conducted usability testing across 3 iterative design cycles, reducing handoff time by ~25%.

3. UI/UX Design Intern — Kaashiv Infotech (06/2023 – 08/2023 | Chennai, Tamil Nadu)
   • Developed a Figma component library of 20+ UI elements, reducing screen design time by 30%.
   • Designed mobile application screens applying Material Design principles and 8-point grid systems.

EDUCATION
B.Tech – Information Technology, Saveetha School of Engineering (09/2021 – 2025 · Graduated)
Chennai, Tamil Nadu | CGPA: 8.0 / 10.0
• HSC – 80% (01/2020 – 05/2021)
• SSLC – 79% (03/2018 – 05/2019)

TECHNICAL SKILLS
• Languages: Java, Python, JavaScript, SQL
• Backend: Spring Boot, Spring Data JPA, Hibernate, REST API
• UI/UX: Figma, Wireframing, Prototyping
• Frontend: HTML5, CSS3, React
• ML: Pandas, NumPy, Scikit-learn, XGBoost, SVM
• Cloud & DB: MySQL, Oracle APEX, Firebase Realtime DB
• Tools: Git, GitHub, Maven, Postman, VS Code
• Core & Agile: OOP, JDBC, Agile, Scrum

PROJECTS
1. Prediction of Perpetration Attack – Machine Learning (01/2024 – 04/2024)
   Repository: https://github.com/manojprabhu07/Research-Papers-Final-Year-Project
   • Built and evaluated 4 ML models (XGBoost, SVM, Logistic Regression, Gradient Boosting) using Python, Pandas, NumPy, and Scikit-learn, achieving 85% classification accuracy on a cybersecurity dataset.

2. UI/UX Design – Food Delivery Mobile App (Figma) (06/2023 – 08/2023)
   • Designed 15+ production-ready screens (onboarding, discovery, cart, order tracking) following Material Design guidelines, refined through 2 structured usability review cycles.

CERTIFICATIONS
• Oracle APEX Cloud Developer Professional (1Z0-771)
• Artificial Intelligence Fundamentals – IBM SkillsBuild
• Introduction to IoT – NPTEL
• Infosys Springboard – Internship 6.0 Certificate
`;

  const blob = new Blob([resume], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "S-Manoj-Prabhu-Resume.txt";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  toast.success("Résumé downloaded", {
    description: "S-Manoj-Prabhu-Resume.txt · Plain-text edition saved.",
  });
}

/* ============================================================================
   SECTION 00: SHARED MOTION PRIMITIVES & SECTION HEADING ENGINE
   - Single IntersectionObserver per GravityHeading (eliminates 25+ per-letter observers)
   - Cached character center coordinates on pointerEnter (zero getBoundingClientRect in rAF)
   ============================================================================ */

function releaseSignalButtonMagnet(button: HTMLElement | null) {
  if (!button) return;
  button.classList.remove("is-magnetized");
  button.style.removeProperty("--magnet-x");
  button.style.removeProperty("--magnet-y");
}

const Reveal = memo(function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className ? `section-reveal ${className}` : "section-reveal"}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={reduceMotion ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px 80px 0px" }}
      transition={{ duration: 0.32, delay: Math.min(delay, 0.12), ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
});

const GravityHeading = memo(function GravityHeading({
  title,
  motionPaused,
  className = "display section-heading gravity-heading",
}: {
  title: string;
  motionPaused: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const staticType = Boolean(reduceMotion || motionPaused);
  const [isTouchHeading, setIsTouchHeading] = useState(() => {
    if (typeof window === "undefined") return false;
    const hasFinePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches;
    return (!hasFinePointer && window.matchMedia("(hover: none) and (pointer: coarse)").matches) || window.innerWidth < 768;
  });
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cachedCentersRef = useRef<{ x: number; y: number }[] | null>(null);
  const cachedScrollYRef = useRef<number>(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateMode = () => {
      const hasFinePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches;
      setIsTouchHeading(
        (!hasFinePointer && window.matchMedia("(hover: none) and (pointer: coarse)").matches) ||
          window.innerWidth < 768,
      );
      cachedCentersRef.current = null;
    };
    window.addEventListener("resize", updateMode, { passive: true });
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      window.removeEventListener("resize", updateMode);
    };
  }, []);

  const cacheLetterCenters = useCallback(() => {
    if (staticType || isTouchHeading) return;
    cachedScrollYRef.current = window.scrollY || 0;
    cachedCentersRef.current = letterRefs.current.map((letter) => {
      if (!letter) return { x: -9999, y: -9999 };
      const rect = letter.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    });
  }, [isTouchHeading, staticType]);

  const resetLensing = useCallback(() => {
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    cachedCentersRef.current = null;
    letterRefs.current.forEach((letter) => {
      if (letter && letter.style.transform) {
        letter.style.transform = "";
        letter.style.textShadow = "";
        letter.style.color = "";
      }
    });
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLHeadingElement>) => {
      if (staticType || isTouchHeading || e.pointerType === "touch") return;

      if (!cachedCentersRef.current || Math.abs((window.scrollY || 0) - cachedScrollYRef.current) > 2) {
        cacheLetterCenters();
      }

      if (rafId.current) cancelAnimationFrame(rafId.current);

      const clientX = e.clientX;
      const clientY = e.clientY;

      rafId.current = requestAnimationFrame(() => {
        const pullRadius = 220;
        const centers = cachedCentersRef.current;
        if (!centers) return;

        letterRefs.current.forEach((letter, idx) => {
          if (!letter) return;
          const center = centers[idx];
          if (!center) return;
          const dx = clientX - center.x;
          const dy = clientY - center.y;
          const dist = Math.hypot(dx, dy);

          if (dist < pullRadius) {
            const norm = 1 - dist / pullRadius;
            const force = Math.pow(norm, 1.5);
            const dirX = dx / (dist || 1);
            const dirY = dy / (dist || 1);

            const tx = dirX * force * 16;
            const ty = dirY * force * 12;
            const rot = dirX * dirY * force * 18;
            const scale = 1 + force * 0.12;
            const chroma = (force * 3.6).toFixed(1);
            const glow = (force * 0.65).toFixed(2);

            letter.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
            letter.style.textShadow =
              force > 0.06
                ? `-${chroma}px 0 4px rgba(244, 184, 232, 0.8), ${chroma}px 0 4px rgba(139, 92, 246, 0.85), 0 0 16px rgba(196, 181, 253, ${glow})`
                : "";
            letter.style.color = force > 0.1 ? "#ffffff" : "";
          } else if (letter.style.transform) {
            letter.style.transform = "";
            letter.style.textShadow = "";
            letter.style.color = "";
          }
        });
      });
    },
    [cacheLetterCenters, isTouchHeading, staticType],
  );

  const words = useMemo(() => title.split(" "), [title]);

  if (isTouchHeading) {
    return (
      <motion.h2
        ref={containerRef}
        className={className}
        initial={staticType ? false : { opacity: 0, y: 12 }}
        whileInView={staticType ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some", margin: "0px 0px 48px 0px" }}
        transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
      >
        {title}
      </motion.h2>
    );
  }

  let letterCount = 0;

  return (
    <motion.h2
      ref={containerRef}
      className={className}
      aria-label={title}
      initial={staticType ? false : { opacity: 0, y: 12 }}
      whileInView={staticType ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }}
      transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
      onPointerEnter={cacheLetterCenters}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetLensing}
    >
      {words.map((word, wordIndex) => (
        <span className="gravity-word-shell" key={`${word}-${wordIndex}`}>
          <span className="gravity-word">
            {word.split("").map((character, characterIndex) => {
              const currentRefIdx = letterCount++;
              return (
                <span
                  key={`${character}-${characterIndex}`}
                  ref={(el) => {
                    letterRefs.current[currentRefIdx] = el;
                  }}
                  className="gravity-letter"
                  aria-hidden="true"
                >
                  {character}
                </span>
              );
            })}
          </span>
          {wordIndex < words.length - 1 ? <span className="gravity-space" aria-hidden="true" /> : null}
        </span>
      ))}
    </motion.h2>
  );
});

const SectionIntro = memo(function SectionIntro({
  index,
  eyebrow,
  title,
  detail,
  motionPaused = false,
}: {
  index: string;
  eyebrow: string;
  title: string;
  detail?: string;
  motionPaused?: boolean;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[9rem_1fr] md:gap-10">
      <div className="flex items-center gap-3 md:block">
        <span className="label font-mono text-[11px] text-violet-300 tracking-widest">{index}</span>
        <span className="hidden h-px flex-1 bg-white/15 md:mt-3 md:block" />
      </div>
      <div>
        <p className="label mb-3 text-violet-200/90 tracking-widest">{eyebrow}</p>
        <GravityHeading title={title} motionPaused={motionPaused} />
        {detail ? <p className="mt-5 max-w-2xl text-[0.96rem] leading-7 text-[#c2bbce] [text-wrap:balance]">{detail}</p> : null}
      </div>
    </div>
  );
});

/* ============================================================================
   SECTION 01: HERO — SMP FIELD REEL & ROLE CYCLE (#top)
   ============================================================================ */

const HeroRoleCycle = memo(function HeroRoleCycle({ paused }: { paused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const containerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || reduceMotion || !inView) return;
    const cycle = window.setInterval(() => {
      if (!document.hidden) {
        setRoleIndex((current) => (current + 1) % professionalRoles.length);
      }
    }, 3100);
    return () => window.clearInterval(cycle);
  }, [paused, reduceMotion, inView]);

  return (
    <p ref={containerRef} className="hero-role-cycle" aria-live="polite">
      <span className="hero-role-label">Now operating as</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={professionalRoles[roleIndex]}
          className="hero-role-value"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
          exit={reduceMotion ? {} : { opacity: 0, y: -7 }}
          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
        >
          {professionalRoles[roleIndex]}
        </motion.span>
      </AnimatePresence>
    </p>
  );
});

/* ============================================================================
   SECTION 03.5: PROJECT COLLECTION — PHYSICAL CARD HAND (#project-collection)
   ============================================================================ */

const collectionFanVariants: Variants = {
  hidden: (index: number) => {
    const gatheredOffsets = [
      { x: 18, y: 14, rotate: 1 },
      { x: 6, y: 10, rotate: 0.5 },
      { x: -6, y: 10, rotate: -0.5 },
      { x: -18, y: 14, rotate: -1 },
    ];
    const offset = gatheredOffsets[index] || { x: 0, y: 12, rotate: 0 };
    return {
      opacity: 0,
      x: offset.x,
      y: offset.y,
      rotate: offset.rotate,
    };
  },
  visible: (index: number) => ({
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    transition: {
      duration: 0.38,
      delay: index * 0.05,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

interface CollectionTiltCardProps {
  project: CollectionProject;
  index: number;
  isFocused: boolean;
  isOpening: boolean;
  shouldLoadImage: boolean;
  onImageLoad?: () => void;
  motionDisabled: boolean;
  cardRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  onFocusCard: () => void;
  onLeaveCard: () => void;
  onBlurCard: (event: FocusEvent<HTMLButtonElement>) => void;
}

const CollectionTiltCard = memo(function CollectionTiltCard({
  project,
  index,
  isFocused,
  isOpening,
  shouldLoadImage,
  onImageLoad,
  motionDisabled,
  cardRef,
  onSelect,
  onKeyDown,
  onFocusCard,
  onLeaveCard,
  onBlurCard,
}: CollectionTiltCardProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const glareTarget = useMotionValue(0);
  const cachedBoundsRef = useRef<DOMRect | null>(null);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.55 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);
  const glareOpacity = useSpring(glareTarget, { stiffness: 240, damping: 28 });

  // Subtle physical card-hand 3D tilt (pitch, yaw, and wrist-pivot micro-twist)
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7.5, -7.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8.5, 8.5]);
  const rotateZ = useTransform(smoothX, [-0.5, 0.5], [-1.35, 1.35]);
  const shiftX = useTransform(smoothX, [-0.5, 0.5], [-4.5, 4.5]);
  const shiftY = useTransform(smoothY, [-0.5, 0.5], [-3.5, 3.5]);

  // Specular foil sheen that follows the tilted card face without React state re-renders
  const glareX = useTransform(smoothX, [-0.5, 0.5], [12, 88]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [12, 88]);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(238, 230, 255, 0.22) 0%, rgba(167, 139, 250, 0.1) 34%, transparent 68%)`;

  useEffect(() => {
    if (motionDisabled) {
      pointerX.set(0);
      pointerY.set(0);
      glareTarget.set(0);
    }
  }, [glareTarget, motionDisabled, pointerX, pointerY]);

  const clearCardParallaxVars = (card: HTMLButtonElement) => {
    card.classList.remove("is-artwork-parallax");
    card.style.transition = "transform 0.52s cubic-bezier(0.23, 1, 0.32, 1)";
    card.style.removeProperty("--collection-art-parallax-x");
    card.style.removeProperty("--collection-art-parallax-y");
    card.style.removeProperty("--collection-art-parallax-rotate-x");
    card.style.removeProperty("--collection-art-parallax-rotate-y");
    card.style.removeProperty("--collection-art-parallax-scale");
    card.style.removeProperty("--collection-edge-refraction-x");
    card.style.removeProperty("--collection-edge-refraction-y");
  };

  const parallaxRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (parallaxRafRef.current !== null) {
        cancelAnimationFrame(parallaxRafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (motionDisabled || event.pointerType === "touch") return;
    const card = event.currentTarget;
    const rect = cachedBoundsRef.current ?? card.getBoundingClientRect();
    cachedBoundsRef.current = rect;
    if (!rect.width || !rect.height) return;

    const nx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
    pointerX.set(nx);
    pointerY.set(ny);

    if (window.innerWidth >= 1024) {
      if (parallaxRafRef.current !== null) {
        cancelAnimationFrame(parallaxRafRef.current);
      }
      parallaxRafRef.current = requestAnimationFrame(() => {
        parallaxRafRef.current = null;
        const x = nx * 2;
        const y = ny * 2;
        const depth = Math.min(1, Math.hypot(x, y) / Math.SQRT2);
        card.classList.add("is-artwork-parallax");
        card.style.transition = "transform 0.12s cubic-bezier(0.23, 1, 0.32, 1)";
        card.style.setProperty("--collection-art-parallax-x", `${(x * 6.25).toFixed(2)}px`);
        card.style.setProperty("--collection-art-parallax-y", `${(y * 4.25).toFixed(2)}px`);
        card.style.setProperty("--collection-art-parallax-rotate-x", `${(y * -1.35).toFixed(2)}deg`);
        card.style.setProperty("--collection-art-parallax-rotate-y", `${(x * 1.6).toFixed(2)}deg`);
        card.style.setProperty("--collection-art-parallax-scale", `${(1.078 + depth * 0.022).toFixed(3)}`);
        card.style.setProperty("--collection-edge-refraction-x", `${((x + 1) * 50).toFixed(1)}%`);
        card.style.setProperty("--collection-edge-refraction-y", `${((y + 1) * 50).toFixed(1)}%`);
      });
    }
  };

  const resetTilt = (card?: HTMLButtonElement) => {
    if (parallaxRafRef.current !== null) {
      cancelAnimationFrame(parallaxRafRef.current);
      parallaxRafRef.current = null;
    }
    cachedBoundsRef.current = null;
    pointerX.set(0);
    pointerY.set(0);
    glareTarget.set(0);
    if (card) clearCardParallaxVars(card);
  };

  const activeTilt = isFocused && !motionDisabled;

  return (
    <motion.div
      className="collection-tilt-plane"
      style={
        activeTilt
          ? {
              rotateX,
              rotateY,
              rotateZ,
              x: shiftX,
              y: shiftY,
              transformPerspective: 1150,
              transformStyle: "preserve-3d",
            }
          : undefined
      }
    >
      <button
        type="button"
        ref={cardRef}
        className={`collection-card collection-card-${index + 1} ${isFocused ? "is-focused is-active" : ""} ${isOpening ? "is-opening" : ""}`}
        onClick={onSelect}
        onKeyDown={onKeyDown}
        onMouseEnter={(event) => {
          cachedBoundsRef.current = event.currentTarget.getBoundingClientRect();
          if (!motionDisabled) glareTarget.set(1);
          onFocusCard();
        }}
        onMouseLeave={(event) => {
          resetTilt(event.currentTarget);
          onLeaveCard();
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={(event) => {
          resetTilt(event.currentTarget);
        }}
        onFocus={onFocusCard}
        onBlur={(event) => {
          resetTilt(event.currentTarget);
          onBlurCard(event);
        }}
        aria-label={`Open details for ${project.title}. Keyboard shortcut: Left or Right arrow to change card, Enter to view brief.`}
        aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home End Enter"
      >
        <ProgressiveImage
          src={project.image}
          placeholderSrc={project.placeholder}
          alt={project.alt}
          shouldLoad={shouldLoadImage}
          onLoad={onImageLoad}
          width={1000}
          height={1500}
          fetchPriority="low"
          motionPaused={motionDisabled}
        />
        <span className="collection-card-scrim" aria-hidden="true" />
        <motion.span
          className="collection-card-tilt-glare"
          aria-hidden="true"
          style={
            activeTilt
              ? {
                  background: glareBackground,
                  opacity: glareOpacity,
                }
              : undefined
          }
        />
        <span className="collection-card-light-sweep" aria-hidden="true" />
        <span className="collection-card-refraction" aria-hidden="true" />
        {index === 3 && <span className="smart-aroma-sensor-pulse" aria-hidden="true" />}
        <span className="collection-card-index">{String(index + 1).padStart(2, "0")} / {String(projectCollection.length).padStart(2, "0")}</span>
        <span className="collection-card-copy">
          <em>{project.label}</em>
          <b>{project.title}</b>
        </span>
        <span className="collection-card-open">
          Open <ArrowUpRight size={14} />
        </span>
      </button>
    </motion.div>
  );
});

/* ============================================================================
   SECTION 03: SELECTED WORK — CASE STUDY WALKTHROUGHS & PROOF MARKERS (#work)
   ============================================================================ */

const CaseSignalReveal = memo(function CaseSignalReveal({ id, open, onToggle, motionPaused }: { id: CaseStudyId; open: boolean; onToggle: () => void; motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const signal = caseSignals[id];
  const staticMotion = reduceMotion || motionPaused;
  return (
    <div className="case-signal-control">
      <button className={`case-signal-button ${open ? "is-open" : ""}`} type="button" onClick={onToggle} aria-expanded={open} aria-controls={`${id}-signal-detail`}>
        <span>Case signal</span><span>{open ? "Close" : "Open"} <ArrowUpRight size={13} /></span>
      </button>
      <AnimatePresence initial={false}>
        {open ? <motion.div id={`${id}-signal-detail`} className="case-signal-detail" initial={staticMotion ? false : { opacity: 0, y: 8, scale: 0.985 }} animate={staticMotion ? {} : { opacity: 1, y: 0, scale: 1 }} exit={staticMotion ? {} : { opacity: 0, y: -5, scale: 0.99 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
          <div><span>Challenge</span><p>{signal.challenge}</p></div><div><span>Approach</span><p>{signal.approach}</p></div><div><span>Outcome</span><p>{signal.outcome}</p></div>
        </motion.div> : null}
      </AnimatePresence>
    </div>
  );
});

function useWalkthroughInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "80px 0px", threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

const DeliveryWalkthrough = memo(function DeliveryWalkthrough({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticPlayback = reduceMotion || motionPaused || lowDataMode;
  return (
    <section ref={ref} className={`delivery-walkthrough ${staticPlayback ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`} aria-label="Food delivery flow walkthrough">
      <div className="delivery-walkthrough-head"><div><span className="label">Flow walkthrough</span><p>Discover → cart → live order</p></div><button type="button" className="delivery-replay" onClick={() => setRunId((current) => current + 1)} disabled={staticPlayback} aria-label={staticPlayback ? "Walkthrough motion is currently paused" : "Replay food delivery walkthrough"}><Play size={12} />Replay</button></div>
      <div key={runId} className="delivery-device" aria-hidden="true">
        <div className="delivery-screen delivery-discover"><span className="device-status">9:41</span><p>Good evening</p><b>Find your next bite</b><span className="delivery-search">Search dishes</span><div className="delivery-cuisine-row"><i /><i /><i /></div><div className="delivery-restaurant"><span /><b>Local favourites</b><em>28 min · 4.8</em></div></div>
        <div className="delivery-screen delivery-cart"><span className="device-status">9:42</span><p>Your order</p><b>Comfort bowl</b><div className="delivery-cart-line"><i /><span><strong>Spiced ramen</strong><em>Customise · 1 item</em></span><b>₹240</b></div><div className="delivery-total"><span>Total</span><b>₹269</b></div><button type="button" tabIndex={-1}>Continue to payment</button></div>
        <div className="delivery-screen delivery-track"><span className="device-status">9:48</span><p>Order #SMP-07</p><b>On the way</b><div className="delivery-map"><i /><i /><span /></div><div className="delivery-rider"><span>●</span><div><b>Rider picked up your order</b><em>Arriving in 12 minutes</em></div></div></div>
        <div className="delivery-progress" aria-hidden="true"><i /><i /><i /></div>
      </div>
      <p className="delivery-walkthrough-note">Illustrative flow study based on the project’s onboarding, discovery, cart, and order-tracking screens.</p>
    </section>
  );
});

const PolurCharmWalkthrough = memo(function PolurCharmWalkthrough({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticPlayback = reduceMotion || motionPaused || lowDataMode;
  return <section ref={ref} className={`polur-walkthrough ${staticPlayback ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`} aria-label="Polur Charm discovery walkthrough"><div className="polur-walkthrough-head"><div><span className="label">Live guide walkthrough</span><p>Discover → plan → explore</p></div><button type="button" className="polur-replay" onClick={() => setRunId((current) => current + 1)} disabled={staticPlayback} aria-label={staticPlayback ? "Walkthrough motion is currently paused" : "Replay Polur Charm walkthrough"}><Play size={12} />Replay</button></div><div key={runId} className="polur-guide-screen" aria-hidden="true"><div className="polur-guide-panel polur-guide-discover"><span className="polur-guide-time">05:15 · Local guide</span><b>Parvathamalai trail</b><p>Full moon trek alert</p><div className="polur-guide-route"><i /><span><strong>Temple base</strong><em>Trail access · open</em></span><small>42 km</small></div><div className="polur-guide-stats"><span>Bus <b>04:20</b></span><span>Weather <b>Clear</b></span></div></div><div className="polur-guide-panel polur-guide-plan"><span className="polur-guide-time">Trip planner · 01</span><b>Route ready</b><p>Transit and safety checked</p><div className="polur-plan-list"><span><i />Regional bus <b>₹72</b></span><span><i />Ghat advisory <b>Clear</b></span><span><i />Water point <b>Saved</b></span></div></div><div className="polur-guide-panel polur-guide-quest"><span className="polur-guide-time">Heritage quest · 03</span><b>Explore and collect</b><p>Parvathamalai badge unlocked</p><div className="polur-quest-badge"><i>✦</i><span><strong>120 XP</strong><em>Trail marker logged</em></span></div></div><div className="polur-guide-progress"><i /><i /><i /></div></div><p className="polur-walkthrough-note">Illustrative discovery loop based on the platform’s local guide, trip-planning, safety, and heritage-quest tools.</p></section>;
});

const DeliveryDeviceRelay = memo(function DeliveryDeviceRelay({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const staticRelay = reduceMotion || motionPaused || lowDataMode;
  const devices = [
    { name: "Phone", className: "is-phone", note: "Discovery", flow: "Mobile flow" },
    { name: "Tablet", className: "is-tablet", note: "Cart", flow: "Tablet flow" },
    { name: "Desktop", className: "is-desktop", note: "Tracking", flow: "Desktop flow" },
  ];
  return (
    <section className={`delivery-device-relay ${entered && !staticRelay ? "is-active" : ""}`} aria-label="Responsive delivery interface relay">
      <div className="delivery-device-relay-head">
        <span className="label">Responsive relay</span>
        <p>Phone → tablet → desktop</p>
      </div>
      <motion.div
        className="delivery-device-stage"
        initial={staticRelay ? false : { opacity: 0, y: 7 }}
        whileInView={staticRelay ? {} : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }}
        onViewportEnter={() => setEntered(true)}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      >
        <span className="relay-flow" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {devices.map((device, index) => (
          <div key={device.name} className="relay-column">
            <div className={`relay-frame ${device.className}`}>
              <span className="relay-device-bar" />
              <div className="relay-screen">
                <i />
                <b>{device.note}</b>
                <em>{device.flow}</em>
              </div>
            </div>
            <span className="relay-device-caption">
              {String(index + 1).padStart(2, "0")} / {device.name}
            </span>
          </div>
        ))}
      </motion.div>
      <p className="delivery-device-relay-note">
        One flow, calibrated across the screen sizes where people browse, decide, and track.
      </p>
    </section>
  );
});

const DeliveryInteractionLoop = memo(function DeliveryInteractionLoop({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticLoop = reduceMotion || motionPaused || lowDataMode;
  return <section ref={ref} className={`delivery-interaction-loop ${staticLoop ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`} aria-label="Delivery add-to-cart interaction detail"><div className="delivery-interaction-loop-head"><div><span className="label">Interaction detail</span><p>Quick add → cart confirmation</p></div><span className="delivery-loop-status">Live micro-flow</span></div><div className="delivery-interaction-stage" aria-hidden="true"><div className="delivery-loop-product"><span className="delivery-loop-art" /><div><b>Spiced ramen</b><em>Chef special · 28 min</em></div><strong>₹240</strong><button type="button">Add</button></div><span className="delivery-loop-cursor" /><span className="delivery-loop-pulse" /><div className="delivery-loop-cart"><i>01</i><span>Added to your cart</span><b>View cart</b></div></div><p className="delivery-interaction-loop-note">Illustrative interaction study: a clear action, immediate confirmation, and an unobstructed route to checkout.</p></section>;
});

const AttackModelWalkthrough = memo(function AttackModelWalkthrough({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticPlayback = reduceMotion || motionPaused || lowDataMode;
  return (
    <section ref={ref} className={`attack-walkthrough ${staticPlayback ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`} aria-label="Attack model evaluation walkthrough">
      <div className="attack-walkthrough-head"><div><span className="label">Evaluation walkthrough</span><p>Feature set → model comparison → best result</p></div><button type="button" className="attack-replay" onClick={() => setRunId((current) => current + 1)} disabled={staticPlayback} aria-label={staticPlayback ? "Walkthrough motion is currently paused" : "Replay attack model walkthrough"}><Play size={12} />Replay</button></div>
      <div key={runId} className="attack-console" aria-hidden="true">
        <div className="attack-stage attack-input"><span className="attack-terminal-label">01 / INPUT MATRIX</span><b>Cybersecurity dataset</b><div className="attack-feature-stack"><i><span />Signal patterns</i><i><span />Traffic markers</i><i><span />Event fields</i></div><p>Structured for model evaluation</p></div>
        <div className="attack-stage attack-compare"><span className="attack-terminal-label">02 / MODEL REVIEW</span><b>Four-model comparison</b><div className="attack-model-grid"><i>XGBoost</i><i>SVM</i><i>Logistic<br />Regression</i><i>Gradient<br />Boosting</i></div><p>Consistent evaluation pass</p></div>
        <div className="attack-stage attack-result"><span className="attack-terminal-label">03 / BEST RESULT</span><div className="attack-result-seal"><span>85</span><em>%</em></div><b>XGBoost selected</b><p>Best observed classification accuracy</p><i className="attack-result-line" /></div>
        <div className="attack-progress" aria-hidden="true"><i /><i /><i /></div>
      </div>
      <p className="attack-walkthrough-note">Illustrative evaluation flow based on the reported four-model comparison and final 85% classification accuracy.</p>
    </section>
  );
});

const AttackDetectionLoop = memo(function AttackDetectionLoop({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticLoop = reduceMotion || motionPaused || lowDataMode;
  const models = [
    { name: "XGBoost", score: "85%", width: "85%", best: true },
    { name: "Grad Boost", score: "81%", width: "81%", best: false },
    { name: "SVM Kernel", score: "78%", width: "78%", best: false },
    { name: "Logistic Reg", score: "74%", width: "74%", best: false },
  ];
  return (
    <section
      ref={ref}
      className={`attack-benchmark-matrix ${staticLoop ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`}
      aria-label="Supervised classifier accuracy benchmark and radar scan"
    >
      <div className="attack-benchmark-head">
        <div>
          <span className="label text-cyan-200">Model benchmark</span>
          <p>Decision boundary scan → 4-classifier accuracy race</p>
        </div>
        <span className="attack-benchmark-badge">85% Top Lock</span>
      </div>
      <div className="attack-benchmark-stage" aria-hidden="true">
        <div className="attack-radar-scope">
          <span className="attack-radar-ring is-outer" />
          <span className="attack-radar-ring is-inner" />
          <span className="attack-radar-Crosshair-h" />
          <span className="attack-radar-Crosshair-v" />
          <span className="attack-radar-sweep" />
          <i className="attack-radar-blip is-one" />
          <i className="attack-radar-blip is-two" />
          <i className="attack-radar-blip is-three" />
          <small>v14</small>
        </div>
        <div className="attack-race-bars">
          {models.map((m, idx) => (
            <div key={m.name} className={`attack-race-row ${m.best ? "is-best" : ""}`}>
              <span className="attack-race-name">{m.name}</span>
              <div className="attack-race-track">
                <i
                  className="attack-race-fill"
                  style={{ "--target-width": m.width, "--bar-index": idx } as CSSProperties}
                />
              </div>
              <strong className="attack-race-score">{m.score}</strong>
            </div>
          ))}
        </div>
      </div>
      <p className="attack-benchmark-note">
        Comparative accuracy across four supervised algorithms; XGBoost isolates perpetration patterns with 85% peak precision.
      </p>
    </section>
  );
});

const AttackClassifierRelay = memo(function AttackClassifierRelay({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticRelay = reduceMotion || motionPaused || lowDataMode;
  return (
    <section
      ref={ref}
      className={`attack-telemetry-strip ${staticRelay ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`}
      aria-label="Feature entropy waveform and classification confusion matrix"
    >
      <div className="attack-telemetry-head">
        <span className="label text-cyan-200">Signal telemetry</span>
        <p>Feature entropy wave · Confusion matrix lock</p>
      </div>
      <div className="attack-telemetry-stage" aria-hidden="true">
        <div className="attack-waveform-box">
          <div className="attack-waveform-meta">
            <span>ENTROPY STREAM</span>
            <b>14 FEATURES · LIVE</b>
          </div>
          <svg className="attack-waveform-svg" viewBox="0 0 220 56" preserveAspectRatio="none">
            <path
              className="attack-wave-baseline"
              d="M 0 38 Q 22 20, 44 36 T 88 30 T 132 38 T 176 26 T 220 34"
            />
            <path
              className="attack-wave-signal"
              d="M 0 42 L 18 40 L 32 14 L 46 46 L 64 34 L 82 10 L 96 44 L 118 28 L 136 8 L 152 45 L 174 22 L 192 12 L 206 38 L 220 30"
            />
          </svg>
          <span className="attack-wave-laser" />
          <div className="attack-waveform-Axis">
            <span>01 / INGRESS</span>
            <span>02 / KERNEL</span>
            <span>03 / ISOLATED</span>
          </div>
        </div>
        <div className="attack-matrix-grid">
          <div className="attack-matrix-cell is-primary">
            <span>TP · HIT</span>
            <b>85.4%</b>
          </div>
          <div className="attack-matrix-cell">
            <span>FP · DRIFT</span>
            <b>06.8%</b>
          </div>
          <div className="attack-matrix-cell">
            <span>FN · MISS</span>
            <b>07.8%</b>
          </div>
          <div className="attack-matrix-cell is-accent">
            <span>TN · CLEAN</span>
            <b>84.6%</b>
          </div>
        </div>
      </div>
      <p className="attack-telemetry-note">
        Continuous feature-vector harmonic analysis paired with validation matrix scoring to minimize false-positive drift.
      </p>
    </section>
  );
});

const AutomationStudioWalkthrough = memo(function AutomationStudioWalkthrough({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  return <AutomationReliabilityReel motionPaused={motionPaused} lowDataMode={lowDataMode} />;
});

const AutomationReliabilityReel = memo(function AutomationReliabilityReel({ motionPaused, lowDataMode }: { motionPaused: boolean; lowDataMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const { ref, inView } = useWalkthroughInView<HTMLElement>();
  const staticPlayback = reduceMotion || motionPaused || lowDataMode;
  return <section ref={ref} className={`studio-reliability-reel ${staticPlayback ? "is-static" : ""} ${!inView ? "is-offscreen" : ""}`} aria-label="AI Content Studio reliability walkthrough"><div className="studio-reliability-head"><div><span className="label">Reliability reel</span><p>Guard → recover → verify</p></div><button type="button" className="studio-replay" onClick={() => setRunId((current) => current + 1)} disabled={staticPlayback} aria-label={staticPlayback ? "Reliability reel motion is currently paused" : "Replay AI Content Studio reliability reel"}><Play size={12} />Replay</button></div><div key={runId} className="studio-reliability-screen" aria-hidden="true"><div className="studio-reliability-card studio-guard"><span>01 / QUOTA GUARD</span><b>API watch</b><em>Usage threshold detected</em><div className="studio-guard-meter"><i /><i /><i /><i /><i /></div></div><div className="studio-reliability-card studio-recover"><span>02 / FAILOVER PATH</span><b>Resume asset job</b><em>Fallback route engaged</em><div className="studio-recover-route"><i /><i /><i /></div></div><div className="studio-reliability-card studio-verify"><span>03 / STATE RESTORE</span><b>Cloud state verified</b><em>Credentials and queue restored</em><small><i />Recovered</small></div><span className="studio-reliability-sweep" /><span className="studio-reliability-packet"><i /></span></div><p className="studio-reliability-note">Illustrative reliability preview: quota awareness, fallback routing, and state restoration keep the automation pipeline resilient.</p></section>;
});

const ProjectProofMarker = memo(function ProjectProofMarker({ value, suffix = "", ringValue, label, detail, tone = "violet", motionPaused }: { value: string; suffix?: string; ringValue: number; label: string; detail: string; tone?: "violet" | "cyan"; motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [hasEntered, setHasEntered] = useState(false);
  const offset = 251.2 * (1 - ringValue / 100);
  const staticMarker = reduceMotion || motionPaused;
  return (
    <motion.div className={`project-proof-marker is-${tone} ${hasEntered && !staticMarker ? "is-visible" : ""}`} initial={staticMarker ? false : { opacity: 0, y: 9 }} whileInView={staticMarker ? {} : { opacity: 1, y: 0 }} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }} onViewportEnter={() => setHasEntered(true)} aria-label={`${value}${suffix} ${label}. ${detail}`}>
      <span className="proof-ring-wrap" style={{ "--proof-offset": `${offset}px` } as React.CSSProperties}><svg viewBox="0 0 96 96" aria-hidden="true"><circle className="proof-ring-track" cx="48" cy="48" r="40" /><circle className="proof-ring-progress" cx="48" cy="48" r="40" /></svg><span className="proof-value"><b>{value}</b><em>{suffix}</em></span></span>
      <span className="proof-copy"><span className="label">Outcome marker</span><b>{label}</b><em>{detail}</em></span>
    </motion.div>
  );
});

const ProjectSignalFocus = memo(function ProjectSignalFocus({ tone, motionPaused }: { tone: "violet" | "cyan"; motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const staticMotion = reduceMotion || motionPaused;
  return <motion.span className={`project-signal-focus is-${tone}`} aria-hidden="true" initial={staticMotion ? false : { opacity: 0, scaleX: 0 }} whileInView={staticMotion ? {} : { opacity: 0.78, scaleX: 1 }} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} transition={{ duration: 0.72, delay: 0.18, ease: [0.23, 1, 0.32, 1] }}><i /><i /></motion.span>;
});

const BlueprintCrosshair = memo(function BlueprintCrosshair({ motionPaused }: { motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const staticMotion = reduceMotion || motionPaused;
  return <motion.span className={`blueprint-crosshair ${entered && !staticMotion ? "is-focused" : ""}`} aria-hidden="true" initial={staticMotion ? false : { opacity: 0, scale: 0.92 }} whileInView={staticMotion ? {} : { opacity: 1, scale: 1 }} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} onViewportEnter={() => setEntered(true)} transition={{ duration: .28, delay: .22, ease: [0.23, 1, 0.32, 1] }}><i className="blueprint-crosshair-h" /><i className="blueprint-crosshair-v" /><b /><em /></motion.span>;
});

const LensAperture = memo(function LensAperture({ motionPaused }: { motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const staticMotion = reduceMotion || motionPaused;
  return <motion.span className={`ml-lens-aperture ${entered && !staticMotion ? "is-focused" : ""}`} aria-hidden="true" initial={staticMotion ? false : { opacity: 0, scale: .72 }} whileInView={staticMotion ? {} : { opacity: 1, scale: 1 }} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} onViewportEnter={() => setEntered(true)} transition={{ duration: .3, delay: .18, ease: [0.23, 1, 0.32, 1] }}><i className="lens-core" /><i className="lens-orbit one" /><i className="lens-orbit two" /><b /></motion.span>;
});

/* ============================================================================
   SECTION 04 & 05: EXPERIENCE & CREDENTIALS MARKERS (#experience, #credentials)
   ============================================================================ */

const TimelineCheckpoint = memo(function TimelineCheckpoint({ motionPaused }: { motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const staticPulse = reduceMotion || motionPaused;
  return <motion.span className={`timeline-checkpoint ${entered && !staticPulse ? "is-active" : ""}`} aria-hidden="true" initial={false} whileInView={{}} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} onViewportEnter={() => setEntered(true)} />;
});

const CredentialSignalScan = memo(function CredentialSignalScan({ motionPaused }: { motionPaused: boolean }) {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const staticMotion = reduceMotion || motionPaused;
  return <motion.span className={`credential-signal-scan ${entered && !staticMotion ? "is-active" : ""}`} aria-hidden="true" initial={staticMotion ? false : { opacity: 0 }} whileInView={staticMotion ? {} : { opacity: 1 }} viewport={{ once: true, amount: "some", margin: "0px 0px 60px 0px" }} onViewportEnter={() => setEntered(true)} transition={{ duration: .2 }}><i /><i /><i /></motion.span>;
});

export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("about");
  const [sent, setSent] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [projectPulses, setProjectPulses] = useState<InteractionPoint[]>([]);
  const [contactPulses, setContactPulses] = useState<InteractionPoint[]>([]);
  const [footerBurst, setFooterBurst] = useState(0);
  const [monogramRipple, setMonogramRipple] = useState(0);
  const [monogramProjectEcho, setMonogramProjectEcho] = useState(0);
  const [nameRipples, setNameRipples] = useState<InteractionPoint[]>([]);
  const [nameHaptic, setNameHaptic] = useState(0);
  const [introVisible, setIntroVisible] = useState(true);
  const lowDataMode = false;
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [recruiterReviewOpen, setRecruiterReviewOpen] = useState(false);
  const [recruiterReviewStep, setRecruiterReviewStep] = useState(0);
  const [activeOrbitProject, setActiveOrbitProject] = useState<OrbitProjectId>("attack-study");
  const [orbitSelectorPreview, setOrbitSelectorPreview] = useState<OrbitProjectId | null>(null);
  const [openCaseSignal, setOpenCaseSignal] = useState<CaseStudyId | null>(null);
  const [contactFocused, setContactFocused] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyEmailTimeoutRef = useRef<number | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const copyDraftTimeoutRef = useRef<number | null>(null);
  const contactFormRef = useRef<HTMLFormElement>(null);
  const [contactMessage, setContactMessage] = useState("");
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [attackStudyOpen, setAttackStudyOpen] = useState(false);
  const [deliveryStudyOpen, setDeliveryStudyOpen] = useState(false);
  const [aiContentStudioOpen, setAiContentStudioOpen] = useState(false);
  const [polurCharmOpen, setPolurCharmOpen] = useState(false);
  const [sharePreviewOpen, setSharePreviewOpen] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState<typeof certifications[number] | null>(null);
  const [activeCollectionProject, setActiveCollectionProject] = useState<CollectionProject | null>(null);
  const [collectionDialogLoading, setCollectionDialogLoading] = useState(false);
  const [collectionFocus, setCollectionFocus] = useState<number | null>(null);
  const [collectionOpeningIndex, setCollectionOpeningIndex] = useState<number | null>(null);
  const [mobileCollectionSnap, setMobileCollectionSnap] = useState(0);
  const reduceMotion = useReducedMotion();
  const [gravityProject, setGravityProject] = useState<OrbitProjectId | null>(null);
  const [isNarrowMobile, setIsNarrowMobile] = useState(false);
  const [isTouchMobile, setIsTouchMobile] = useState(false);
  const [isMidRangeDevice, setIsMidRangeDevice] = useState(false);

  const handleSkillProofClick = useCallback((targetId?: string, skillName?: string, projectName?: string) => {
    if (!targetId) return;
    scrollToSection(targetId);

    if (skillName && projectName) {
      toast.info(`Evidence: ${skillName}`, {
        description: `Jumping to ${projectName}`,
        duration: 2600,
      });
    }

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.classList.remove("proof-target-highlight");
      void targetEl.offsetWidth;
      targetEl.classList.add("proof-target-highlight");
      window.setTimeout(() => {
        targetEl.classList.remove("proof-target-highlight");
      }, 2400);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const cores = nav.hardwareConcurrency ?? 8;
    const memory = nav.deviceMemory ?? 8;
    const saveData = Boolean(nav.connection?.saveData);
    const hasFinePointerInit = window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches;
    const coarseOnlyInit = !hasFinePointerInit && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const midRange = (coarseOnlyInit && (cores <= 4 || memory <= 4)) || cores <= 2 || memory <= 2 || saveData;
    setIsMidRangeDevice(midRange);

    const updateViewport = () => {
      const width = window.innerWidth;
      const hasFinePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches;
      const coarseOnly = !hasFinePointer && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      const touchMobile = coarseOnly || width < 768;
      setIsNarrowMobile(width < 480);
      setIsTouchMobile(touchMobile);

      const root = document.documentElement;
      root.classList.toggle("is-mobile-optimized", touchMobile);
      root.classList.toggle("is-midrange-device", midRange || (touchMobile && cores <= 4));
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => {
      window.removeEventListener("resize", updateViewport);
      document.documentElement.classList.remove("is-mobile-optimized", "is-midrange-device");
    };
  }, []);

  const visibleNebulaStars = useMemo(() => {
    if (isNarrowMobile || isMidRangeDevice) return nebulaStars.slice(0, 10);
    if (isTouchMobile) return nebulaStars.slice(0, 14);
    return nebulaStars;
  }, [isMidRangeDevice, isNarrowMobile, isTouchMobile]);

  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const sealWrapRef = useRef<HTMLSpanElement>(null);
  const monogramHaloRef = useRef<HTMLSpanElement>(null);
  const navDividerRef = useRef<HTMLSpanElement>(null);
  const mobileDockRef = useRef<HTMLDivElement>(null);
  const sectionGlintRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const projectFinderRef = useRef<HTMLSpanElement>(null);
  const lastActiveSection = useRef(active);
  const magneticEnabledRef = useRef(true);
  const collectionPrefetches = useRef(new Map<string, HTMLImageElement>());
  const collectionDialogTriggerIndex = useRef<number | null>(null);
  const collectionCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const collectionOpeningTimer = useRef<number | null>(null);
  const collectionCloseTimer = useRef<number | null>(null);
  const mobileCollectionScrollLeft = useRef(0);
  const mobileCollectionTouchStart = useRef<{ x: number; y: number; time: number; index: number; triggered: boolean } | null>(null);
  const activeOrbitPreview = motionPaused || reduceMotion || lowDataMode ? null : orbitSelectorPreview;

  const year = useMemo(() => new Date().getFullYear(), []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem("smp-contrast-preset");
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    if (active === lastActiveSection.current) return;
    lastActiveSection.current = active;
    if (motionPaused || reduceMotion || lowDataMode) return;
    const glintEl = sectionGlintRef.current;
    if (!glintEl) return;
    glintEl.classList.remove("is-active");
    // Trigger CSS animation on the isolated glint node without re-rendering the entire page
    const raf = window.requestAnimationFrame(() => {
      glintEl.classList.add("is-active");
    });
    const timer = window.setTimeout(() => {
      glintEl.classList.remove("is-active");
    }, 1040);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [active, lowDataMode, motionPaused, reduceMotion]);

  useEffect(() => {
    if (!openCaseSignal || motionPaused || reduceMotion || lowDataMode) return;
    const echoId = Date.now();
    setMonogramProjectEcho(echoId);
    const timer = window.setTimeout(() => setMonogramProjectEcho((current) => current === echoId ? 0 : current), 860);
    return () => window.clearTimeout(timer);
  }, [lowDataMode, motionPaused, openCaseSignal, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || lowDataMode) {
      setIntroVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setIntroVisible(false), 860);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, lowDataMode]);

  useEffect(() => {
    if (!activeCollectionProject || reduceMotion || motionPaused) {
      setCollectionDialogLoading(false);
      return;
    }
    const timer = window.setTimeout(() => setCollectionDialogLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeCollectionProject, motionPaused, reduceMotion]);

  useEffect(() => () => {
    if (collectionOpeningTimer.current !== null) window.clearTimeout(collectionOpeningTimer.current);
    if (collectionCloseTimer.current !== null) window.clearTimeout(collectionCloseTimer.current);
  }, []);

  const openCollectionProject = (project: CollectionProject, index: number) => {
    collectionDialogTriggerIndex.current = index + 1;
    setCollectionFocus(index);
    if (collectionCloseTimer.current !== null) {
      window.clearTimeout(collectionCloseTimer.current);
      collectionCloseTimer.current = null;
    }
    if (collectionOpeningTimer.current !== null) window.clearTimeout(collectionOpeningTimer.current);
    if (reduceMotion || motionPaused || lowDataMode) {
      setCollectionOpeningIndex(null);
    } else {
      setCollectionOpeningIndex(index);
      collectionOpeningTimer.current = window.setTimeout(() => setCollectionOpeningIndex(null), 520);
    }
    setCollectionDialogLoading(!reduceMotion && !motionPaused);
    setActiveCollectionProject(project);
  };

  const recruiterCardRef = useRef<HTMLDivElement>(null);
  const recruiterReviewRef = useRef<HTMLDivElement>(null);

  useFocusTrap(recruiterCardRef, {
    isActive: recruiterOpen,
    onEscape: () => setRecruiterOpen(false),
    initialFocusSelector: ".recruiter-close",
  });

  useFocusTrap(recruiterReviewRef, {
    isActive: recruiterReviewOpen,
    onEscape: () => setRecruiterReviewOpen(false),
    initialFocusSelector: ".recruiter-close",
  });

  // Global Esc key handler ensuring any open dialog, modal, or quick-view panel closes cleanly and restores focus
  useEffect(() => {
    const handleGlobalEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeCollectionProject) {
          event.preventDefault();
          setCollectionDialogLoading(false);
          setActiveCollectionProject(null);
          const triggerIndex = collectionDialogTriggerIndex.current;
          window.setTimeout(() => {
            if (triggerIndex) {
              document.querySelector<HTMLButtonElement>(`.collection-card-${triggerIndex}`)?.focus();
            }
          }, 30);
          return;
        }
        if (attackStudyOpen) {
          event.preventDefault();
          setAttackStudyOpen(false);
          window.setTimeout(() => {
            document.getElementById("attack-study")?.focus();
          }, 30);
          return;
        }
        if (deliveryStudyOpen) {
          event.preventDefault();
          setDeliveryStudyOpen(false);
          window.setTimeout(() => {
            document.getElementById("delivery-study")?.focus();
          }, 30);
          return;
        }
        if (aiContentStudioOpen) {
          event.preventDefault();
          setAiContentStudioOpen(false);
          window.setTimeout(() => {
            document.querySelector<HTMLButtonElement>(".ai-studio-brief-action")?.focus();
          }, 30);
          return;
        }
        if (polurCharmOpen) {
          event.preventDefault();
          setPolurCharmOpen(false);
          window.setTimeout(() => {
            document.getElementById("polur-charm")?.focus();
          }, 30);
          return;
        }
        if (selectedCredential) {
          event.preventDefault();
          setSelectedCredential(null);
          return;
        }
        if (recruiterOpen) {
          event.preventDefault();
          setRecruiterOpen(false);
          return;
        }
        if (recruiterReviewOpen) {
          event.preventDefault();
          setRecruiterReviewOpen(false);
          return;
        }
      }
    };
    window.addEventListener("keydown", handleGlobalEscape);
    return () => window.removeEventListener("keydown", handleGlobalEscape);
  }, [activeCollectionProject, attackStudyOpen, deliveryStudyOpen, aiContentStudioOpen, polurCharmOpen, selectedCredential, recruiterOpen, recruiterReviewOpen]);

  // Keyboard navigation for Project Collection cards (ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Home, End)
  const handleCollectionCardKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      targetIndex = (index + 1) % projectCollection.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      targetIndex = (index - 1 + projectCollection.length) % projectCollection.length;
    } else if (event.key === "Home") {
      event.preventDefault();
      targetIndex = 0;
    } else if (event.key === "End") {
      event.preventDefault();
      targetIndex = projectCollection.length - 1;
    }

    if (targetIndex !== null) {
      const targetCard = collectionCardRefs.current[targetIndex] ?? document.querySelector<HTMLButtonElement>(`.collection-card-${targetIndex + 1}`);
      if (targetCard) {
        try {
          targetCard.focus({ preventScroll: true });
        } catch {
          targetCard.focus();
        }
        const stage = targetCard.closest<HTMLElement>(".project-collection-stage");
        if (stage && stage.scrollWidth > stage.clientWidth) {
          targetCard.scrollIntoView({
            behavior: reduceMotion || motionPaused ? "auto" : "smooth",
            block: "nearest",
            inline: "center",
          });
        }
      }
      setCollectionFocus(targetIndex);
      setMobileCollectionSnap(targetIndex);
    }
  };

  // Keyboard navigation for Selected Work case study cards
  const workProjectIds = ["attack-study", "delivery-study", "ai-content-studio", "polur-charm"] as const;

  const handleWorkProjectKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    projectId: "attack-study" | "delivery-study" | "ai-content-studio" | "polur-charm",
    index: number
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = (index + 1) % workProjectIds.length;
      const nextId = workProjectIds[nextIndex];
      const el = document.getElementById(nextId);
      el?.focus();
      el?.scrollIntoView({ behavior: reduceMotion || motionPaused ? "auto" : "smooth", block: "nearest" });
      setGravityProject(nextId);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex = (index - 1 + workProjectIds.length) % workProjectIds.length;
      const prevId = workProjectIds[prevIndex];
      const el = document.getElementById(prevId);
      el?.focus();
      el?.scrollIntoView({ behavior: reduceMotion || motionPaused ? "auto" : "smooth", block: "nearest" });
      setGravityProject(prevId);
    } else if (event.key === "Home") {
      event.preventDefault();
      const firstId = workProjectIds[0];
      const el = document.getElementById(firstId);
      el?.focus();
      el?.scrollIntoView({ behavior: reduceMotion || motionPaused ? "auto" : "smooth", block: "nearest" });
      setGravityProject(firstId);
    } else if (event.key === "End") {
      event.preventDefault();
      const lastId = workProjectIds[workProjectIds.length - 1];
      const el = document.getElementById(lastId);
      el?.focus();
      el?.scrollIntoView({ behavior: reduceMotion || motionPaused ? "auto" : "smooth", block: "nearest" });
      setGravityProject(lastId);
    } else if (event.key === "Enter" || event.key === " ") {
      if (event.target === event.currentTarget) {
        event.preventDefault();
        if (projectId === "ai-content-studio") {
          setAiContentStudioOpen(true);
        } else if (projectId === "polur-charm") {
          setPolurCharmOpen(true);
        } else if (projectId === "attack-study") {
          setAttackStudyOpen(true);
        } else if (projectId === "delivery-study") {
          setDeliveryStudyOpen(true);
        }
      }
    }
  };

  // Section-level IntersectionObserver for 03.5 / Project Collection:
  // Keeps all four high-resolution collection images in zero-network base64 placeholder mode
  // during initial page load, and triggers off-thread decoding when the section approaches view.
  // On mobile and low-end devices, cards decode sequentially one-by-one to prevent GPU texture upload spikes.
  const collectionSectionRef = useRef<HTMLElement>(null);
  const [collectionInView, setCollectionInView] = useState(false);

  useEffect(() => {
    if (collectionInView) return;
    const section = collectionSectionRef.current;
    if (!section) return;

    if (typeof IntersectionObserver === "undefined") {
      setCollectionInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCollectionInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px", threshold: 0.01 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [collectionInView]);

  useEffect(() => {
    if (!collectionInView) return;
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const activeIndex = activeCollectionProject
      ? projectCollection.findIndex((project) => project.id === activeCollectionProject.id)
      : collectionFocus;
    if (lowDataMode || activeIndex === null || activeIndex < 0) return;
    const nextIndex = activeIndex + 1;
    if (nextIndex < 0 || nextIndex >= projectCollection.length) return;
    const prefetchTimer = window.setTimeout(() => prefetchCollectionArtwork(nextIndex), 90);
    return () => window.clearTimeout(prefetchTimer);
  }, [activeCollectionProject, collectionFocus, collectionInView, lowDataMode]);

  // Offscreen asset IntersectionObserver:
  // Explicitly sets `decoding="async"` and `loading="lazy"` on all non-critical/offscreen images
  // and schedules off-thread bitmap decoding via `img.decode()` as assets approach the viewport
  // so main-thread scroll frames remain completely unblocked.
  useEffect(() => {
    if (typeof document === "undefined") return;

    const nonCriticalImages = Array.from(
      document.querySelectorAll<HTMLImageElement>('main.page-shell img:not([data-critical="true"])'),
    );

    nonCriticalImages.forEach((img) => {
      if (img.getAttribute("decoding") !== "async") {
        img.decoding = "async";
        img.setAttribute("decoding", "async");
      }
      const rect = img.getBoundingClientRect();
      const isOffscreen = rect.top > window.innerHeight || rect.bottom < 0;
      if (isOffscreen || img.dataset.offscreenAsset === "true") {
        img.loading = "lazy";
        img.setAttribute("loading", "lazy");
      }
    });

    if (typeof IntersectionObserver === "undefined") return;

    const assetObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const img = entry.target as HTMLImageElement;
          img.decoding = "async";
          if (!entry.isIntersecting) {
            if (!img.complete) {
              img.loading = "lazy";
              img.setAttribute("loading", "lazy");
            }
            continue;
          }
          // When approaching the viewport, trigger asynchronous off-thread decode if image is ready
          if (img.src && img.complete && img.naturalWidth > 0 && typeof img.decode === "function") {
            img.decode().catch(() => undefined);
          }
          assetObserver.unobserve(img);
        }
      },
      { rootMargin: "240px 0px", threshold: 0.01 },
    );

    nonCriticalImages.forEach((img) => {
      assetObserver.observe(img);
    });

    return () => {
      assetObserver.disconnect();
    };
  }, []);

  // Viewport-gated playback for Section 02 Black Hole video: plays when in viewport, pauses when scrolled offscreen
  const isVideoInViewRef = useRef(false);
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;

    const syncVideoPlayback = () => {
      if (motionPaused || reduceMotion || lowDataMode || !isVideoInViewRef.current) {
        video.pause();
      } else {
        video.play().catch(() => undefined);
      }
    };

    syncVideoPlayback();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isVideoInViewRef.current = entry.isIntersecting;
          syncVideoPlayback();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [lowDataMode, motionPaused, reduceMotion]);

  // Cached interactive element rects to avoid synchronous getBoundingClientRect() during pointermove/scroll
  const hoveredProjectRectRef = useRef<{ el: HTMLElement; rect: DOMRect } | null>(null);
  const hoveredTileRectRef = useRef<{ el: HTMLElement; rect: DOMRect } | null>(null);
  const workSectionRectRef = useRef<DOMRect | null>(null);

  // Unified Scroll & Resize Observer Controller:
  // Caches document maxScroll and Section 04 timeline geometry on ResizeObserver/resize
  // so scroll frames only read window.scrollY with zero layout thrashing.
  useEffect(() => {
    let scrollTicking = false;
    let scrollFrameId: number | null = null;
    let lastProgress = -1;
    let lastTimelineProgress = -1;
    let timelineElement: HTMLElement | null = document.querySelector<HTMLElement>("#experience .timeline-list");
    let reelElement: HTMLElement | null = document.querySelector<HTMLElement>(".reel");
    let contactElement: HTMLElement | null = document.getElementById("contact");

    const metrics = {
      maxScroll: 1,
      viewportHeight: window.innerHeight || 1,
      timelineTop: 0,
      timelineHeight: 0,
      reelBottom: 680,
      contactTop: 99999,
    };

    const measureLayoutMetrics = () => {
      const scrollY = window.scrollY || 0;
      metrics.viewportHeight = window.innerHeight || 1;
      metrics.maxScroll = Math.max(1, document.documentElement.scrollHeight - metrics.viewportHeight);
      if (!timelineElement) {
        timelineElement = document.querySelector<HTMLElement>("#experience .timeline-list");
      }
      if (timelineElement) {
        const rect = timelineElement.getBoundingClientRect();
        metrics.timelineTop = rect.top + scrollY;
        metrics.timelineHeight = rect.height;
      }
      if (!reelElement) {
        reelElement = document.querySelector<HTMLElement>(".reel");
      }
      if (reelElement) {
        const rect = reelElement.getBoundingClientRect();
        metrics.reelBottom = rect.bottom + scrollY;
      }
      if (!contactElement) {
        contactElement = document.getElementById("contact");
      }
      if (contactElement) {
        const rect = contactElement.getBoundingClientRect();
        metrics.contactTop = rect.top + scrollY;
      }
      // Invalidate pointer hover caches when layout shifts
      hoveredProjectRectRef.current = null;
      hoveredTileRectRef.current = null;
      workSectionRectRef.current = null;
    };

    let lastScrolledState = false;
    let lastDockVisibleState = false;
    let resizeDebounceTimer: number | null = null;

    const applyScrollFrame = () => {
      const scrollY = window.scrollY || 0;
      const nextScrolled = scrollY > 24;
      if (nextScrolled !== lastScrolledState) {
        lastScrolledState = nextScrolled;
        headerRef.current?.classList.toggle("is-scrolled", nextScrolled);
      }

      // Show mobile dock only after scrolling past the Hero + .reel ticker, and hide before #contact / footer
      const pastHeroAndTicker = scrollY > Math.max(380, metrics.reelBottom - metrics.viewportHeight * 0.25);
      const beforeContactZone = scrollY + metrics.viewportHeight < metrics.contactTop + 120;
      const nextDockVisible = pastHeroAndTicker && beforeContactZone;
      if (nextDockVisible !== lastDockVisibleState) {
        lastDockVisibleState = nextDockVisible;
        mobileDockRef.current?.classList.toggle("is-dock-visible", nextDockVisible);
      }

      // Invalidate pointer hover caches on scroll so next pointermove re-caches cleanly
      hoveredProjectRectRef.current = null;
      hoveredTileRectRef.current = null;
      workSectionRectRef.current = null;

      // 1. Header Monogram Seal & Divider Progress (direct leaf updates to avoid invalidating the sticky backdrop-filter header)
      const progress = metrics.maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / metrics.maxScroll) * 100)) : 0;
      if (Math.abs(progress - lastProgress) > 0.3) {
        lastProgress = progress;
        const sealOpacity = Math.max(0.74, 1 - progress * 0.0026).toFixed(3);
        const sealRot = Math.min(18, progress * 0.18).toFixed(2);
        const dividerRot = (Math.min(18, progress * 0.18) * 0.34).toFixed(2);
        if (sealWrapRef.current) {
          sealWrapRef.current.style.opacity = sealOpacity;
        }
        if (monogramHaloRef.current) {
          monogramHaloRef.current.style.transform = `rotate(${sealRot}deg) translateZ(0)`;
        }
        if (navDividerRef.current) {
          navDividerRef.current.style.opacity = sealOpacity;
          navDividerRef.current.style.transform = `rotate(${dividerRot}deg) translateZ(0)`;
        }
      }

      // 2. Section 04 Experience Timeline Reading Beam Progress
      if (timelineElement && metrics.timelineHeight > 0) {
        const readingLine = scrollY + metrics.viewportHeight * 0.44;
        const timelineProgress = Math.min(1, Math.max(0, (readingLine - metrics.timelineTop) / metrics.timelineHeight));
        if (Math.abs(timelineProgress - lastTimelineProgress) > 0.002) {
          lastTimelineProgress = timelineProgress;
          timelineElement.style.setProperty("--timeline-progress", timelineProgress.toFixed(4));
        }
      }

      scrollTicking = false;
      scrollFrameId = null;
    };

    const onScroll = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      scrollFrameId = requestAnimationFrame(applyScrollFrame);
    };

    const onResize = () => {
      measureLayoutMetrics();
      onScroll();
    };

    measureLayoutMetrics();
    applyScrollFrame();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (resizeDebounceTimer !== null) {
              window.clearTimeout(resizeDebounceTimer);
            }
            resizeDebounceTimer = window.setTimeout(() => {
              resizeDebounceTimer = null;
              measureLayoutMetrics();
              onScroll();
            }, 120);
          })
        : null;
    resizeObserver?.observe(document.documentElement);

    let cursorTargetX = -100;
    let cursorTargetY = -100;
    let cursorCurrentX = -100;
    let cursorCurrentY = -100;
    let hasCursorPosition = false;
    let cursorAnimId: number | null = null;
    let hoverTargetRafId: number | null = null;
    let pendingHoverTarget: HTMLElement | null = null;

    const updateCursor = () => {
      const cursor = cursorRef.current;
      if (cursor) {
        cursorCurrentX += (cursorTargetX - cursorCurrentX) * 0.38;
        cursorCurrentY += (cursorTargetY - cursorCurrentY) * 0.38;
        cursor.style.transform = `translate3d(${cursorCurrentX.toFixed(1)}px, ${cursorCurrentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        if (Math.hypot(cursorTargetX - cursorCurrentX, cursorTargetY - cursorCurrentY) > 0.15) {
          cursorAnimId = requestAnimationFrame(updateCursor);
          return;
        }
        cursorCurrentX = cursorTargetX;
        cursorCurrentY = cursorTargetY;
        cursor.style.transform = `translate3d(${cursorCurrentX.toFixed(1)}px, ${cursorCurrentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      cursorAnimId = null;
    };

    const scheduleCursorMove = (clientX: number, clientY: number) => {
      cursorTargetX = clientX;
      cursorTargetY = clientY;
      if (!hasCursorPosition) {
        hasCursorPosition = true;
        cursorCurrentX = clientX;
        cursorCurrentY = clientY;
        if (cursorRef.current) {
          cursorRef.current.style.opacity = "1";
          cursorRef.current.style.transform = `translate3d(${clientX.toFixed(1)}px, ${clientY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
      if (cursorAnimId === null) {
        cursorAnimId = requestAnimationFrame(updateCursor);
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        if (cursorRef.current) cursorRef.current.style.opacity = "0";
        return;
      }
      scheduleCursorMove(event.clientX, event.clientY);
    };

    const onPointerOver = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      pendingHoverTarget = event.target as HTMLElement | null;
      if (hoverTargetRafId !== null) return;
      hoverTargetRafId = requestAnimationFrame(() => {
        hoverTargetRafId = null;
        const target = pendingHoverTarget;
        if (target?.closest("a, button, input, textarea, select, [role='button'], [tabindex='0']")) {
          cursorRef.current?.classList.add("is-active");
        } else {
          cursorRef.current?.classList.remove("is-active");
        }
      });
    };

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    if (hasFinePointer) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerover", onPointerOver, { passive: true });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-38% 0px -50%", threshold: [0.05, 0.18, 0.4] },
    );
    // Observe the main navigable chapters for the active navigation signal.
    navItems.forEach(([, id]) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => {
      if (scrollFrameId !== null) cancelAnimationFrame(scrollFrameId);
      if (cursorAnimId !== null) cancelAnimationFrame(cursorAnimId);
      if (hoverTargetRafId !== null) cancelAnimationFrame(hoverTargetRafId);
      if (resizeDebounceTimer !== null) window.clearTimeout(resizeDebounceTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerover", onPointerOver);
      observer.disconnect();
    };
  }, []);

  // Keep the magnetic-pull guard in sync with the accessibility switches, and
  // release any active pull the moment motion is paused or data mode drops.
  useEffect(() => {
    const enabled = !(Boolean(reduceMotion) || motionPaused || lowDataMode);
    magneticEnabledRef.current = enabled;
    if (!enabled) {
      document.querySelectorAll<HTMLElement>(".signal-button.is-magnetized").forEach(releaseSignalButtonMagnet);
    }
  }, [reduceMotion, motionPaused, lowDataMode]);

  // Magnetic pull on signal buttons: a soft follow-light that nudges the button
  // toward the cursor while it is inside, then springs back on release.
  // Uses requestAnimationFrame coalescing so high-frequency pointer events never stutter.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let current: HTMLElement | null = null;
    let cachedButtonRect: DOMRect | null = null;
    let magnetRafId: number | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;

    const releaseCurrent = () => {
      if (magnetRafId !== null) {
        cancelAnimationFrame(magnetRafId);
        magnetRafId = null;
      }
      if (current) {
        releaseSignalButtonMagnet(current);
        current = null;
        cachedButtonRect = null;
      }
    };

    const applyMagnetFrame = () => {
      magnetRafId = null;
      if (!current || !cachedButtonRect) return;
      const rect = cachedButtonRect;
      const dx = pendingClientX - (rect.left + rect.width / 2);
      const dy = pendingClientY - (rect.top + rect.height / 2);
      const pullX = Math.sign(dx) * Math.min(Math.abs(dx) * 0.28, rect.width * 0.09 + 6);
      const pullY = Math.sign(dy) * Math.min(Math.abs(dy) * 0.28, rect.height * 0.16 + 5);
      current.classList.add("is-magnetized");
      current.style.setProperty("--magnet-x", `${pullX.toFixed(2)}px`);
      current.style.setProperty("--magnet-y", `${pullY.toFixed(2)}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !magneticEnabledRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = event.target as Element | null;
      if (!target) return;
      // Fast path: skip closest() on non-interactive layout elements while supporting nested SVG/icon children inside buttons
      const mayBeInsideButton =
        Boolean(current) ||
        target instanceof SVGElement ||
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.tagName === "SPAN" ||
        target.classList?.contains("signal-button");
      const button = mayBeInsideButton
        ? (target.closest?.<HTMLElement>(".signal-button") ?? null)
        : null;
      if (button) {
        if (current !== button || !cachedButtonRect) {
          if (current && current !== button) releaseSignalButtonMagnet(current);
          current = button;
          cachedButtonRect = button.getBoundingClientRect();
        }
        pendingClientX = event.clientX;
        pendingClientY = event.clientY;
        if (magnetRafId === null) {
          magnetRafId = requestAnimationFrame(applyMagnetFrame);
        }
      } else {
        releaseCurrent();
      }
    };
    const onPointerOut = (event: PointerEvent) => {
      if (!current) return;
      const related = event.relatedTarget as Node | null;
      if (related && current.contains(related)) return; // Still inside the button.
      releaseCurrent();
    };
    const onLeaveWindow = () => releaseCurrent();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("pointerleave", onLeaveWindow, { passive: true });
    window.addEventListener("blur", onLeaveWindow);
    window.addEventListener("pointercancel", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("pointerleave", onLeaveWindow);
      window.removeEventListener("blur", onLeaveWindow);
      window.removeEventListener("pointercancel", onLeaveWindow);
      releaseCurrent();
    };
  }, []);

  const handleCopyEmail = useCallback(async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const emailToCopy = "manojprabhu0707@gmail.com";
    let copied = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(emailToCopy);
        copied = true;
      } catch {
        // Fallback copy handled below
      }
    }
    if (!copied && typeof document !== "undefined") {
      try {
        const tempTextarea = document.createElement("textarea");
        tempTextarea.value = emailToCopy;
        tempTextarea.setAttribute("readonly", "");
        tempTextarea.style.position = "fixed";
        tempTextarea.style.opacity = "0";
        tempTextarea.style.pointerEvents = "none";
        document.body.appendChild(tempTextarea);
        tempTextarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(tempTextarea);
      } catch {
        copied = false;
      }
    }

    setCopiedEmail(true);
    if (copied) {
      toast.success("Email copied to clipboard", {
        description: `${emailToCopy} · Ready to paste.`,
        duration: 3500,
      });
    } else {
      toast.info("Direct email address", {
        description: emailToCopy,
        duration: 4000,
      });
    }

    if (copyEmailTimeoutRef.current) {
      window.clearTimeout(copyEmailTimeoutRef.current);
    }
    copyEmailTimeoutRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
    }, 2400);
  }, []);

  function downloadVCard() {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:S Manoj Prabhu",
      "N:Prabhu;S Manoj;;;",
      "TITLE:Frontend Developer & UI/UX Designer",
      "EMAIL;TYPE=INTERNET:manojprabhu0707@gmail.com",
      "TEL;TYPE=CELL:+919677518268",
      "ADR;TYPE=HOME:;;Polur;Tamil Nadu;;India",
      "URL:https://manojprabhu.dev",
      "X-SOCIALPROFILE;type=github:https://github.com/manojprabhu07",
      "X-SOCIALPROFILE;type=linkedin:https://www.linkedin.com/in/manojprabhu07",
      "NOTE:Frontend Developer | UI/UX Designer | Java & Applied ML",
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "S_Manoj_Prabhu.vcf";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success("Contact card (.vcf) saved", {
      description: "S_Manoj_Prabhu.vcf ready for your address book.",
    });
  }

  function handleContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim().slice(0, 100);
    const email = String(data.get("email") || "").trim().slice(0, 100);
    const message = (contactMessage || String(data.get("message") || "")).trim().slice(0, 2000);
    const subject = encodeURIComponent(`Portfolio enquiry from ${name || "a visitor"}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:manojprabhu0707@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
    toast.success("Correspondence prepared", {
      description: "Opening your email client with your drafted note to Manoj.",
    });
  }

  const handleCopyDraft = useCallback(async () => {
    const form = contactFormRef.current;
    const data = form ? new FormData(form) : null;
    const name = String(data?.get("name") || "").trim().slice(0, 100);
    const email = String(data?.get("email") || "").trim().slice(0, 100);
    const message = (contactMessage || String(data?.get("message") || "")).trim().slice(0, 2000);

    if (!name && !email && !message) {
      toast.info("Nothing to copy yet", {
        description: "Write a short message first, then copy the formatted draft.",
      });
      return;
    }

    const formattedDraft = [
      "To: manojprabhu0707@gmail.com",
      `Subject: Portfolio enquiry from ${name || "a visitor"}`,
      "",
      `Name: ${name || "Not provided"}`,
      `Email: ${email || "Not provided"}`,
      "",
      message,
    ].join("\n");

    let copied = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(formattedDraft);
        copied = true;
      } catch {
        // Fallback below
      }
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const tempTextarea = document.createElement("textarea");
        tempTextarea.value = formattedDraft;
        tempTextarea.setAttribute("readonly", "");
        tempTextarea.style.position = "fixed";
        tempTextarea.style.opacity = "0";
        tempTextarea.style.pointerEvents = "none";
        document.body.appendChild(tempTextarea);
        tempTextarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(tempTextarea);
      } catch {
        // Unable to copy programmatically
      }
    }

    if (copied) {
      setCopiedDraft(true);
      toast.success("Message draft copied", {
        description: "Paste directly into Gmail, Outlook, or any webmail app.",
        duration: 3500,
      });
      if (copyDraftTimeoutRef.current) {
        window.clearTimeout(copyDraftTimeoutRef.current);
      }
      copyDraftTimeoutRef.current = window.setTimeout(() => {
        setCopiedDraft(false);
      }, 2400);
    } else {
      toast.info("Copy manually", {
        description: "Select your message and send it to manojprabhu0707@gmail.com.",
      });
    }
  }, [contactMessage]);

  const tiltRafRef = useRef<number | null>(null);
  const glowRafRef = useRef<number | null>(null);
  const finderRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current);
      if (glowRafRef.current !== null) cancelAnimationFrame(glowRafRef.current);
      if (finderRafRef.current !== null) cancelAnimationFrame(finderRafRef.current);
      if (copyEmailTimeoutRef.current !== null) window.clearTimeout(copyEmailTimeoutRef.current);
      if (copyDraftTimeoutRef.current !== null) window.clearTimeout(copyDraftTimeoutRef.current);
    };
  }, []);

  function handleProjectTilt(event: MouseEvent<HTMLElement>) {
    if (reduceMotion || motionPaused || lowDataMode) return;
    const card = event.currentTarget;
    if (!hoveredProjectRectRef.current || hoveredProjectRectRef.current.el !== card) {
      hoveredProjectRectRef.current = { el: card, rect: card.getBoundingClientRect() };
    }
    const rect = hoveredProjectRectRef.current.rect;
    if (!rect.width || !rect.height) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (tiltRafRef.current !== null) {
      cancelAnimationFrame(tiltRafRef.current);
    }
    tiltRafRef.current = requestAnimationFrame(() => {
      tiltRafRef.current = null;
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      card.style.transition = "transform 0.12s cubic-bezier(0.23, 1, 0.32, 1)";
      card.style.transform = `perspective(900px) rotateX(${(y * -3.5).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-5px)`;
      card.style.setProperty("--card-light-x", `${((x + 0.5) * 100).toFixed(2)}%`);
      card.style.setProperty("--card-light-y", `${((y + 0.5) * 100).toFixed(2)}%`);
    });
  }

  function resetProjectTilt(event: MouseEvent<HTMLElement>) {
    if (tiltRafRef.current !== null) {
      cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
    const card = event.currentTarget;
    if (hoveredProjectRectRef.current?.el === card) {
      hoveredProjectRectRef.current = null;
    }
    card.style.transition = "transform 0.52s cubic-bezier(0.23, 1, 0.32, 1)";
    card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
    card.style.removeProperty("--card-light-x");
    card.style.removeProperty("--card-light-y");
  }

  // Capability tile glow: a soft ultraviolet follow-light beneath the tile content (coalesced with rAF).
  function handleCapabilityGlow(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || motionPaused || lowDataMode || event.pointerType === "touch") return;
    const tile = event.currentTarget;
    if (!hoveredTileRectRef.current || hoveredTileRectRef.current.el !== tile) {
      hoveredTileRectRef.current = { el: tile, rect: tile.getBoundingClientRect() };
    }
    const rect = hoveredTileRectRef.current.rect;
    if (!rect.width || !rect.height) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (glowRafRef.current !== null) {
      cancelAnimationFrame(glowRafRef.current);
    }
    glowRafRef.current = requestAnimationFrame(() => {
      glowRafRef.current = null;
      tile.style.setProperty("--cell-glow-x", `${(((clientX - rect.left) / rect.width) * 100).toFixed(2)}%`);
      tile.style.setProperty("--cell-glow-y", `${(((clientY - rect.top) / rect.height) * 100).toFixed(2)}%`);
    });
  }

  function clearCapabilityGlow(event: ReactPointerEvent<HTMLElement>) {
    if (glowRafRef.current !== null) {
      cancelAnimationFrame(glowRafRef.current);
      glowRafRef.current = null;
    }
    const tile = event.currentTarget;
    if (hoveredTileRectRef.current?.el === tile) {
      hoveredTileRectRef.current = null;
    }
    tile.style.removeProperty("--cell-glow-x");
    tile.style.removeProperty("--cell-glow-y");
  }

  function prefetchCollectionArtwork(index: number) {
    if (lowDataMode || !getConnectionPrefetchProfile().enabled || index < 0 || index >= projectCollection.length) return;
    const project = projectCollection[index];
    if (collectionPrefetches.current.has(project.image)) return;
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.src = project.image;
    collectionPrefetches.current.set(project.image, image);
    image.decode?.().then(() => markImagePredecoded(project.image)).catch(() => undefined);
  }

  function handleMobileCollectionTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (window.innerWidth >= 768) return;
    const touch = event.touches[0];
    if (!touch) return;
    mobileCollectionScrollLeft.current = event.currentTarget.scrollLeft;
    mobileCollectionTouchStart.current = { x: touch.clientX, y: touch.clientY, time: event.timeStamp, index: mobileCollectionSnap, triggered: false };
  }

  function handleMobileCollectionTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    if (window.innerWidth >= 768) return;
    const touchStart = mobileCollectionTouchStart.current;
    const touch = event.touches[0];
    if (!touchStart || !touch || touchStart.triggered) return;
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const elapsed = Math.max(event.timeStamp - touchStart.time, 1);
    const velocity = Math.abs(deltaX) / elapsed;
    const profile = getConnectionPrefetchProfile();
    if (!profile.enabled || Math.abs(deltaX) < profile.intentDistance || Math.abs(deltaX) < Math.abs(deltaY) * 1.25 || velocity < profile.velocityThreshold) return;
    const direction: 1 | -1 = deltaX < 0 ? 1 : -1;
    const nextIndex = touchStart.index + direction;
    touchStart.triggered = true;
    prefetchCollectionArtwork(nextIndex);
  }

  function clearMobileCollectionTouchIntent() {
    mobileCollectionTouchStart.current = null;
  }

  const mobileCollectionScrollRafRef = useRef<number | null>(null);

  function handleMobileCollectionScroll(event: React.UIEvent<HTMLDivElement>) {
    if (window.innerWidth >= 768) return;
    const stage = event.currentTarget;
    mobileCollectionScrollLeft.current = stage.scrollLeft;
    if (mobileCollectionScrollRafRef.current !== null) return;
    mobileCollectionScrollRafRef.current = window.requestAnimationFrame(() => {
      mobileCollectionScrollRafRef.current = null;
      const maxScrollLeft = Math.max(1, stage.scrollWidth - stage.clientWidth);
      const ratio = Math.min(1, Math.max(0, stage.scrollLeft / maxScrollLeft));
      const nextSnap = Math.min(
        projectCollection.length - 1,
        Math.max(0, Math.round(ratio * (projectCollection.length - 1))),
      );
      setMobileCollectionSnap((current) => (current === nextSnap ? current : nextSnap));
    });
  }

  function selectOrbitProject(id: OrbitProjectId) {
    setActiveOrbitProject(id);
  }

  function startRecruiterReview() {
    setRecruiterOpen(false);
    setMobileOpen(false);
    setRecruiterReviewStep(0);
    setRecruiterReviewOpen(true);
    scrollToSection(recruiterReviewSteps[0].id);
    toast.info("Recruiter review path active", {
      description: "4 guided checkpoints · Press Esc anytime to exit.",
      duration: 3000,
    });
  }

  function goToRecruiterReviewStep(nextStep: number) {
    const boundedStep = Math.min(Math.max(nextStep, 0), recruiterReviewSteps.length - 1);
    setRecruiterReviewStep(boundedStep);
    scrollToSection(recruiterReviewSteps[boundedStep].id);
  }

  function handleContactBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setContactFocused(false);
  }

  function createProjectPulse(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || motionPaused) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    workSectionRectRef.current = bounds;
    const pulse = { id: Date.now(), x: ((event.clientX - bounds.left) / bounds.width) * 100, y: ((event.clientY - bounds.top) / bounds.height) * 100 };
    setProjectPulses((current) => [...current.slice(-2), pulse]);
    window.setTimeout(() => setProjectPulses((current) => current.filter((item) => item.id !== pulse.id)), 920);
  }

  function followProjectFinder(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || motionPaused || lowDataMode || event.pointerType === "touch" || window.innerWidth < 768) return;
    const finder = projectFinderRef.current;
    if (!finder) return;
    if (!workSectionRectRef.current) {
      workSectionRectRef.current = event.currentTarget.getBoundingClientRect();
    }
    const bounds = workSectionRectRef.current;
    if (!bounds.width || !bounds.height) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (finderRafRef.current !== null) {
      cancelAnimationFrame(finderRafRef.current);
    }
    finderRafRef.current = requestAnimationFrame(() => {
      finderRafRef.current = null;
      finder.style.left = `${(((clientX - bounds.left) / bounds.width) * 100).toFixed(2)}%`;
      finder.style.top = `${(((clientY - bounds.top) / bounds.height) * 100).toFixed(2)}%`;
      finder.classList.add("is-active");
    });
  }

  function resetProjectFinder() {
    if (finderRafRef.current !== null) {
      cancelAnimationFrame(finderRafRef.current);
      finderRafRef.current = null;
    }
    workSectionRectRef.current = null;
    projectFinderRef.current?.classList.remove("is-active");
  }

  function createContactPulse(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || motionPaused) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pulse = { id: Date.now(), x: ((event.clientX - bounds.left) / bounds.width) * 100, y: ((event.clientY - bounds.top) / bounds.height) * 100 };
    setContactPulses((current) => [...current.slice(-2), pulse]);
    window.setTimeout(() => setContactPulses((current) => current.filter((item) => item.id !== pulse.id)), 920);
  }

  function triggerFooterBurst() {
    if (reduceMotion || motionPaused) return;
    const burstId = Date.now();
    setFooterBurst(burstId);
    window.setTimeout(() => setFooterBurst((current) => current === burstId ? 0 : current), 780);
  }

  function triggerMonogramRipple() {
    if (reduceMotion || motionPaused || lowDataMode) return;
    const rippleId = Date.now();
    setMonogramRipple(rippleId);
    window.setTimeout(() => setMonogramRipple((current) => current === rippleId ? 0 : current), 760);
  }

  function createNameRipple(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || motionPaused) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const interactionId = Date.now();
    const ripple = { id: interactionId, x: ((event.clientX - bounds.left) / bounds.width) * 100, y: ((event.clientY - bounds.top) / bounds.height) * 100 };
    setNameRipples((current) => [...current.slice(-1), ripple]);
    setNameHaptic(interactionId);
    window.setTimeout(() => setNameRipples((current) => current.filter((item) => item.id !== ripple.id)), 900);
    window.setTimeout(() => setNameHaptic((current) => current === interactionId ? 0 : current), 300);
  }

  return (
    <main className={`page-shell ${motionPaused ? "motion-paused" : ""} ${lowDataMode ? "low-data" : ""} ${recruiterReviewOpen ? "recruiter-review-active" : ""}`}>
      {/* ========================================================================
          SECTION 00: NAVIGATION SHELL, MONOGRAM SEAL & RECRUITER DRAWERS
          ======================================================================== */}
      <AnimatePresence>{introVisible && !reduceMotion && !lowDataMode ? <motion.div className="entry-loader" role="status" aria-label="Loading S Manoj Prabhu portfolio" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}><div className="entry-loader-content"><span className="entry-loader-seal"><img src="/images/smp-mj-monogram-clear-j_24fbf37a.png" alt="" decoding="async" data-critical="true" /></span><span className="entry-loader-signal" /><span className="label text-violet-100">SMP / initializing field reel</span></div></motion.div> : null}</AnimatePresence>
      {!reduceMotion && <div ref={cursorRef} className="cursor" aria-hidden="true" />}
      <AmbientBackground motionPaused={motionPaused} reduceMotion={Boolean(reduceMotion)} lowDataMode={lowDataMode} />
      <div className="grain" aria-hidden="true" />
      <header ref={headerRef} className="nav-shell">
        <div className="container flex h-[5rem] items-center justify-between">
          <div className="flex items-center gap-5">
            <button type="button" className="monogram-trigger flex items-center gap-3 text-left" onClick={() => { triggerMonogramRipple(); scrollToSection("top"); }} aria-label="Go to the top and reveal the MJ monogram" aria-describedby="mj-brand-tooltip">
              <span ref={sealWrapRef} className={`seal-wrap ${monogramRipple ? "is-rippling" : ""}`}><span ref={monogramHaloRef} className="monogram-halo" aria-hidden="true"><i className="monogram-halo-sweep" /><i ref={sectionGlintRef} className="monogram-section-glint" /><i key={`project-echo-${monogramProjectEcho || "idle"}`} className={`monogram-project-echo ${monogramProjectEcho ? `is-active ${openCaseSignal === "attack-study" || openCaseSignal === "polur-charm" ? "is-cyan" : "is-violet"}` : ""}`} /><span className={`monogram-selector-preview ${activeOrbitPreview ? `is-active ${activeOrbitPreview === "attack-study" || activeOrbitPreview === "polur-charm" ? "is-cyan" : "is-violet"}` : ""}`}><i className="monogram-selector-preview-cyan" /><i className="monogram-selector-preview-violet" /></span><b className="monogram-orbit-spark" /></span><span className="monogram-click-ripple" aria-hidden="true" /><img src="/images/smp-mj-monogram-clear-j_24fbf37a.png" alt="MJ monogram" decoding="async" data-critical="true" /></span>
              <span className="display text-[0.88rem] font-semibold tracking-[-0.04em] text-white">S MANOJ<br />PRABHU</span>
              <span id="mj-brand-tooltip" className="monogram-brand-tooltip" role="tooltip">MJ / Event horizon</span>
            </button>
            <span ref={navDividerRef} className="monogram-nav-divider hidden lg:block" aria-hidden="true" />
          </div>
          <MagneticNav
            items={navItems}
            activeId={active}
            onSelect={scrollToSection}
            motionPaused={motionPaused}
          />
          <div className="hidden items-center gap-2 md:flex">
            <button className="recruiter-trigger" type="button" onClick={startRecruiterReview}>Recruiter path</button>
            <a href="mailto:manojprabhu0707@gmail.com" className="signal-button min-h-0 px-4 py-2.5">Open correspondence <ArrowUpRight size={14} /></a>
          </div>
          <button
            id="mobile-nav-trigger"
            type="button"
            className="icon-button lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Slide-out Mobile Navigation Drawer */}
      {mobileOpen ? (
        <Suspense fallback={null}>
          <MobileNavDrawer
            isOpen={mobileOpen}
            onClose={() => setMobileOpen(false)}
            navItems={navItems}
            activeSection={active}
            onSelectSection={scrollToSection}
            onOpenRecruiterReview={startRecruiterReview}
            onDownloadResume={downloadResume}
            onOpenSharePreview={() => setSharePreviewOpen(true)}
            motionPaused={motionPaused}
          />
        </Suspense>
      ) : null}

      {/* ========================================================================
          SECTION 01: HERO — 01 / SMP FIELD REEL (#top)
          ======================================================================== */}
      <section id="top" className="hero container w-full max-w-full overflow-x-clip">
        <div className="grid w-full max-w-full items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-12">
          <div className="relative z-10 pt-4 lg:pt-0 max-w-full">
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }} className="mb-7 flex flex-wrap items-center gap-3">
              <span className="signal-dot motion-safe:animate-pulse" />
              <span className="label text-[#d3c5ff]">Available for considered digital work</span>
            </motion.div>
            <motion.p initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08, ease: [0.23, 1, 0.32, 1] }} className="label mb-5">01 / SMP field reel</motion.p>
            <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 38 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} transition={{ duration: 0.78, delay: 0.14, ease: [0.23, 1, 0.32, 1] }} className={`hero-name ${nameHaptic ? "is-haptic" : ""} display w-full max-w-full break-words text-[clamp(2.4rem,9.5vw,7.6rem)] font-semibold leading-[0.85] text-white`} tabIndex={0} aria-label="S Manoj Prabhu. Click or press Enter to release a signal ripple." onPointerDown={createNameRipple} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); const bounds = event.currentTarget.getBoundingClientRect(); createNameRipple({ ...event, clientX: bounds.left + bounds.width / 2, clientY: bounds.top + bounds.height / 2 } as unknown as ReactPointerEvent<HTMLElement>); } }}>
              <span className="name-line name-manoj" data-text="S MANOJ">S MANOJ</span><span className="name-line name-prabhu" data-text="PRABHU">PRABHU</span><span className="name-ripple-field" aria-hidden="true">{nameRipples.map((ripple) => <i key={ripple.id} className="name-ripple" style={{ left: `${ripple.x}%`, top: `${ripple.y}%` }} />)}</span><span className="name-spark-field" aria-hidden="true">{HERO_NAME_SPARKS.map((spark, index) => <i key={index} className="name-spark" style={{ "--spark-left": spark.left, "--spark-top": spark.top, "--spark-dx": spark.dx, "--spark-dy": spark.dy, "--spark-tilt": spark.tilt, "--spark-delay": spark.delay } as React.CSSProperties} />)}</span>
            </motion.h1>
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} transition={{ duration: 0.64, delay: 0.28, ease: [0.23, 1, 0.32, 1] }} className="mt-8 max-w-lg">
              <HeroRoleCycle paused={motionPaused || Boolean(reduceMotion) || lowDataMode} />
              <p className="mt-4 max-w-md text-[0.93rem] leading-7 text-[#aca6ba]">Crafting intuitive interfaces and full-stack experiences — from Figma to production code.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" className="signal-button primary" onClick={() => scrollToSection("work")}>Open selected work <ArrowDownRight size={16} /></button>
                <button type="button" className="signal-button" onClick={downloadResume}>Retrieve résumé <Download size={15} /></button>
              </div>
              <div className="hero-contact-cluster mt-9 flex flex-wrap gap-2.5">
                <a className="icon-button hero-contact-link" href="mailto:manojprabhu0707@gmail.com" aria-label="Email Manoj" data-tooltip="Email Manoj"><Mail size={17} /></a>
                <a className="icon-button hero-contact-link" href="tel:+919677518268" aria-label="Call Manoj" data-tooltip="Call Manoj"><Phone size={17} /></a>
                <a className="icon-button hero-contact-link" href="https://github.com/manojprabhu07" target="_blank" rel="noopener noreferrer" aria-label="Visit GitHub" data-tooltip="GitHub"><Github size={17} /></a>
                <a className="icon-button hero-contact-link" href="https://www.linkedin.com/in/manojprabhu07" target="_blank" rel="noopener noreferrer" aria-label="Visit LinkedIn" data-tooltip="LinkedIn"><Linkedin size={17} /></a>
              </div>
              <button className="recruiter-hero-trigger hero-recruiter-signal" type="button" onClick={() => setRecruiterOpen(true)}>Recruiter quick-view <ArrowUpRight size={14} /></button>
            </motion.div>
          </div>
          <motion.div initial={reduceMotion ? false : { opacity: 0, scale: 0.96, x: 24 }} animate={reduceMotion ? {} : { opacity: 1, scale: 1, x: 0 }} transition={{ duration: 0.95, delay: 0.18, ease: [0.23, 1, 0.32, 1] }} className="hero-visual relative">

            {/* Responsive Nebula Starfield (16 stars under 480px, 34 stars on desktop/tablet) */}
            <div className="nebula-starfield" aria-hidden="true">
              {visibleNebulaStars.map((star) => (
                <span
                  key={star.id}
                  className={`nebula-star ${star.tone}`}
                  style={{
                    left: `${star.left}%`,
                    top: `${star.top}%`,
                    "--star-size": `${star.size}px`,
                    "--star-opacity": star.opacity,
                    "--star-speed": `${star.speed}s`,
                    "--star-delay": `${star.delay}s`,
                  } as React.CSSProperties}
                />
              ))}
            </div>

            <CursorPortrait paused={motionPaused || Boolean(reduceMotion)} lowData={lowDataMode} />
          </motion.div>
        </div>
      </section>

      <div className="reel" aria-label="Selected capabilities">
        <div className="reel-track">
          {[...reelItems, ...reelItems, ...reelItems].map((item, index) => <div className="reel-item" key={`${item}-${index}`}><span className="signal-dot scale-[0.62]" />{item}</div>)}
        </div>
      </div>

      <AnimatePresence>{recruiterOpen ? <motion.aside ref={recruiterCardRef} className="recruiter-brief-card" role="dialog" aria-modal="true" aria-label="Recruiter quick-view" data-lenis-prevent initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}><div className="recruiter-brief-head"><div><p className="label">Recruiter quick-view</p><p className="mt-1 text-sm font-semibold text-white">S Manoj Prabhu</p></div><div className="flex items-center gap-2"><span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40"><kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd></span><button className="recruiter-close" type="button" onClick={() => setRecruiterOpen(false)} aria-label="Close recruiter quick-view (Esc)"><X size={17} /></button></div></div><div className="recruiter-availability"><span className="signal-dot" /><span>Open to internships and collaborative product work</span></div><div className="recruiter-detail-grid"><div><p className="label">Based in</p><p>Polur, Tamil Nadu</p></div><div><p className="label">Core stack</p><p>React · Figma · Java</p></div><div><p className="label">Proof</p><p>85% ML accuracy</p></div><div><p className="label">Contact</p><p>Reply within 1–2 days</p></div></div><div className="recruiter-brief-actions"><button className="signal-button primary" type="button" onClick={downloadResume}>Get résumé <Download size={14} /></button><a className="signal-button" href="mailto:manojprabhu0707@gmail.com">Email Manoj <Mail size={14} /></a></div></motion.aside> : null}</AnimatePresence>

      <AnimatePresence>{recruiterReviewOpen ? <motion.aside ref={recruiterReviewRef} className="recruiter-review-panel" role="region" aria-label="Recruiter review path" data-lenis-prevent initial={reduceMotion ? false : { opacity: 0, y: 16, scale: .98 }} animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? {} : { opacity: 0, y: 12, scale: .98 }} transition={{ duration: .24, ease: [0.23, 1, 0.32, 1] }}><div className="recruiter-review-head"><div><p className="label">Recruiter review path</p><p>Four signals. One concise review.</p></div><div className="flex items-center gap-2"><span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-white/40"><kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white/60">Esc</kbd></span><button type="button" className="recruiter-close" onClick={() => setRecruiterReviewOpen(false)} aria-label="Close recruiter review path (Esc)"><X size={17} /></button></div></div><div className="recruiter-review-progress" aria-label={`Checkpoint ${recruiterReviewStep + 1} of ${recruiterReviewSteps.length}`}>{recruiterReviewSteps.map((step, index) => <button key={step.id} type="button" className={index === recruiterReviewStep ? "is-active" : index < recruiterReviewStep ? "is-complete" : ""} onClick={() => goToRecruiterReviewStep(index)} aria-current={index === recruiterReviewStep ? "step" : undefined}><span>{step.index}</span><em>{step.label}</em></button>)}</div><div className="recruiter-review-copy" aria-live="polite"><span className="label">{recruiterReviewSteps[recruiterReviewStep].index} / {recruiterReviewSteps[recruiterReviewStep].label}</span><p>{recruiterReviewSteps[recruiterReviewStep].note}</p></div><div className="recruiter-review-actions"><button type="button" onClick={() => goToRecruiterReviewStep(recruiterReviewStep - 1)} disabled={recruiterReviewStep === 0}>Previous</button><button type="button" className="signal-button primary" onClick={() => { if (recruiterReviewStep === recruiterReviewSteps.length - 1) { setRecruiterReviewOpen(false); toast.success("Recruiter review complete", { description: "All 4 portfolio signals reviewed." }); } else { goToRecruiterReviewStep(recruiterReviewStep + 1); } }}>{recruiterReviewStep === recruiterReviewSteps.length - 1 ? "Complete review" : "Next signal"} <ArrowDownRight size={14} /></button></div></motion.aside> : null}</AnimatePresence>

      {/* ========================================================================
          SECTION 02: ABOUT & CAPABILITIES — 02 / SKILLS MADE VISIBLE (#about)
          ======================================================================== */}
      <section id="about" className="editorial-band container w-full max-w-full overflow-x-clip py-28 md:py-40">
        {/* Obsidian Studio About visual: seamless right-side black-hole singularity with soft edge feathering and orbital telemetry */}
        <div className="about-blackhole-video" aria-hidden="true">
          <video
            ref={heroVideoRef}
            className="about-blackhole-video-media"
            loop
            muted
            playsInline
            preload={lowDataMode ? "none" : "metadata"}
            poster="/images/smp-hero-orbit_86f3fd46.jpg"
          >
            <source src="/videos/smp-anime-black-hole_fe55ef2a.mp4" type="video/mp4" />
          </video>
        </div>
        <Reveal>
          <SectionIntro index="02" eyebrow="Working at the intersection" title="Skills made visible." detail="A frontend developer and UI/UX designer with experience in Java, Spring Boot, and applied machine learning." motionPaused={motionPaused} />
        </Reveal>

        {/* 6-Card Skills Bento Grid with crisp architectural edge framing */}
        <Reveal delay={0.08} className="mt-12 md:mt-16 relative w-full max-w-full">
          <div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-[radial-gradient(ellipse_75%_55%_at_50%_45%,rgba(139,92,246,0.14),rgba(88,28,135,0.05)_55%,transparent_75%)] blur-2xl" aria-hidden="true" />
          <div className="capability-grid-frame relative mx-auto w-full max-w-5xl">
            {/* Precision architectural corner brackets */}
            <span className="capability-corner is-tl" aria-hidden="true" />
            <span className="capability-corner is-tr" aria-hidden="true" />
            <span className="capability-corner is-bl" aria-hidden="true" />
            <span className="capability-corner is-br" aria-hidden="true" />
            {/* Luminous top-edge specular horizon line */}
            <span className="capability-edge-horizon" aria-hidden="true" />

            <div className="capability-grid relative w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-xl sm:rounded-2xl border border-violet-200/[0.16] bg-violet-200/[0.12] shadow-[0_28px_80px_-12px_rgba(0,0,0,0.78),0_0_48px_-12px_rgba(124,58,237,0.18),inset_0_1px_0_rgba(255,255,255,0.14)]">
              {skills.map((skill, cardIndex) => {
                const categoryVisuals = {
                  "01": { Icon: Code2, color: "text-cyan-300", border: "border-cyan-400/35", bg: "bg-cyan-500/10", glow: "group-hover:border-cyan-300/60 group-hover:bg-cyan-500/20 group-hover:shadow-[0_0_16px_rgba(6,182,212,0.4)]", edgeAccent: "from-cyan-400/40 via-violet-400/25 to-transparent" },
                  "02": { Icon: Layout, color: "text-cyan-300", border: "border-cyan-400/35", bg: "bg-cyan-500/10", glow: "group-hover:border-cyan-300/60 group-hover:bg-cyan-500/20 group-hover:shadow-[0_0_16px_rgba(6,182,212,0.4)]", edgeAccent: "from-cyan-400/40 via-violet-400/25 to-transparent" },
                  "03": { Icon: Palette, color: "text-fuchsia-300", border: "border-fuchsia-400/35", bg: "bg-fuchsia-500/10", glow: "group-hover:border-fuchsia-300/60 group-hover:bg-fuchsia-500/20 group-hover:shadow-[0_0_16px_rgba(217,70,239,0.4)]", edgeAccent: "from-fuchsia-400/45 via-violet-400/25 to-transparent" },
                  "04": { Icon: Server, color: "text-indigo-300", border: "border-indigo-400/35", bg: "bg-indigo-500/10", glow: "group-hover:border-indigo-300/60 group-hover:bg-indigo-500/20 group-hover:shadow-[0_0_16px_rgba(99,102,241,0.4)]", edgeAccent: "from-indigo-400/40 via-violet-400/25 to-transparent" },
                  "05": { Icon: Cloud, color: "text-cyan-300", border: "border-cyan-400/35", bg: "bg-cyan-500/10", glow: "group-hover:border-cyan-300/60 group-hover:bg-cyan-500/20 group-hover:shadow-[0_0_16px_rgba(6,182,212,0.4)]", edgeAccent: "from-cyan-400/40 via-violet-400/25 to-transparent" },
                  "06": { Icon: Cpu, color: "text-amber-300", border: "border-amber-400/35", bg: "bg-amber-500/10", glow: "group-hover:border-amber-300/60 group-hover:bg-amber-500/20 group-hover:shadow-[0_0_16px_rgba(245,158,11,0.4)]", edgeAccent: "from-amber-400/40 via-violet-400/25 to-transparent" },
                }[skill.code] ?? { Icon: Layers3, color: "text-violet-300", border: "border-violet-400/30", bg: "bg-violet-500/10", glow: "group-hover:border-violet-300/60 group-hover:bg-violet-500/20 group-hover:shadow-[0_0_16px_rgba(139,92,246,0.4)]", edgeAccent: "from-violet-400/40 via-violet-400/20 to-transparent" };
                const { Icon, color, border, bg, glow, edgeAccent } = categoryVisuals;

                return (
                  <div
                    key={skill.code}
                    className={`capability-cell group relative flex flex-col p-5 sm:p-6 transition-all duration-300 ${
                      cardIndex === 0 ? "first:rounded-t-xl sm:first:rounded-tl-2xl sm:first:rounded-tr-none" : ""
                    } ${
                      cardIndex === 1 ? "sm:rounded-tr-2xl lg:rounded-none" : ""
                    } ${
                      cardIndex === 2 ? "lg:rounded-tr-2xl" : ""
                    } ${
                      cardIndex === 3 ? "lg:rounded-bl-2xl" : ""
                    } ${
                      cardIndex === 4 ? "sm:rounded-bl-2xl lg:rounded-none" : ""
                    } ${
                      cardIndex === 5 ? "last:rounded-b-xl sm:last:rounded-br-2xl sm:last:rounded-bl-none" : ""
                    }`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse" && !reduceMotion && !motionPaused && !lowDataMode) {
                        hoveredTileRectRef.current = { el: event.currentTarget, rect: event.currentTarget.getBoundingClientRect() };
                      }
                    }}
                    onPointerMove={handleCapabilityGlow}
                    onPointerLeave={clearCapabilityGlow}
                  >
                    {/* Top-edge precision accent line on hover */}
                    <span
                      className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] bg-gradient-to-r ${edgeAccent} opacity-55 transition-opacity duration-300 group-hover:opacity-100`}
                      aria-hidden="true"
                    />

                    {/* Subtle follow glow layer behind content with lower z-index */}
                    <div
                      className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background: "radial-gradient(14rem circle at var(--cell-glow-x, 50%) var(--cell-glow-y, 50%), rgba(192, 132, 252, 0.14), rgba(126, 34, 206, 0.04) 50%, transparent 70%)",
                      }}
                      aria-hidden="true"
                    />

                    <div className="capability-cell-content relative z-10 flex flex-col h-full w-full pointer-events-auto">
                      {/* Top Row: Brighter card number & Icon */}
                      <div className="relative z-20 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-white/95 tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                            {skill.code}
                          </span>
                          <span className="h-px w-4 bg-white/15 transition-all duration-300 group-hover:w-7 group-hover:bg-violet-300/45" aria-hidden="true" />
                        </div>
                        <div className={`flex h-7 w-7 items-center justify-center rounded-full border ${border} ${bg} backdrop-blur-sm transition-all duration-300 group-hover:scale-110 ${glow}`}>
                          <Icon size={13} className={`${color} transition-colors group-hover:brightness-125`} />
                        </div>
                      </div>

                      {/* Card heading - stays fully readable and above glow */}
                      <h3 className="capability-cell-heading display relative z-20 mt-2.5 text-lg sm:text-xl font-semibold tracking-tight text-white group-hover:text-violet-100 transition-colors drop-shadow-sm">
                        {skill.title}
                      </h3>

                    {/* Tags placed directly under each heading without empty space, wrapping onto second row */}
                    <div className="capability-cell-tags relative z-20 mt-2.5 flex flex-wrap gap-1.5">
                      {skill.items.map((item) => {
                        const proficiency = skillProficiency[item] ?? { level: "Proficient", dots: 3, stars: 3 };
                        const proof = skillProofMap[item] ?? {
                          project: "Selected Work",
                          metric: "Production Delivery",
                          detail: "Applied across production engineering and product design",
                          linkId: "work",
                          label: "Evidence",
                        };

                        const activeDots = proficiency.dots ?? proficiency.stars ?? 3;

                        return (
                          <button
                            type="button"
                            onClick={() => handleSkillProofClick(proof.linkId, item, proof.project)}
                            className="skill-chip group/chip relative cursor-pointer !px-2.5 !py-1 !text-xs !bg-white/[0.035] hover:!bg-violet-500/15 !border-white/[0.08] hover:!border-violet-400/40 text-[#d8d0ea] hover:text-white transition-all text-left flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                            key={item}
                            tabIndex={0}
                            aria-label={`${item} — Level: ${proficiency.level}, Where: ${proof.project}`}
                          >
                            <span>{item}</span>
                            <span className="skill-tooltip" role="tooltip">
                              <span className="skill-dots flex items-center gap-1" aria-hidden="true">
                                {[1, 2, 3, 4].map((dot) => (
                                  <span
                                    key={dot}
                                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                                      dot <= activeDots
                                        ? "bg-violet-400 shadow-[0_0_5px_rgba(167,139,250,0.85)]"
                                        : "bg-white/20"
                                    }`}
                                  />
                                ))}
                              </span>
                              <span className="font-semibold text-violet-300">{proficiency.level}</span>
                              <span className="text-white/30 font-normal">·</span>
                              <span className="text-white/80">Where: <span className="text-white font-medium">{proof.project}</span></span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>

          {/* Skill Levels Legend with Left & Right Animated Moving White Lines */}
          <div className="skill-legend-wrapper mt-7 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-full mx-auto px-1 sm:px-2">
            {/* Left side horizontal line with moving white beam */}
            <div className="legend-flank-line legend-line-left hidden sm:flex relative flex-1 h-[1px] min-w-[20px] sm:min-w-[44px] overflow-hidden bg-gradient-to-r from-transparent via-white/15 to-white/30">
              <span className="legend-moving-beam-left" aria-hidden="true" />
            </div>

            {/* Compact, smaller Skill Levels Legend Pill */}
            <div className="skill-levels-legend relative overflow-hidden flex flex-wrap items-center justify-center gap-2 sm:gap-4.5 rounded-full border border-white/[0.12] bg-[#110b20]/90 px-3 sm:px-5.5 py-1.5 sm:py-2 shadow-[0_8px_30px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.18)] backdrop-blur-xl max-w-full">
              {/* Inner moving white glint beam */}
              <span className="legend-inner-beam" aria-hidden="true" />

              <div className="relative z-10 flex items-center gap-2">
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-violet-300/90 font-semibold whitespace-nowrap">Skill Levels</span>
                <span className="text-white/20 select-none">|</span>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:gap-4.5 text-[11px] sm:text-xs text-white/80">
                {[
                  { level: "Learning", dots: 1 },
                  { level: "Working", dots: 2 },
                  { level: "Proficient", dots: 3 },
                  { level: "Advanced", dots: 4 },
                ].map(({ level, dots }) => (
                  <div key={level} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="flex items-center gap-0.5 sm:gap-1" aria-hidden="true">
                      {[1, 2, 3, 4].map((dot) => (
                        <span
                          key={dot}
                          className={`inline-block w-1.5 h-1.5 rounded-full ${
                            dot <= dots
                              ? "bg-violet-400 shadow-[0_0_5px_rgba(167,139,250,0.85)]"
                              : "bg-white/20"
                          }`}
                        />
                      ))}
                    </span>
                    <span className="font-medium text-white/90">{level}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side horizontal line with moving white beam */}
            <div className="legend-flank-line legend-line-right hidden sm:flex relative flex-1 h-[1px] min-w-[20px] sm:min-w-[44px] overflow-hidden bg-gradient-to-l from-transparent via-white/15 to-white/30">
              <span className="legend-moving-beam-right" aria-hidden="true" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ========================================================================
          SECTION 03: SELECTED WORK — 03 / PROOF OF PRACTICE (#work)
          ======================================================================== */}
      <section id="work" className="editorial-band top-rule w-full max-w-full overflow-x-clip bg-[#0d0b15]/95 py-28 md:py-40" onPointerDown={createProjectPulse} onPointerMove={followProjectFinder} onPointerLeave={resetProjectFinder}>
        <div className="project-atmosphere" aria-hidden="true"><div className="project-seal-stage"><LazyProjectImage className="project-seal-ghost" src="/images/smp-mj-monogram-clear-j_24fbf37a.png" alt="" rootMargin="300px 0px" data-offscreen-asset="true" /><Suspense fallback={null}><MjLogoCometOverlay motionPaused={motionPaused} lowDataMode={lowDataMode} /></Suspense></div><span className="project-signal-wave" />{projectPulses.map((pulse) => <span key={pulse.id} className="project-pulse" style={{ left: `${pulse.x}%`, top: `${pulse.y}%` }} />)}<span ref={projectFinderRef} className="project-orbital-finder"><i /><i /></span></div>
        <div className="container relative z-10"><Reveal><SectionIntro index="03" eyebrow="Selected work" title="Proof of practice." detail="Four focused project studies across applied machine learning, mobile product design, autonomous content operations, and civic discovery." motionPaused={motionPaused} /></Reveal>
          <nav className="mobile-project-nav" aria-label="Project study navigation"><span className="mobile-project-label">Jump to study</span><button type="button" onClick={() => scrollToSection("attack-study")}>01 Attack model</button><button type="button" onClick={() => scrollToSection("delivery-study")}>02 Delivery app</button><button type="button" onClick={() => scrollToSection("ai-content-studio")}>03 AI studio</button><button type="button" onClick={() => scrollToSection("polur-charm")}>04 Polur Charm</button></nav>
          <Suspense fallback={<div className="hidden lg:block min-h-[260px]" aria-hidden="true" />}>
            <ProjectOrbitSelector
              projects={orbitProjects}
              activeProjectId={activeOrbitProject}
              onSelectProject={selectOrbitProject}
              onHoverProject={setOrbitSelectorPreview}
              motionPaused={motionPaused}
              lowDataMode={lowDataMode}
              reduceMotion={reduceMotion}
            />
          </Suspense>
          <div className="project-comparison-shell"><button className={`project-comparison-toggle ${comparisonOpen ? "is-open" : ""}`} type="button" onClick={() => setComparisonOpen((current) => !current)} aria-expanded={comparisonOpen} aria-controls="project-comparison"><span>Compare signals</span><span>{comparisonOpen ? "Close" : "Open"} <ArrowUpRight size={13} /></span></button><AnimatePresence initial={false}>{comparisonOpen ? <motion.div id="project-comparison" className="project-comparison" initial={reduceMotion || motionPaused ? false : { opacity: 0, y: 8, scale: 0.99 }} animate={reduceMotion || motionPaused ? {} : { opacity: 1, y: 0, scale: 1 }} exit={reduceMotion || motionPaused ? {} : { opacity: 0, y: -5, scale: 0.99 }} transition={{ duration: .22, ease: [0.23, 1, 0.32, 1] }}><div className="comparison-head"><span>Signal</span><b>Attack model</b><b>Delivery flow</b></div><div><span>Outcome</span><b>85% accuracy</b><b>15+ screens</b></div><div><span>Method</span><b>4-model evaluation</b><b>2 review cycles</b></div><div><span>Tools</span><b>Python · Scikit-learn</b><b>Figma · Mobile UX</b></div></motion.div> : null}</AnimatePresence></div>
          <div className="project-grid mt-14 grid gap-5 lg:grid-cols-2">
            <Reveal delay={0.06}><article id="attack-study" className={`project-card panel ${gravityProject === "attack-study" ? "is-gravity-source" : ""}`} tabIndex={0} aria-label="Prediction of Perpetration Attack case study. Focus or hover to align related capabilities. Use arrow keys to navigate, Enter to open brief." aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home End Enter" onKeyDown={(event) => handleWorkProjectKeyDown(event, "attack-study", 0)} onMouseMove={handleProjectTilt} onMouseEnter={(event) => { hoveredProjectRectRef.current = { el: event.currentTarget, rect: event.currentTarget.getBoundingClientRect() }; setGravityProject("attack-study"); }} onFocus={() => setGravityProject("attack-study")} onClick={() => setGravityProject("attack-study")} onMouseLeave={resetProjectTilt}>
              <LazyProjectImage className="project-art" src="/images/smp-project-security_4a7c2847.jpg" alt="Abstract diagnostic network visual for cybersecurity machine learning project" width={1200} height={750} style={{ aspectRatio: "16 / 10" }} rootMargin="280px 0px" data-offscreen-asset="true" />
              <div className="project-scrim" /><span className="project-signal">classified study</span><span className="project-index">01 / 04</span><ProjectSignalFocus tone="cyan" motionPaused={motionPaused} /><LensAperture motionPaused={motionPaused} />
              <div className="project-caption"><div className="project-caption-head"><span className="label text-[0.5rem] text-violet-100">Case signal</span><span className="project-metric">85% accuracy</span></div><p>Four-model classifier for attack-pattern detection.</p></div>
              <div className="relative z-10 flex min-h-[480px] flex-1 flex-col justify-end p-7 md:p-9">
                <p className="project-meta label text-violet-200">Machine learning · 01/2024—04/2024</p>
                <h3 className="display mt-3 max-w-[14ch] text-4xl leading-[0.95] text-white md:text-5xl [text-wrap:balance]">Prediction of Perpetration Attack</h3>
                <ProjectProofMarker value="85" suffix="%" ringValue={85} label="Best accuracy" detail="XGBoost selected after four-model evaluation" tone="cyan" motionPaused={motionPaused} /><AttackModelWalkthrough motionPaused={motionPaused} lowDataMode={lowDataMode} /><AttackDetectionLoop motionPaused={motionPaused} lowDataMode={lowDataMode} /><AttackClassifierRelay motionPaused={motionPaused} lowDataMode={lowDataMode} /><CaseSignalReveal id="attack-study" open={openCaseSignal === "attack-study"} onToggle={() => setOpenCaseSignal((current) => current === "attack-study" ? null : "attack-study")} motionPaused={motionPaused} /><button type="button" className="ai-studio-detail-trigger mt-6" onClick={() => setAttackStudyOpen(true)} aria-haspopup="dialog">Open project brief <ArrowUpRight size={15} /></button><div className="mt-auto pt-7"><div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5"><span className="label text-[0.57rem] text-white/65">Python · Scikit-learn · Model evaluation</span><a className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-violet-200 hover:text-white" href="https://github.com/manojprabhu07/Research-Papers-Final-Year-Project" target="_blank" rel="noopener noreferrer">Open repository <ArrowUpRight size={15} /></a></div></div></div>
            </article></Reveal>
            <Reveal delay={0.13}><article id="delivery-study" className={`project-card panel ${gravityProject === "delivery-study" ? "is-gravity-source" : ""}`} tabIndex={0} aria-label="Food Delivery Mobile App case study. Focus or hover to align related capabilities. Use arrow keys to navigate, Enter to open brief." aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home End Enter" onKeyDown={(event) => handleWorkProjectKeyDown(event, "delivery-study", 1)} onMouseMove={handleProjectTilt} onMouseEnter={(event) => { hoveredProjectRectRef.current = { el: event.currentTarget, rect: event.currentTarget.getBoundingClientRect() }; setGravityProject("delivery-study"); }} onFocus={() => setGravityProject("delivery-study")} onClick={() => setGravityProject("delivery-study")} onMouseLeave={resetProjectTilt}>
              <LazyProjectImage className="project-art" src="/images/smp-project-food_c1b44933.jpg" alt="Abstract layered mobile interface visual for food delivery design project" width={1200} height={750} style={{ aspectRatio: "16 / 10" }} rootMargin="280px 0px" data-offscreen-asset="true" />
              <div className="project-scrim" /><span className="project-signal">interaction study</span><span className="project-index">02 / 04</span><ProjectSignalFocus tone="violet" motionPaused={motionPaused} /><BlueprintCrosshair motionPaused={motionPaused} />
              <div className="project-caption"><div className="project-caption-head"><span className="label text-[0.5rem] text-violet-100">Case signal</span><span className="project-metric">15+ screens</span></div><p>Task-first flow from discovery through delivery.</p></div>
              <div className="relative z-10 flex min-h-[480px] flex-1 flex-col justify-end p-7 md:p-9">
                <p className="project-meta label text-violet-200">UI / UX design · 06/2023—08/2023</p>
                <h3 className="display mt-3 max-w-[14ch] text-4xl leading-[0.95] text-white md:text-5xl [text-wrap:balance]">Food Delivery Mobile App</h3>
                <ProjectProofMarker value="15+" ringValue={100} label="Screens mapped" detail="Two usability review cycles across the mobile flow" motionPaused={motionPaused} /><DeliveryWalkthrough motionPaused={motionPaused} lowDataMode={lowDataMode} /><DeliveryInteractionLoop motionPaused={motionPaused} lowDataMode={lowDataMode} /><DeliveryDeviceRelay motionPaused={motionPaused} lowDataMode={lowDataMode} /><CaseSignalReveal id="delivery-study" open={openCaseSignal === "delivery-study"} onToggle={() => setOpenCaseSignal((current) => current === "delivery-study" ? null : "delivery-study")} motionPaused={motionPaused} /><button type="button" className="ai-studio-detail-trigger mt-6" onClick={() => setDeliveryStudyOpen(true)} aria-haspopup="dialog">Open project brief <ArrowUpRight size={15} /></button><div className="mt-auto pt-7"><div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5"><span className="label text-[0.57rem] text-white/65">Figma · Mobile UX · Interaction flows</span><a href="mailto:manojprabhu0707@gmail.com?subject=Case%20Study%20Request%20%E2%80%94%20Food%20Delivery%20Mobile%20App" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-violet-200 hover:text-white transition-colors cursor-pointer" aria-label="Request Food Delivery Mobile App case study via email">Case study available on request <ArrowUpRight size={15} /></a></div></div></div>
            </article></Reveal>
            <Reveal delay={0.18} className="project-sequence-third"><article id="ai-content-studio" className={`project-card ai-studio-project panel ${gravityProject === "ai-content-studio" ? "is-gravity-source" : ""}`} tabIndex={0} aria-label="YouTube Auto-Uploader and Autonomous AI Content Studio showcase. Focus or hover to align related capabilities. Use arrow keys to navigate, Enter to open brief." aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home End Enter" onKeyDown={(event) => handleWorkProjectKeyDown(event, "ai-content-studio", 2)} onMouseMove={handleProjectTilt} onMouseEnter={(event) => { hoveredProjectRectRef.current = { el: event.currentTarget, rect: event.currentTarget.getBoundingClientRect() }; setGravityProject("ai-content-studio"); }} onFocus={() => setGravityProject("ai-content-studio")} onClick={() => setGravityProject("ai-content-studio")} onMouseLeave={resetProjectTilt}><LazyProjectImage className="project-art" src="/images/ai-content-studio-showcase_e194be53.jpg" alt="Abstract autonomous AI media studio with vertical video frames and orbital data streams" width={1200} height={750} style={{ aspectRatio: "16 / 10" }} rootMargin="280px 0px" data-offscreen-asset="true" /><div className="project-scrim" /><span className="project-signal">autonomous studio</span><span className="project-index">03 / 04</span><ProjectSignalFocus tone="violet" motionPaused={motionPaused} /><div className="project-caption"><div className="project-caption-head"><span className="label text-[0.5rem] text-violet-100">Case signal</span><span className="project-metric">Auto pipeline</span></div><p>From channel monitoring through scheduled publishing.</p></div><div className="relative z-10 flex min-h-[620px] flex-col p-7 md:p-9 ai-studio-card-copy">
              <p className="project-meta label text-violet-200">AI & backend automation · production workflow</p>
              <h3 className="display mt-3 max-w-[14ch] text-4xl leading-[.93] text-white md:text-5xl [text-wrap:balance]">YouTube Auto-Uploader & Autonomous AI Content Studio</h3>
              <div className="ai-studio-outcome"><span className="ai-studio-outcome-orbit" aria-hidden="true"><i /></span><div><p className="label">Outcome marker</p><b>Autonomous content pipeline</b><em>Ingestion → Shorts → metadata → scheduling</em></div></div><AutomationStudioWalkthrough motionPaused={motionPaused} lowDataMode={lowDataMode} /><button type="button" className="ai-studio-detail-trigger ai-studio-brief-action" onClick={() => setAiContentStudioOpen(true)} aria-haspopup="dialog">Open project brief <ArrowUpRight size={15} /></button></div></article></Reveal>
            <Reveal delay={0.23} className="project-sequence-fourth"><article id="polur-charm" className={`project-card polur-charm-project panel ${gravityProject === "polur-charm" ? "is-gravity-source" : ""}`} tabIndex={0} aria-label="Polur Charm tourism and civic platform case study. Focus or hover to align related capabilities. Use arrow keys to navigate, Enter to open brief." aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home End Enter" onKeyDown={(event) => handleWorkProjectKeyDown(event, "polur-charm", 3)} onMouseMove={handleProjectTilt} onMouseEnter={(event) => { hoveredProjectRectRef.current = { el: event.currentTarget, rect: event.currentTarget.getBoundingClientRect() }; setGravityProject("polur-charm"); }} onFocus={() => setGravityProject("polur-charm")} onClick={() => setGravityProject("polur-charm")} onMouseLeave={resetProjectTilt}><LazyProjectImage className="project-art" src="/images/polur-charm-portfolio-art_ee154405.jpg" alt="Cinematic Parvathamalai and Polur travel-civic discovery visual" width={1200} height={750} style={{ aspectRatio: "16 / 10" }} rootMargin="280px 0px" data-offscreen-asset="true" /><div className="project-scrim" /><span className="project-signal">regional discovery</span><span className="project-index">04 / 04</span><ProjectSignalFocus tone="cyan" motionPaused={motionPaused} /><div className="project-caption"><div className="project-caption-head"><span className="label text-[0.5rem] text-cyan-100">Case signal</span><span className="project-metric">24/7 discovery</span></div><p>Travel, civic essentials, and heritage exploration in one guide.</p></div><div className="relative z-10 flex min-h-[560px] flex-col justify-end p-7 md:p-9">
              <p className="project-meta label text-cyan-100">Web development · travel & civic tech</p>
              <h3 className="display mt-3 max-w-[14ch] text-4xl leading-[.93] text-white md:text-5xl [text-wrap:balance]">Polur Charm</h3>
              <ProjectProofMarker value="24" suffix="/7" ringValue={100} label="Discovery access" detail="Transit, civic essentials, and heritage trails in one platform" tone="cyan" motionPaused={motionPaused} /><PolurCharmWalkthrough motionPaused={motionPaused} lowDataMode={lowDataMode} /><CaseSignalReveal id="polur-charm" open={openCaseSignal === "polur-charm"} onToggle={() => setOpenCaseSignal((current) => current === "polur-charm" ? null : "polur-charm")} motionPaused={motionPaused} /><button type="button" className="ai-studio-detail-trigger mt-6" onClick={() => setPolurCharmOpen(true)} aria-haspopup="dialog">Open project brief <ArrowUpRight size={15} /></button><div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5"><span className="label text-[0.57rem] text-white/65">React 19 · TypeScript · TanStack · i18n</span><span className="flex flex-wrap gap-x-4 gap-y-2"><a className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-cyan-100 hover:text-white" href="https://polurcharm.com" target="_blank" rel="noopener noreferrer">Visit live site <ArrowUpRight size={15} /></a><a className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.13em] text-cyan-100 hover:text-white" href="https://github.com/gokuuchihatamil/polur-charm" target="_blank" rel="noopener noreferrer">Repository <Github size={15} /></a></span></div></div></article></Reveal>
          </div>
        </div>
      </section>
      {attackStudyOpen ? <Suspense fallback={null}><AttackStudyDialog open={attackStudyOpen} onOpenChange={setAttackStudyOpen} /></Suspense> : null}
      {deliveryStudyOpen ? <Suspense fallback={null}><DeliveryStudyDialog open={deliveryStudyOpen} onOpenChange={setDeliveryStudyOpen} /></Suspense> : null}
      {aiContentStudioOpen ? <Suspense fallback={null}><AIContentStudioDialog open={aiContentStudioOpen} onOpenChange={setAiContentStudioOpen} /></Suspense> : null}
      {polurCharmOpen ? <Suspense fallback={null}><PolurCharmDialog open={polurCharmOpen} onOpenChange={setPolurCharmOpen} /></Suspense> : null}

      {/* ========================================================================
          SECTION 03.5: PROJECT COLLECTION — 03.5 / MORE SIGNALS IN THE FIELD (#project-collection)
          ======================================================================== */}
      <section ref={collectionSectionRef} id="project-collection" className="project-collection-section top-rule w-full max-w-full overflow-x-clip bg-[#0a0911]/95 pt-28 pb-16 md:pt-40 md:pb-20">
        <Suspense fallback={null}>
          <CollectionFieldCanvas motionPaused={motionPaused} lowDataMode={lowDataMode} />
        </Suspense>
        <div className="container">
          <Reveal>
            <SectionIntro
              index="03.5"
              eyebrow="Project collection"
              title="More signals in the field."
              detail="Four smaller studies across automation, AI media systems, career intelligence, and experimental IoT research."
              motionPaused={motionPaused}
            />
          </Reveal>
          <div
            className={`project-collection-stage mt-10 ${collectionFocus !== null ? "is-collection-engaged" : ""}`}
            onScroll={handleMobileCollectionScroll}
            onTouchStart={handleMobileCollectionTouchStart}
            onTouchMove={handleMobileCollectionTouchMove}
            onTouchEnd={clearMobileCollectionTouchIntent}
            onTouchCancel={clearMobileCollectionTouchIntent}
            aria-label="Project Collection. Select a project card to view its details."
          >
            <span className="collection-selection-pulse" aria-hidden="true" />
            {projectCollection.map((project, index) => (
              <motion.div
                key={project.id}
                custom={index}
                variants={collectionFanVariants}
                initial={reduceMotion || motionPaused ? false : "hidden"}
                whileInView={reduceMotion || motionPaused ? undefined : "visible"}
                viewport={{ once: true, amount: "some", margin: "0px 0px 80px 0px" }}
                className={`collection-reveal collection-reveal-${index + 1} ${collectionFocus === index ? "is-collection-active" : ""}`}
              >
                <CollectionTiltCard
                  project={project}
                  index={index}
                  isFocused={collectionFocus === index}
                  isOpening={collectionOpeningIndex === index}
                  shouldLoadImage={collectionInView}
                  motionDisabled={Boolean(reduceMotion || motionPaused || lowDataMode || isTouchMobile)}
                  cardRef={(el) => {
                    collectionCardRefs.current[index] = el;
                  }}
                  onSelect={() => openCollectionProject(project, index)}
                  onKeyDown={(event) => handleCollectionCardKeyDown(event, index)}
                  onFocusCard={() => setCollectionFocus(index)}
                  onLeaveCard={() => setCollectionFocus(null)}
                  onBlurCard={(event) => {
                    const related = event.relatedTarget as HTMLElement | null;
                    if (!related?.closest(".project-collection-stage")) {
                      setCollectionFocus(null);
                    }
                  }}
                />
              </motion.div>
            ))}
          </div>
          <div className="collection-snap-indicator" aria-live="polite">
            <span className="collection-snap-line" aria-hidden="true" />
            {projectCollection.map((project, index) => (
              <span
                key={project.id}
                className={`collection-snap-dot ${mobileCollectionSnap === index ? "is-active" : ""}`}
                aria-hidden="true"
              />
            ))}
            <span className="sr-only">
              Card {mobileCollectionSnap + 1} of {projectCollection.length} centred: {mobileCollectionSnap + 1} / {projectCollection.length} · {projectCollection[mobileCollectionSnap].title}
            </span>
          </div>
          <div className="mobile-swipe-hint flex lg:hidden items-center justify-center gap-1.5 text-[11px] font-mono text-violet-300/60 mt-3 mb-2" aria-hidden="true">
            <span className="motion-safe:animate-pulse">←</span> Swipe to browse collection <span className="motion-safe:animate-pulse">→</span>
          </div>
          <Suspense fallback={<div className="mt-4 md:mt-6 min-h-[68px] sm:min-h-[76px] md:min-h-[82px]" aria-hidden="true" />}>
            <FloatingCardSuitsField motionPaused={motionPaused} />
          </Suspense>
        </div>
      </section>
      {activeCollectionProject || collectionDialogLoading ? (
        <Suspense fallback={null}>
          <ProjectCollectionDialog project={activeCollectionProject} collection={projectCollection} loading={collectionDialogLoading} motionPaused={motionPaused} onCloseAutoFocus={() => window.setTimeout(() => document.querySelector<HTMLButtonElement>(`.collection-card-${collectionDialogTriggerIndex.current}`)?.focus(), 0)} onOpenChange={(open) => { if (!open) { setCollectionDialogLoading(false); if (collectionCloseTimer.current !== null) { window.clearTimeout(collectionCloseTimer.current); collectionCloseTimer.current = null; } const staticClose = reduceMotion || motionPaused; collectionCloseTimer.current = window.setTimeout(() => { collectionCloseTimer.current = null; setActiveCollectionProject(null); if (!staticClose) window.setTimeout(() => document.querySelector<HTMLButtonElement>(`.collection-card-${collectionDialogTriggerIndex.current}`)?.focus(), 24); }, staticClose ? 0 : 260); } }} />
        </Suspense>
      ) : null}

      {/* ========================================================================
          SECTION 04: EXPERIENCE — 04 / LEARNING IN THE WORK (#experience)
          ======================================================================== */}
      <section id="experience" className="editorial-band relative w-full max-w-full overflow-x-clip pt-16 pb-24 md:pt-20 md:pb-32">
        <Suspense fallback={null}>
          <ExperienceContoursCanvas motionPaused={motionPaused} lowDataMode={lowDataMode} />
        </Suspense>
        <div className="container relative z-10">
          <Reveal><SectionIntro index="04" eyebrow="Experience" title="Learning in the work." detail="A growing practice across product design, full-stack delivery, and the systems that connect a polished surface to dependable behaviour." motionPaused={motionPaused} /></Reveal>
          <div className="experience-layout mt-10 grid gap-12 lg:grid-cols-[1.28fr_.72fr] lg:gap-20">
            <div className="timeline-list">
              {experience.map((item, index) => (
                <Reveal delay={index * 0.08} key={item.company}>
                  <div className="timeline-row">
                    <TimelineCheckpoint motionPaused={motionPaused} />
                    <div className="label leading-6">
                      {item.period}
                      <br />
                      <span className="text-[#777285]">{item.place}</span>
                    </div>
                    <div>
                      <h3 className="display text-2xl text-white">{item.role}</h3>
                      <p className="mt-1 text-sm text-violet-200">{item.company}</p>
                      <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#b7b0c1]">
                        {item.details.map((detail) => (
                          <li key={detail} className="flex gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 bg-violet-300" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                      {item.tags && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.04] border border-white/[0.08] text-violet-200/90"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {"highlights" in item && item.highlights && (
                        <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] py-2 px-2.5 text-center">
                          {item.highlights.map((stat) => (
                            <div key={stat.label} className="flex flex-col">
                              <span className="text-xs sm:text-sm font-semibold text-white font-mono">{stat.value}</span>
                              <span className="text-[9px] text-white/50 uppercase tracking-wider mt-0.5">{stat.label}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1} className="experience-aside-stack self-start">
              <Suspense fallback={<div className="min-h-[320px]" aria-hidden="true" />}>
                <ExperienceConnectionMap
                  motionPaused={motionPaused}
                />
              </Suspense>

              <div className="panel p-6 md:p-7 mt-6">
                <div className="flex items-center gap-3">
                  <GraduationCap className="text-violet-300" size={20} />
                  <p className="label">Education</p>
                </div>
                <div className="mt-6">
                  <p className="display text-2xl lg:text-3xl leading-tight text-white">B.Tech, Information Technology</p>
                  <p className="mt-2.5 text-sm leading-6 text-[#c2bbce]">Saveetha School of Engineering, Chennai</p>
                  <p className="mt-4 border-l border-violet-400 pl-3 text-sm text-violet-200">09/2021 — 05/2025 · Graduated · CGPA 8.0 / 10.0</p>
                </div>
                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  <div className="flex justify-between text-sm text-[#aaa4b7]">
                    <span>HSC</span>
                    <span className="text-white">80%</span>
                  </div>
                  <div className="flex justify-between text-sm text-[#aaa4b7]">
                    <span>SSLC</span>
                    <span className="text-white">79%</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 05: CREDENTIALS — 05 / SIGNALS OF MOMENTUM (#credentials)
          ======================================================================== */}
      <section id="credentials" className="editorial-band relative w-full max-w-full overflow-x-clip py-28 md:py-40">
        <Suspense fallback={null}>
          <CredentialsSignalCanvas motionPaused={motionPaused} lowDataMode={lowDataMode} />
        </Suspense>
        <span className="signal-thread credential-thread" aria-hidden="true" />
        <div className="container relative z-10">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="label font-mono text-[11px] text-violet-300 tracking-widest">05 / Credentials</p>
                <GravityHeading
                  title="Signals of momentum."
                  motionPaused={motionPaused}
                  className="display mt-4 text-4xl text-white md:text-6xl [text-wrap:balance] gravity-heading"
                />
              </div>
              <BriefcaseBusiness className="mb-2 text-violet-300" size={28} />
            </div>
          </Reveal>
          <div className="credential-grid relative mt-12 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            <CredentialSignalScan motionPaused={motionPaused} />
            {certifications.map((credential, index) => (
              <Reveal delay={index * 0.06} key={credential.title} className="h-full">
                <article
                  className="cert credential-card relative w-full h-full bg-[#0d0b15]/92 text-left flex flex-col justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-400"
                  tabIndex={0}
                  role="button"
                  aria-label={`${credential.title}, issued by ${credential.issuer}. Press Enter to view full credential verification brief.`}
                  onClick={() => setSelectedCredential(credential)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedCredential(credential);
                    }
                  }}
                >
                  <span className="cert-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div className="flex-1">
                    <p className="label text-violet-200">{credential.issuer}</p>
                    <p className="display mt-5 text-xl leading-tight text-white">{credential.title}</p>
                    <p className="mt-3 text-xs text-[#9d96ac]">{credential.meta}</p>
                  </div>
                  <div className="credential-cue-row">
                    <span className="credential-open-cue">Credential record <ArrowUpRight size={12} className="inline ml-1 opacity-70" /></span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          {selectedCredential ? (
            <Suspense fallback={null}>
              <CredentialPreviewDialog
                credential={selectedCredential}
                open={Boolean(selectedCredential)}
                onOpenChange={(open) => !open && setSelectedCredential(null)}
                motionPaused={motionPaused}
                lowDataMode={lowDataMode}
              />
            </Suspense>
          ) : null}
        </div>
      </section>

      {/* ========================================================================
          SECTION 06: CONTACT & FOOTER — 06 / LET'S MAKE THE NEXT INTERACTION COUNT (#contact)
          ======================================================================== */}
      <section id="contact" className="editorial-band relative w-full max-w-full overflow-hidden py-28 md:py-40" onPointerDown={createContactPulse} style={{ backgroundImage: "linear-gradient(90deg, rgba(9,9,15,.95), rgba(9,9,15,.8)), url('/images/smp-ambient-texture_4dec6a68.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className={`contact-atmosphere ${contactFocused ? "is-engaged" : ""}`} aria-hidden="true"><span className="contact-orbit one" /><span className="contact-orbit two" /><span className="contact-glint one" /><span className="contact-glint two" /><span className="contact-beacon"><i /><i /><i /></span>{contactPulses.map((pulse) => <span key={pulse.id} className="contact-pulse" style={{ left: `${pulse.x}%`, top: `${pulse.y}%` }} />)}</div>
        <div className="container relative z-10"><Reveal><div className="grid gap-12 lg:grid-cols-[.86fr_1.14fr] lg:gap-24"><div><p className="label font-mono text-[11px] text-violet-300 tracking-widest">06 / Contact</p><h2 className="display mt-5 max-w-[12ch] text-5xl leading-[.9] text-white md:text-7xl [text-wrap:balance]">Let&apos;s make the next interaction <span className="violet-text">count.</span></h2><p className="mt-7 max-w-md text-[0.94rem] leading-7 text-[#b7b0c1] [text-wrap:balance]">For frontend, UI/UX, Java, or collaborative product work, write a note with a little context. I&apos;ll take it from there.</p><div className="mt-10 space-y-4">
  <div className="space-y-2">
    <div className="group relative flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 pr-3.5 backdrop-blur-sm transition-all hover:border-violet-500/40 hover:bg-white/[0.06]">
      <button
        type="button"
        onClick={handleCopyEmail}
        className="flex items-center gap-3.5 text-left text-sm text-[#d3cce0] transition-colors hover:text-white group-hover:text-violet-100 cursor-pointer"
        title="Click to copy email address"
        aria-label="Click to copy email address to clipboard"
      >
        <span className="icon-button h-10 w-10 shrink-0 group-hover:border-violet-400/50 group-hover:bg-violet-500/20">
          <Mail size={16} className="text-violet-300 group-hover:text-violet-200" />
        </span>
        <div className="flex flex-col">
          <span className="font-mono text-[0.88rem] tracking-tight text-white font-medium">
            manojprabhu0707@gmail.com
          </span>
          <span className="text-[10px] text-[#9d96ac] font-sans group-hover:text-violet-300 transition-colors">
            Click to copy email
          </span>
        </div>
      </button>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopyEmail}
          className={`relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold tracking-wide transition-all ${
            copiedEmail
              ? "border border-emerald-500/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.3)]"
              : "border border-violet-500/30 bg-violet-500/10 text-violet-200 hover:border-violet-400 hover:bg-violet-500/25 hover:text-white active:scale-95"
          }`}
          aria-label="Copy email address"
          title="Copy email to clipboard"
        >
          {copiedEmail ? (
            <>
              <Check size={13} className="text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={13} className="text-violet-300" />
              <span>Copy email</span>
            </>
          )}
        </button>
        <a
          href="mailto:manojprabhu0707@gmail.com"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-[#b8adc9] transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
          title="Open in default mail client"
          aria-label="Open default mail application"
        >
          <ArrowUpRight size={13} />
        </a>
      </div>
    </div>
    <AnimatePresence>
      {copiedEmail && (
        <motion.div
          initial={{ opacity: 0, y: -4, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.97 }}
          transition={{ duration: 0.18 }}
          className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/80 px-3 py-1.5 text-xs text-emerald-300 shadow-lg shadow-emerald-950/40 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <Check size={13} className="shrink-0 text-emerald-400" />
          <span>Copied to clipboard: <span className="font-mono font-medium text-emerald-200">manojprabhu0707@gmail.com</span></span>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
  <a href="tel:+919677518268" className="flex items-center gap-4 text-sm text-[#d3cce0] hover:text-white"><span className="icon-button h-10 w-10"><Phone size={16} /></span>+91 9677518268</a>
  <a href="https://maps.google.com/?q=Polur,Tamil+Nadu" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-sm text-[#d3cce0] hover:text-white"><span className="icon-button h-10 w-10"><MapPin size={16} /></span>Polur, Tamil Nadu</a>

  {/* One-Tap Save Contact (.vcf) button */}
  <button
    type="button"
    onClick={downloadVCard}
    className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-[#d3cce0] transition-all hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
    title="Download vCard to save Manoj directly to phone or desktop contacts"
  >
    <UserPlus size={14} className="text-violet-300" />
    <span>Save Manoj to Contacts (.vcf)</span>
  </button>
</div></div>
          <form ref={contactFormRef} className="panel p-6 md:p-9" onSubmit={handleContact} onFocusCapture={() => setContactFocused(true)} onBlurCapture={handleContactBlur}><div className="grid gap-5"><div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4"><span className="label text-[0.57rem]">Correspondence / 01</span><button type="button" className="motion-toggle" onClick={() => setMotionPaused((paused) => { const next = !paused; toast(next ? "Ambient motion paused" : "Ambient motion live", { description: next ? "Background shaders and orbital loops are now static." : "Real-time shaders and orbital signals resumed." }); return next; })} aria-pressed={motionPaused || Boolean(reduceMotion)} aria-label={reduceMotion ? "Background motion is paused by your device setting" : motionPaused ? "Resume background motion" : "Pause background motion"} disabled={Boolean(reduceMotion)}>{motionPaused || reduceMotion ? <Play size={13} /> : <Pause size={13} />}{motionPaused || reduceMotion ? "Motion paused" : "Motion live"}</button></div>

          <label className="block"><span className="label mb-2 block">Your name</span><input className="form-field" required maxLength={100} name="name" placeholder="What should I call you?" /></label><label className="block"><span className="label mb-2 block">Email</span><input className="form-field" type="email" required maxLength={100} name="email" placeholder="name@company.com" /></label><label className="block"><span className="label mb-2 block">Message</span><textarea className="form-field min-h-36 resize-y" required maxLength={2000} name="message" value={contactMessage} onChange={(e) => setContactMessage(e.target.value.slice(0, 2000))} placeholder="A few lines about the work, goal, or opportunity..." /></label>

          {/* Transmission Signal Counter */}
          <div className="flex items-center justify-between text-[11px] text-[#8e859e] -mt-2">
            <span className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${contactMessage.trim().length > 10 ? "bg-emerald-400 motion-safe:animate-pulse" : "bg-white/30"}`} />
              <span>{contactMessage.length >= 2000 ? "Character limit reached" : contactMessage.trim().length > 10 ? "Signal ready to transmit" : "Drafting message"}</span>
            </span>
            <span className="font-mono tabular-nums">{contactMessage.length} / 2000</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <button className="signal-button primary w-full whitespace-nowrap" type="submit">{sent ? "Message prepared" : "Send the note"} <Send size={15} /></button>
            <button
              className="signal-button whitespace-nowrap px-4"
              type="button"
              onClick={handleCopyDraft}
              title="Copy the formatted message to paste into Gmail, Outlook, or any mail app"
            >
              {copiedDraft ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span>Draft copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy draft</span>
                </>
              )}
            </button>
          </div>
          {sent ? (
            <div className="delivery-status" role="status" aria-live="polite">
              <CircleCheckBig size={19} />
              <div className="flex-1">
                <p className="label text-[0.56rem] text-violet-100">Message prepared</p>
                <p className="mt-1 text-xs leading-5 text-[#dfd6f5]">Your email app opened with this note addressed to Manoj. If it did not open, use Copy draft above to paste it into webmail.</p>
              </div>
            </div>
          ) : null}
          <p className="text-center text-xs leading-5 text-[#827b91]">This form prepares a note in your email app, or you can copy the formatted draft for any webmail client.</p></div></form></div></Reveal></div>
      </section>

      <footer className="border-t border-white/10 bg-[#08080e] py-7"><div className="container flex flex-col justify-between gap-5 text-xs text-[#8d869a] sm:flex-row sm:items-center"><div className="flex items-center gap-3"><span className="seal-wrap h-9 w-9"><img src="/images/smp-mj-monogram-clear-j_24fbf37a.png" alt="MJ monogram" loading="lazy" decoding="async" /></span><span>© {year} S Manoj Prabhu. Built with intention.</span></div><div className="flex flex-wrap items-center gap-4"><a className="hover:text-violet-200" href="https://github.com/manojprabhu07" target="_blank" rel="noopener noreferrer">GitHub</a><a className="hover:text-violet-200" href="https://www.linkedin.com/in/manojprabhu07" target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="hover:text-violet-200" href="mailto:manojprabhu0707@gmail.com">Email</a><button type="button" className="inline-flex items-center gap-1 hover:text-violet-200" onClick={() => setSharePreviewOpen(true)} aria-haspopup="dialog"><Share2 size={12} aria-hidden="true" /> Share card</button><button type="button" className="inline-flex items-center gap-1 hover:text-violet-200" onClick={() => scrollToSection("top")}>Back to top <ArrowUpRight size={13} /></button><button type="button" className={`footer-star ${footerBurst ? "is-bursting" : ""}`} onClick={triggerFooterBurst} aria-label={reduceMotion ? "Star motion is disabled by your device setting" : motionPaused ? "Star motion is paused" : "Release a closing spark"} disabled={Boolean(reduceMotion || motionPaused)}><Sparkles size={14} /><span className="spark-tooltip">Release spark</span><span className="corner-spark-field" aria-hidden="true">{footerBurst ? Array.from({ length: 8 }, (_, index) => <span key={`${footerBurst}-${index}`} className="corner-spark" style={{ "--spark-angle": `${index * 45}deg` } as React.CSSProperties} />) : null}</span></button></div></div></footer>
      {sharePreviewOpen ? (
        <Suspense fallback={null}>
          <SocialSharePreviewModal open={sharePreviewOpen} onOpenChange={setSharePreviewOpen} />
        </Suspense>
      ) : null}
      <div ref={mobileDockRef} className="mobile-contact-dock" aria-label="Mobile quick actions"><button className="mobile-resume-action" type="button" onClick={downloadResume}><Download size={15} />Résumé</button><button className="mobile-contact-action" type="button" onClick={() => scrollToSection("contact")}><Mail size={16} />Contact</button></div>
    </main>
  );
}
