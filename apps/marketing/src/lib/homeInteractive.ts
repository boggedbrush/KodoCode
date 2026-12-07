import {
  detectDesktopPlatform,
  fetchLatestRelease,
  LATEST_RELEASE_URL,
  pickDefaultReleaseAsset,
  type DesktopPlatform,
} from "./releases";

const PLATFORM_LABELS: Readonly<Record<DesktopPlatform, string>> = {
  mac: "Download for macOS",
  win: "Download for Windows",
  linux: "Download for Linux",
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initCursorSpotlights() {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-spotlight]"));
  for (const el of targets) {
    let frame: number | undefined;
    let lastX = 0;
    let lastY = 0;
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      lastX = event.clientX - rect.left;
      lastY = event.clientY - rect.top;
      frame ??= requestAnimationFrame(() => {
        frame = undefined;
        el.style.setProperty("--mx", `${lastX.toFixed(1)}px`);
        el.style.setProperty("--my", `${lastY.toFixed(1)}px`);
      });
    });
  }
}

function initScrollRevealAndTilt() {
  const reveals = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
  const shell = document.getElementById("kodo-app-shell");

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    reveals.forEach((el) => el.classList.add("is-in"));
    shell?.style.setProperty("--tilt-x", "0deg");
    shell?.style.setProperty("--tilt-s", "1");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
  );
  reveals.forEach((el) => observer.observe(el));

  if (shell) {
    let frame: number | undefined;
    const syncTilt = () => {
      frame = undefined;
      const rect = shell.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.62)));
      const tiltX = (1 - progress) * 6.5;
      const scale = 0.975 + progress * 0.025;
      shell.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
      shell.style.setProperty("--tilt-s", scale.toFixed(4));
    };
    const schedule = () => {
      frame ??= requestAnimationFrame(syncTilt);
    };
    syncTilt();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }
}

function initHarnessesFloatMotion() {
  const stage = document.getElementById("harnesses-float-stage");
  const field = stage?.querySelector<HTMLElement>(".harnesses-float-field");

  if (!stage || !field || typeof IntersectionObserver === "undefined") return;

  const marks = Array.from(field.querySelectorAll<HTMLElement>(".hero-float-mark"));
  const visible = new Set<Element>();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  let pointerFrame: number | undefined;
  let pointer: { x: number; y: number } | null = null;

  const canMove = (element: Element) =>
    visible.has(element) && document.visibilityState === "visible" && !reducedMotion.matches;
  const canParallax = () => finePointer.matches && marks.some(canMove);

  function resetPointer() {
    if (pointerFrame !== undefined) cancelAnimationFrame(pointerFrame);
    pointerFrame = undefined;
    pointer = null;
    field?.style.setProperty("--px", "0px");
    field?.style.setProperty("--py", "0px");
  }

  function update() {
    for (const element of marks) {
      element.style.setProperty("--home-motion-state", canMove(element) ? "running" : "paused");
    }
    const parallax = canParallax();
    field?.style.setProperty("--parallax-duration", parallax ? "0.7s" : "0s");
    if (!parallax) resetPointer();
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  });
  for (const element of marks) observer.observe(element);

  stage.addEventListener("pointermove", (event) => {
    if (!canParallax()) return;
    pointer = { x: event.clientX, y: event.clientY };
    pointerFrame ??= requestAnimationFrame(() => {
      pointerFrame = undefined;
      if (!pointer || !canParallax()) return;
      const bounds = stage.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;
      field.style.setProperty(
        "--px",
        `${(((pointer.x - bounds.left) / bounds.width - 0.5) * 34).toFixed(1)}px`,
      );
      field.style.setProperty(
        "--py",
        `${(((pointer.y - bounds.top) / bounds.height - 0.5) * 26).toFixed(1)}px`,
      );
    });
  });

  stage.addEventListener("pointerleave", resetPointer);
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", update);
  finePointer.addEventListener("change", update);
  update();
}

function initMarkupCounter() {
  const counter = document.querySelector<HTMLElement>("[data-markup-counter]");
  if (!counter) return;

  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    counter.textContent = "$0";
    counter.classList.add("is-zero");
    return;
  }

  let played = false;
  const startValue = 200;
  const durationMs = 950;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || played) continue;
        played = true;
        observer.unobserve(entry.target);

        const startTime = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - startTime) / durationMs);
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          const current = Math.max(0, Math.round(startValue * (1 - eased)));
          counter.textContent = `$${current}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            counter.textContent = "$0";
            counter.classList.add("is-zero");
          }
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.35 },
  );

  observer.observe(counter);
}

async function initDownloadCtas() {
  const ctas = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-download-cta]"));
  const kbd = document.getElementById("pr-button-kbd");
  const platform = detectDesktopPlatform();

  if (platform) {
    document.documentElement.dataset.platform = platform;
    for (const cta of ctas) {
      const label = cta.querySelector<HTMLElement>("[data-download-label]");
      if (label) label.textContent = PLATFORM_LABELS[platform];
    }
    if (kbd && platform !== "mac") kbd.textContent = "Ctrl ⏎";
  }

  if (!platform || ctas.length === 0) return;

  try {
    const release = await fetchLatestRelease();
    const assetUrl = pickDefaultReleaseAsset(release.assets ?? [], platform);
    if (!assetUrl) return;
    for (const cta of ctas) {
      cta.href = assetUrl;
    }
  } catch {
    for (const cta of ctas) {
      cta.href = LATEST_RELEASE_URL;
    }
  }
}

export function initHomeInteractive() {
  initCursorSpotlights();
  initScrollRevealAndTilt();
  initHarnessesFloatMotion();
  initMarkupCounter();
  void initDownloadCtas();
}
