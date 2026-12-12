import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      closeButton
      expand={false}
      visibleToasts={3}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast !rounded-md !border !border-violet-300/20 !bg-[#0c0a16]/95 !text-[#f4f0ff] !shadow-[0_18px_50px_rgba(0,0,0,0.72),0_0_24px_rgba(139,92,246,0.14)] !backdrop-blur-xl",
          title: "!font-sans !text-[13px] !font-semibold !tracking-tight !text-white",
          description: "!font-mono !text-[11px] !leading-relaxed !text-[#b7b0c6]",
          actionButton:
            "!rounded !border !border-violet-400/40 !bg-violet-500/20 !px-2.5 !py-1 !font-mono !text-[10px] !uppercase !tracking-wider !text-violet-100 hover:!bg-violet-500/35",
          cancelButton:
            "!rounded !bg-white/5 !font-mono !text-[10px] !text-[#9d96ac] hover:!bg-white/10",
          closeButton:
            "!border-white/15 !bg-[#151126] !text-[#b7b0c6] hover:!border-violet-400/40 hover:!text-white",
          success: "!border-emerald-400/30",
          info: "!border-violet-400/30",
          warning: "!border-amber-400/30",
          error: "!border-rose-400/30",
        },
      }}
      style={
        {
          "--normal-bg": "rgba(12, 10, 22, 0.96)",
          "--normal-text": "#f4f0ff",
          "--normal-border": "rgba(196, 181, 253, 0.22)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };

