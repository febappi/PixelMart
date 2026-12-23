"use client";

import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PixelLoader from "@/components/shared/PixelLoader";
import { cn } from "@/lib/utils";

const GIVE_UP_MS = 8000; // stop showing the loader if a click never leads to a new page
const COVER_MS = 520; // time for the pixels to cover the screen
const COLUMNS = 16;
const ROWS = 12;
const PIXELS = Array.from({ length: COLUMNS * ROWS }, (_, index) => ((index * 73) % 97) * 4);

// Preview images come from an outside host that sometimes answers late. Hide a failed one and ask again twice.
const retryImage = (image) => {
  if (!image.srcset.includes("/_next/image")) return;
  image.dataset.failed = "";
  const tries = Number(image.dataset.tries || 0);
  if (tries >= 2) return;
  image.dataset.tries = tries + 1;
  setTimeout(() => {
    const { srcset } = image;
    image.srcset = "";
    image.srcset = srcset;
  }, 1500 * (tries + 1));
};

const isDashboard = (path) => path.startsWith("/dashboard");

// The home page reload: pixels cover the screen, the page starts again behind them, then they clear
const ReloadCover = ({ clearing }) => (
  <div className="fixed inset-0 z-[70]" aria-hidden={clearing}>
    <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }} aria-hidden="true">
      {PIXELS.map((delay, index) => (
        <span
          key={index}
          className={cn("-m-px", index % 23 === 7 ? "bg-lime" : "bg-paper-2", clearing ? "animate-[pixel-clear_160ms_ease-out_forwards]" : "animate-[pixel-fill_120ms_ease-out_backwards]")}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
    {!clearing && (
      <div className="absolute inset-0 flex items-center justify-center">
        <PixelLoader label="Reloading PixelMart" className="rounded-[6px] bg-paper px-10 py-8" />
      </div>
    )}
  </div>
);

// Site-wide behaviour: a loader between pages, the home reload, the light that follows the pointer on cards,
// and a second try for images that did not load.
const NavigationEffects = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [reload, setReload] = useState({ key: 0, phase: "idle" });
  const reloading = useRef(false);

  // The trip ends by itself once the address has changed
  const travelling = trip !== null && trip.from === pathname;

  useEffect(() => {
    const timers = [];

    const reloadHome = () => {
      if (reloading.current) return;
      reloading.current = true;
      setReload((state) => ({ ...state, phase: "covering" }));
      timers.push(
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: "instant" });
          router.refresh();
          setReload((state) => ({ ...state, key: state.key + 1 }));
        }, COVER_MS),
        setTimeout(() => setReload((state) => ({ ...state, phase: "clearing" })), COVER_MS + 550),
        setTimeout(() => {
          reloading.current = false;
          setReload((state) => ({ ...state, phase: "idle" }));
        }, COVER_MS + 1150),
      );
    };

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      const from = window.location.pathname;
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/")) return;

      if (url.pathname === from) {
        // The logo and the Home link reload the home page when you are already there
        if (from === "/" && !url.search && !url.hash) {
          event.preventDefault();
          reloadHome();
        }
        return;
      }
      const next = { from, overlay: !(isDashboard(from) && isDashboard(url.pathname)) };
      setTrip(next);
      timers.push(setTimeout(() => setTrip((current) => (current === next ? null : current)), GIVE_UP_MS));
    };

    const onPointerMove = (event) => {
      const card = event.target.closest?.(".spot");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    };

    const onImageError = (event) => event.target instanceof HTMLImageElement && retryImage(event.target);
    const onImageLoad = (event) => event.target instanceof HTMLImageElement && delete event.target.dataset.failed;
    [...document.images].filter((image) => image.complete && image.currentSrc && !image.naturalWidth).forEach(retryImage);

    document.addEventListener("error", onImageError, true);
    document.addEventListener("load", onImageLoad, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      document.removeEventListener("error", onImageError, true);
      document.removeEventListener("load", onImageLoad, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointermove", onPointerMove);
      timers.forEach(clearTimeout);
      reloading.current = false;
    };
  }, [router]);

  return (
    <>
      <Fragment key={reload.key}>{children}</Fragment>

      <AnimatePresence>
        {travelling && (
          <motion.div key="bar" className="fixed inset-x-0 top-0 z-[60] h-[3px]" exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }} aria-hidden="true">
            <div className="h-full origin-left animate-[nav-progress_4s_var(--ease-out)_forwards] bg-lime" />
          </motion.div>
        )}
        {travelling && trip.overlay && (
          <motion.div
            key="overlay"
            className="fixed inset-0 z-[35] flex items-center justify-center bg-paper/85 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.12 } }}
            exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.2 } }}
          >
            <PixelLoader />
          </motion.div>
        )}
      </AnimatePresence>

      {reload.phase !== "idle" && <ReloadCover clearing={reload.phase === "clearing"} />}
    </>
  );
};

export default NavigationEffects;
