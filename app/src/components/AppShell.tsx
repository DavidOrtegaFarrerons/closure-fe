import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { LoopRing } from "./LoopRing";

const NAV = [
  { to: "/", label: "Now" },
  { to: "/paths", label: "Paths" },
  { to: "/vault", label: "Vault" },
  { to: "/settings", label: "Settings" },
];

function isActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname.startsWith(to);
}

function PathsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20">
      <path d="M4 16 C4 10 8 9 10 6 C12 9 16 10 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function VaultIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="10" cy="10" r="2.6" fill="currentColor" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20">
      <circle cx="10" cy="10" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 2.5 V5 M10 15 V17.5 M2.5 10 H5 M15 10 H17.5 M4.7 4.7 L6.5 6.5 M13.5 13.5 L15.3 15.3 M15.3 4.7 L13.5 6.5 M6.5 13.5 L4.7 15.3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppShell({ children, bare }: { children: ReactNode; bare?: boolean }) {
  const { pathname } = useLocation();

  if (bare) return <>{children}</>;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="app-header">
        <Link to="/" className="app-header-brand">
          <LoopRing size={20} status="open" progress={0.5} warmth={1} />
          <span>Closure</span>
        </Link>
        <nav className="app-nav">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={isActive(pathname, n.to) ? "active" : ""}>
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main style={{ flex: 1 }}>{children}</main>
      <nav className="mobile-tabbar">
        <Link to="/" className={isActive(pathname, "/") ? "active" : ""}>
          <LoopRing size={20} status="open" progress={0.5} warmth={1} />
          Now
        </Link>
        <Link to="/paths" className={isActive(pathname, "/paths") ? "active" : ""}>
          <PathsIcon />
          Paths
        </Link>
        <Link to="/vault" className={isActive(pathname, "/vault") ? "active" : ""}>
          <VaultIcon />
          Vault
        </Link>
        <Link to="/settings" className={isActive(pathname, "/settings") ? "active" : ""}>
          <SettingsIcon />
          Settings
        </Link>
      </nav>
    </div>
  );
}
