"use client";
import { useEffect,useState } from "react";
import AppShell from "../components/AppShell";
import {getEvents,saveEvents,makeId,type ChurchEvent} from "../lib/storage";
const blank={title:"",date:"",time:"",location:"",description:""};
export default function EventsPage(){
 const [items,setItems]=useState<ChurchEvent[]>([]);const [form,setForm]=useState(blank);const [show,setShow]=useState(false);
 useEffect(()=>setItems(getEvents()),[]);
 function persist(v:ChurchEvent[]){setItems(v);saveEvents(v);}
 function add(e:React.FormEvent){e.preventDefault();persist([...items,{...form,id:makeId()}]);setForm(blank);setShow(false);}
 function remove(id:string){if(confirm("Delete this event?"))persist(items.filter(x=>x.id!==id));}
 return <AppShell title="Events"><div className="page-heading"><div><div className="eyebrow">CALENDAR</div><h1>Church events</h1><div className="muted">Plan services, meetings, and church activities.</div></div><button className="btn" onClick={()=>setShow(!show)}>＋ Create event</button></div>
 {show&&<form className="panel" onSubmit={add} style={{marginBottom:18}}><h2>New event</h2><div className="form-grid"><label className="form-field">Event title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label className="form-field">Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label className="form-field">Time<input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label><label className="form-field">Location<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label className="form-field" style={{gridColumn:"1/-1"}}>Description<textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label></div><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setShow(false)}>Cancel</button><button className="btn">Save event</button></div></form>}
 <div className="panel"><div className="table-wrap"><table><thead><tr><th>Event</th><th>Date</th><th>Time</th><th>Location</th><th>Description</th><th>Action</th></tr></thead><tbody>{[...items].sort((a,b)=>a.date.localeCompare(b.date)).map(e=><tr key={e.id}><td><strong>{e.title}</strong></td><td>{e.date}</td><td>{e.time||"—"}</td><td>{e.location||"—"}</td><td>{e.description||"—"}</td><td><button className="btn danger small" onClick={()=>remove(e.id)}>Delete</button></td></tr>)}</tbody></table>{!items.length&&<div className="empty">No events yet. Create your first event.</div>}</div></div>
 </AppShell>;
}
