"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
export default function LoginPage(){
 const [email,setEmail]=useState("admin@gracechurch.org");const [password,setPassword]=useState("");const [error,setError]=useState("");const router=useRouter();
 function submit(e:React.FormEvent){e.preventDefault();if(!email.trim()||!password.trim()){setError("Enter an email and password to continue.");return;}localStorage.setItem("church_demo_user",email);router.push("/");}
 return <main className="login-page"><form className="login-card" onSubmit={submit}><div className="brand" style={{color:"#17243a",padding:0}}><span className="brand-mark">✦</span><span>Grace Church<br/><small style={{fontSize:10,fontWeight:400,color:"#8792a3"}}>MANAGEMENT PORTAL</small></span></div><h1>Welcome back</h1><p>Sign in to manage your church community.</p><label className="form-field">Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="form-field">Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<div className="notice">{error}</div>}<button className="btn" style={{width:"100%",marginTop:20}}>Sign in</button><div className="notice">Demo login only: any non-empty email and password will enter the prototype. This is not secure authentication.</div></form></main>;
}
