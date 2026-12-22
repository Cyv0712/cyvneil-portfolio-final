import { useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { MousePointerClick } from "lucide-react";

type Demo = ComponentType<{ onClose: () => void }>;

const load = () => import("./KatinginDemo");

/** Opens the working demo. Its code only downloads when someone shows interest. */
export default function TryDemoButton() {
  const [Demo, setDemo] = useState<Demo | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");

  const open = async () => {
    setStatus("loading");
    try {
      const { default: Loaded } = await load();
      setDemo(() => Loaded);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        onPointerEnter={() => void load().catch(() => {})}
        className="button-ghost cursor-pointer gap-2"
      >
        <MousePointerClick className="size-5" aria-hidden />
        {status === "loading" ? "Opening…" : status === "failed" ? "Didn’t load, try again" : "Try it here"}
      </button>
      {Demo && createPortal(<Demo onClose={() => setDemo(null)} />, document.body)}
    </>
  );
}
