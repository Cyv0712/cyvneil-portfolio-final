import { useEffect, useState } from "react";
import { stage } from "./scroll";
import { tier } from "./tier";

/** True once the particles can spell a heading, so the real one can step out of sight. */
export function useSpelled() {
  const [spelled, setSpelled] = useState(false);

  useEffect(() => {
    if (tier === "static") return;
    const onReady = () => setSpelled(true);
    if (stage.ready) onReady();
    stage.onReady.add(onReady);
    return () => {
      stage.onReady.delete(onReady);
    };
  }, []);

  return spelled;
}
