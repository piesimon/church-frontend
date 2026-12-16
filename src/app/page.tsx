"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "./components/AppShell";
import { getMembers, getContributions, getEvents, type Member, type Contribution, type ChurchEvent } from "./lib/storage";

export default function DashboardPage() {
  const [members,setMembers]=useState<Member[]>([]); const [contributions,setContributions]=useState<Contribution[]>([]); const [events,setEvents]=useState<ChurchEvent[]>([]);
  useEffect(()=>{setMembers(getMembers());setContributions(getContributions());setEvents(getEvents());},[]);
  const total=contributions.reduce((s,c)=>s+Number(c.amount||0),0);
  const money=new Intl.NumberFormat("en-RW",{style:"currency",currency:"RWF",maximumFractionDigits:0});
  return <AppShell title="Dashboard">
    <div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Welcome back, Administrator</h1><div className="muted">Here is what is happening in your church today.</div></div><Link className="btn" href="/members">＋ Add member</Link></div>
    <div className="stats">
      <div className="stat"><div className="stat-top">Total members <span className="stat-icon">♙</span></div><strong>{members.length}</strong><small>Registered members</small></div>
      <div className="stat"><div className="stat-top">Contributions <span className="stat-icon">＄</span></div><strong>{money.format(total)}</strong><small>Recorded total</small></div>
      <div className="stat"><div className="stat-top">Upcoming events <span className="stat-icon">▦</span></div><strong>{events.filter(e=>e.date>=new Date().toISOString().slice(0,10)).length}</strong><small>Scheduled activities</small></div>
      <div className="stat"><div className="stat-top">Transactions <span className="stat-icon">↗</span></div><strong>{contributions.length}</strong><small>Contribution records</small></div>
    </div>
    <div className="grid-2">
      <section className="panel"><h2>Recent members</h2><div className="table-wrap"><table><thead><tr><th>Member</th><th>Ministry</th><th>Status</th></tr></thead><tbody>{members.slice(-5).reverse().map(m=><tr key={m.id}><td><div className="person"><span className="avatar">{m.name.slice(0,1).toUpperCase()}</span>{m.name}</div></td><td>{m.ministry}</td><td><span className="badge">{m.status}</span></td></tr>)}</tbody></table>{!members.length&&<div className="empty">No members yet. <Link href="/members">Add your first member →</Link></div>}</div></section>
      <section className="panel"><h2>Upcoming events</h2>{events.filter(e=>e.date>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5).map(e=><div key={e.id} style={{padding:"12px 0",borderBottom:"1px solid #f0f2f6"}}><div style={{fontWeight:700,fontSize:13}}>{e.title}</div><div className="muted" style={{marginTop:5}}>{e.date} · {e.time} · {e.location}</div></div>)}{!events.length&&<div className="empty">No events scheduled yet. <Link href="/events">Create an event →</Link></div>}</section>
    </div>
    <div style={{marginTop:18}} className="panel"><h2>Quick actions</h2><div className="toolbar" style={{marginBottom:0}}><Link className="btn" href="/members">＋ Register member</Link><Link className="btn secondary" href="/contributions">＋ Record contribution</Link><Link className="btn secondary" href="/events">＋ Create event</Link></div></div>
  </AppShell>;
}
