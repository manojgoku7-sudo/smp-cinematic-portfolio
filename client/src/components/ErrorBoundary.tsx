import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const details = import.meta.env.DEV
        ? this.state.error?.stack || this.state.error?.message || "An unexpected error occurred."
        : "Something went wrong while rendering this view. Please reload the page to try again.";

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090f] p-6 text-[#f1eff7]">
          <div className="flex w-full max-w-xl flex-col items-center rounded-xl border border-white/10 bg-[#120f1c]/90 p-8 text-center shadow-2xl">
            <AlertTriangle
              size={40}
              className="mb-5 flex-shrink-0 text-violet-300"
              aria-hidden="true"
            />

            <h2 className="display mb-3 text-2xl font-semibold text-white [text-wrap:balance]">
              An unexpected error occurred
            </h2>

            <div className="mb-6 w-full overflow-auto rounded-lg border border-white/10 bg-black/40 p-4 text-left">
              <pre className="whitespace-break-spaces font-mono text-xs leading-relaxed text-[#b7b0c4]">
                {details}
              </pre>
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className={cn(
                "signal-button primary inline-flex items-center gap-2 whitespace-nowrap px-5 py-2.5",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              )}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reload page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
