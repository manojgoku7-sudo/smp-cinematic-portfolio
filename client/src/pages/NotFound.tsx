import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#09090f] px-6 py-16 text-[#f1eff7]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 35%, rgba(139, 92, 246, 0.14), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <section className="relative z-10 w-full max-w-lg rounded-2xl border border-white/10 bg-[#110e1a]/90 p-8 text-center shadow-2xl sm:p-11">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-violet-300/30 bg-[#171226]">
          <img
            src="/images/smp-mj-monogram-clear-j_24fbf37a.png"
            alt="S Manoj Prabhu monogram"
            decoding="async"
            className="h-full w-full scale-110 object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <p className="font-mono text-xs tracking-[0.18em] text-violet-300 tabular-nums">
          Error 404
        </p>

        <h1 className="display mt-3 text-3xl font-semibold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
          This page could not be found
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#aca6ba]">
          The route you followed does not exist or has moved. Return to the main portfolio to explore projects and contact details.
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleGoHome}
            className="signal-button primary inline-flex items-center gap-2 whitespace-nowrap px-5 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to portfolio</span>
          </button>
        </div>
      </section>
    </main>
  );
}
