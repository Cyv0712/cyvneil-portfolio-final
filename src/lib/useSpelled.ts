import { useEffect, useState } from "react";
import { stage } from "./scroll";
import { tier } from "./tier";

/** True while the particles can spell a heading, so the real one can step out of sight. */
export function useSpelled() {
  const [spelled, setSpelled] = useState(false);

  useEffect(() => {
    if (tier === "static") return;
    const onReady = () => setSpelled(true);
    const onLost = (lost: boolean) => setSpelled(!lost);
    if (stage.ready) onReady();
    stage.onReady.add(onReady);
    stage.onLost.add(onLost);
    return () => {
      stage.onReady.delete(onReady);
      stage.onLost.delete(onLost);
    };
  }, []);

  return spelled;
}
