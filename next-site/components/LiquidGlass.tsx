"use client";

// A glass surface whose rim bends what is behind it, like the edge of a thick lens.
// The bending is an SVG displacement filter used as a backdrop-filter, which only
// Chromium renders; other browsers keep the plain blur from the .glass-panel class.
import { Fragment, useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";

const REFRACTIVE_INDEX = 1.5;
const PROFILE_SAMPLES = 128;

// Blue bends more than red in glass. `only` keeps that one colour channel of a filter result.
const CHANNELS = [
  { name: "red", bend: -1, only: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "green", bend: 0, only: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "blue", bend: 1, only: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
];

/** Sideways shift of a ray going through the rim: 1 at the outer edge, 0 where the glass turns flat. */
function rimProfile(): number[] {
  const shift: number[] = [];
  for (let i = 0; i < PROFILE_SAMPLES; i++) {
    const t = (i + 0.5) / PROFILE_SAMPLES;
    // Rounded (squircle) shoulder: steep at the edge, flat towards the middle.
    const height = Math.pow(1 - Math.pow(1 - t, 4), 0.25);
    const slope = Math.pow(1 - t, 3) / Math.pow(1 - Math.pow(1 - t, 4), 0.75);
    const incident = Math.atan(slope);
    const refracted = Math.asin(Math.sin(incident) / REFRACTIVE_INDEX);
    shift.push((0.35 + height) * Math.tan(incident - refracted));
  }
  const max = Math.max(...shift);
  return shift.map((s) => s / max);
}

/** Displacement map for a rounded rectangle: red is the x shift, green the y shift, 128 means none. */
function displacementMap(width: number, height: number, radius: number, bezel: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(width, height);
  const profile = rimProfile();
  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(radius, halfW, halfH);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW;
      const py = y + 0.5 - halfH;
      const qx = Math.abs(px) - (halfW - r);
      const qy = Math.abs(py) - (halfH - r);

      // Distance to the edge (negative inside) and the outward direction at this point.
      let dist: number;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        dist = len - r;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        dist = qx - r;
        nx = Math.sign(px);
      } else {
        dist = qy - r;
        ny = Math.sign(py);
      }

      const inside = -dist;
      const amount = inside > 0 && inside < bezel ? profile[Math.floor((inside / bezel) * PROFILE_SAMPLES)] : 0;
      // The rim shows what lies further in, so each pixel samples towards the middle.
      const i = (y * width + x) * 4;
      image.data[i] = 128 - nx * amount * 127;
      image.data[i + 1] = 128 - ny * amount * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

function canRefract(): boolean {
  const ua = navigator.userAgent;
  const chromium = /Chrome\//.test(ua) && !/Firefox\//.test(ua);
  return chromium && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
}

type Lens = { width: number; height: number; map: string };

/** How close the pointer has to come, in px, before the glass starts to catch its light. */
const POINTER_REACH = 140;

/** A burst of light spreading from where the glass was pressed. */
type Ripple = { id: number; x: number; y: number; size: number };

export default function LiquidGlass({
  children,
  className = "",
  bezel = 16,
  depth = 20,
  blur = 3,
  dispersion = 0.25,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  /** Width of the curved rim, in px. */
  bezel?: number;
  /** Largest shift at the very edge, in px. */
  depth?: number;
  /** Blur of what is seen through the glass, in px. */
  blur?: number;
  /** How much further blue bends than red, as a share of depth. Gives the rim its faint colour fringe. */
  dispersion?: number;
  /** Lets the highlight follow the pointer and light spread from where the glass is pressed. */
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const filterId = `lens-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [lens, setLens] = useState<Lens | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRefract()) return;
    const measure = () => {
      const width = Math.ceil(el.offsetWidth);
      const height = Math.ceil(el.offsetHeight);
      if (!width || !height) return;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      setLens((old) =>
        old && old.width === width && old.height === height ? old : { width, height, map: displacementMap(width, height, radius, bezel) }
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [bezel]);

  // The highlight follows the pointer. Its position and strength go straight into
  // CSS variables, so moving the mouse never re-renders the component.
  useEffect(() => {
    const el = ref.current;
    if (!el || !interactive) return;
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    let lit = false;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const outsideX = Math.max(box.left - pointer.x, 0, pointer.x - box.right);
      const outsideY = Math.max(box.top - pointer.y, 0, pointer.y - box.bottom);
      const near = Math.max(0, 1 - Math.hypot(outsideX, outsideY) / POINTER_REACH);
      if (!near && !lit) return;
      lit = near > 0;
      el.style.setProperty("--px", `${pointer.x - box.left}px`);
      el.style.setProperty("--py", `${pointer.y - box.top}px`);
      el.style.setProperty("--near", near.toFixed(3));
    };
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => {
      lit = false;
      el.style.setProperty("--near", "0");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [interactive]);

  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRipple = useRef(0);
  const press = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    // Wide enough to reach the far end of the glass from wherever it was pressed.
    const size = 2 * Math.max(x, box.width - x) + box.height;
    setRipples((old) => [...old, { id: nextRipple.current++, x, y, size }]);
  };

  const backdrop = lens ? `url(#${filterId})` : undefined;

  return (
    <div
      ref={ref}
      className={`glass-panel${interactive ? " interactive" : ""} ${className}`}
      style={backdrop ? { backdropFilter: backdrop, WebkitBackdropFilter: backdrop } : undefined}
      onPointerDown={interactive ? press : undefined}
    >
      {interactive && (
        <span className="glass-fx" aria-hidden="true">
          <span className="glass-sheen" />
          {ripples.map((r) => (
            <span
              key={r.id}
              className="glass-ripple"
              style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
              onAnimationEnd={() => setRipples((old) => old.filter((o) => o.id !== r.id))}
            />
          ))}
        </span>
      )}
      {lens && (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter
            id={filterId}
            x="0"
            y="0"
            width={lens.width}
            height={lens.height}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            <feImage href={lens.map} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="map" />
            {/* Bend red, green and blue by slightly different amounts, then put them back together. */}
            {CHANNELS.map((c) => (
              <Fragment key={c.name}>
                <feDisplacementMap in="soft" in2="map" scale={depth * 2 * (1 + c.bend * dispersion)} xChannelSelector="R" yChannelSelector="G" />
                <feColorMatrix type="matrix" values={c.only} result={c.name} />
              </Fragment>
            ))}
            <feBlend in="red" in2="green" mode="screen" />
            <feBlend in2="blue" mode="screen" />
            <feColorMatrix type="saturate" values="1.7" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
