"use client";

// Floating navigation pill made of glass, with a refracting rim. The selection is
// a plain fill at rest and becomes a drop of glass while it slides to whatever the
// mouse is over: another link, or the theme button.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { MoonIcon, SunIcon } from "./Icons";
import LiquidGlass from "./LiquidGlass";

const LINKS = [
  { href: "/", label: "About" },
  { href: "/blog/", label: "Blog" },
  { href: "/papers/", label: "Papers" },
];

type Theme = "light" | "dark";

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as Theme) ?? "dark");
  }, []);
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };
  return [theme, toggle];
}

/** Name the drop uses for the theme button; the links use their href. */
const THEME_BUTTON = "theme";

/** How long the drop keeps its glass look after it starts to slide; matches the CSS transition. */
const SLIDE_MS = 460;

/** Where the drop sits inside the nav, and which way it last moved. */
type Drop = { left: number; right: number; move: "to-left" | "to-right" | "" };

export default function Nav() {
  const pathname = usePathname();
  const [theme, toggleTheme] = useTheme();
  const navRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const [moving, setMoving] = useState(false);
  const lastPlace = useRef<{ left: number; right: number } | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const target = hovered ?? LINKS.find((l) => isActive(l.href))?.href ?? null;

  // The drop follows a mouse, never a finger: a tap would leave it parked on whatever was tapped.
  const hover = (name: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHovered(name);
  };

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const place = () => {
      const link = target ? nav.querySelector<HTMLElement>(`[data-drop="${target}"]`) : null;
      if (!link) {
        lastPlace.current = null;
        return setDrop(null);
      }
      const left = link.offsetLeft;
      const right = nav.offsetWidth - left - link.offsetWidth;
      const old = lastPlace.current;
      if (old && old.left === left && old.right === right) return;
      lastPlace.current = { left, right };
      // No slide for the first placement; afterwards the leading edge goes first.
      setDrop({ left, right, move: !old ? "" : left > old.left ? "to-right" : "to-left" });
      if (old) {
        setMoving(true);
        window.clearTimeout(settleTimer.current);
        settleTimer.current = window.setTimeout(() => setMoving(false), SLIDE_MS);
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [target]);

  return (
    <header className="nav-wrap">
      <LiquidGlass className="nav-pill" bezel={18} depth={22} blur={3} interactive>
        <nav ref={navRef} className={`nav-items${drop ? " has-drop" : ""}`} aria-label="Main" onPointerLeave={() => setHovered(null)}>
          {drop && <span className={`nav-drop ${drop.move}${moving ? " moving" : ""}`} style={{ left: drop.left, right: drop.right }} />}
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} data-drop={l.href} className={isActive(l.href) ? "active" : undefined} onPointerEnter={hover(l.href)}>
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            className="theme-toggle"
            data-drop={THEME_BUTTON}
            onClick={toggleTheme}
            onPointerEnter={hover(THEME_BUTTON)}
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>
        </nav>
      </LiquidGlass>
    </header>
  );
}
