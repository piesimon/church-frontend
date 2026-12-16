"use client";
import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { getMembers, saveMembers, makeId, type Member } from "../lib/storage";

const blank = {name:"",email:"",phone:"",ministry:"General",status:"Active"};
export default function MembersPage(){
 const [items,setItems]=useState<Member[]>([]); const [query,setQuery]=useState(""); const [form,setForm]=useState(blank); const [show,setShow]=useState(false);
 useEffect(()=>setItems(getMembers()),[]);
 function persist(next:Member[]){setItems(next);saveMembers(next);}
 const filtered=useMemo(()=>items.filter(m=>`${m.name} ${m.email} ${m.phone}`.toLowerCase().includes(query.toLowerCase())),[items,query]);
 function add(e:React.FormEvent){e.preventDefault();persist([...items,{...form,id:makeId(),joined:new Date().toISOString().slice(0,10)}]);setForm(blank);setShow(false);}
 function remove(id:string){if(confirm("Delete this member record?"))persist(items.filter(m=>m.id!==id));}
 return <AppShell title="Members"><div className="page-heading"><div><div className="eyebrow">PEOPLE</div><h1>Church members</h1><div className="muted">Register and manage your church community.</div></div><button className="btn" onClick={()=>setShow(!show)}>＋ Add member</button></div>
 {show&&<form className="panel" onSubmit={add} style={{marginBottom:18}}><h2>New member</h2><div className="form-grid">
 {([["name","Full name"],["email","Email address"],["phone","Phone number"]] as const).map(([k,l])=><label className="form-field" key={k}>{l}<input required={k==="name"} type={k==="email"?"email":"text"} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}
 <label className="form-field">Ministry<select value={form.ministry} onChange={e=>setForm({...form,ministry:e.target.value})}>{["General","Choir","Youth","Children","Ushering","Prayer","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="form-field">Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Inactive</option></select></label>
 </div><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setShow(false)}>Cancel</button><button className="btn">Save member</button></div></form>}
 <div className="panel"><div className="toolbar"><input className="field" placeholder="Search members..." value={query} onChange={e=>setQuery(e.target.value)}/><span className="muted" style={{alignSelf:"center"}}>{filtered.length} member(s)</span></div><div className="table-wrap"><table><thead><tr><th>Name</th><th>Contact</th><th>Ministry</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(m=><tr key={m.id}><td><div className="person"><span className="avatar">{m.name.slice(0,1).toUpperCase()}</span>{m.name}</div></td><td>{m.email}<br/>{m.phone}</td><td>{m.ministry}</td><td>{m.joined}</td><td><span className={`badge ${m.status==="Active"?"":"inactive"}`}>{m.status}</span></td><td><button className="btn danger small" onClick={()=>remove(m.id)}>Delete</button></td></tr>)}</tbody></table>{!filtered.length&&<div className="empty">No members found. Add a member to get started.</div>}</div></div>
 </AppShell>;
}
