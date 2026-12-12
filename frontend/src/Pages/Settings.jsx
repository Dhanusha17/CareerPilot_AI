import { useState } from "react";
import useAuth from "../hooks/useAuth";
import api from "../services/api";
import { Link } from "react-router-dom";
export default function Settings() {
  const {user, token, logout} = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { await api.post("/users/password", {current_password:current,new_password:next}, {headers:{Authorization:`Bearer ${token}`}}); setCurrent("");setNext("");setMessage("Password updated. Sign out and sign in again."); }
    catch(e) {setMessage(typeof e.response?.data?.detail === "string" ? e.response.data.detail : "Password change failed");} finally {setBusy(false);}
  }
  return <div className="p-6 text-white space-y-5"><h1 className="text-3xl font-bold">My Settings</h1><p>{user?.email} · {user?.role}</p><Link className="text-blue-400" to="/profile">Edit profile</Link><form onSubmit={submit} className="max-w-lg space-y-4 bg-slate-900 p-5 rounded-xl"><h2>Change password</h2><label className="block">Current password<input className="block w-full bg-slate-800 p-3" type="password" autoComplete="current-password" required value={current} onChange={e=>setCurrent(e.target.value)}/></label><label className="block">New password (12+ characters)<input className="block w-full bg-slate-800 p-3" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={next} onChange={e=>setNext(e.target.value)}/></label><button disabled={busy} className="bg-blue-600 p-3 rounded">Update password</button><p role="status">{message}</p></form><button onClick={logout} className="bg-slate-700 p-3 rounded">Sign out</button></div>;
}
