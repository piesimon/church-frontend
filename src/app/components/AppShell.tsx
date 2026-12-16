"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

const links = [
  ["/", "⌂", "Dashboard"], ["/members", "♙", "Members"],
  ["/contributions", "＄", "Contributions"], ["/events", "▦", "Events"],
];
export default function AppShell({ children, title }: { children: ReactNode; title: string }) {
  const path = usePathname(); const router = useRouter();
  function logout() { localStorage.removeItem("church_demo_user"); router.push("/login"); }
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">✦</span><span>Grace Church<br/><small style={{fontSize:10,fontWeight:400,color:"#9eacc1"}}>MANAGEMENT PORTAL</small></span></div>
      <div><div className="nav-label">Workspace</div><nav className="nav">{links.map(([href,icon,label]) => <Link key={href} href={href} className={(path===href || (href!=="/" && path.startsWith(href))) ? "active" : ""}><span>{icon}</span>{label}</Link>)}</nav></div>
      <div className="side-foot">Grace Church Management<br/>Demo version · Local browser storage</div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="top-title">{title}</div><div className="user-chip"><span className="avatar">A</span><span>Administrator</span><button className="btn secondary small" onClick={logout}>Sign out</button></div></header>
      <div className="content">{children}</div>
    </main>
  </div>;
}
