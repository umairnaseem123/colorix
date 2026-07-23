import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ArrowRight, Building2, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, ScanLine, User } from "lucide-react";
import toast from "react-hot-toast";

const RegisterPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", millName: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const update = (event) => setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  const handleRegister = async (event) => {
    event.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try { await register(formData); toast.success("Workspace created successfully"); navigate("/"); }
    catch (error) { toast.error(error.response?.data?.error || "Could not create your workspace"); }
    finally { setLoading(false); }
  };
  const Field = ({ label, icon: Icon, ...props }) => <div><label className="mb-2 block text-sm font-bold text-slate-700">{label}</label><div className="relative"><Icon className="absolute left-3.5 top-3.5 text-slate-400" size={18} /><input required {...props} onChange={update} value={formData[props.name]} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /></div></div>;
  return (
    <main className="min-h-screen bg-slate-950 p-3 sm:p-5"><div className="grid min-h-[calc(100vh-24px)] overflow-hidden rounded-[28px] bg-white lg:grid-cols-[.9fr_1.1fr] sm:min-h-[calc(100vh-40px)]">
      <section className="hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-10 text-white lg:flex lg:flex-col"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg font-black text-blue-700">C</div><span className="text-xl font-extrabold">ColorIX</span></div><div className="my-auto max-w-md"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300"><ScanLine size={27} /></div><h1 className="text-4xl font-black leading-tight">Build a sharper quality operation.</h1><p className="mt-5 leading-7 text-slate-300">Set up your mill workspace and start bringing every inspection into one clear view.</p><ul className="mt-9 space-y-4 text-sm text-slate-200">{["AI-assisted fabric inspections", "Batch-level quality history", "Actionable defect reporting"].map((item) => <li className="flex items-center gap-3" key={item}><CheckCircle2 size={18} className="text-emerald-400" />{item}</li>)}</ul></div><p className="text-xs text-slate-500">ColorIX Vision Platform · v1.0</p></section>
      <section className="flex items-center justify-center bg-slate-50 p-6 sm:p-10"><div className="w-full max-w-lg"><Link to="/login" className="mb-9 flex items-center gap-2 text-lg font-extrabold text-slate-900 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm text-white">C</span> ColorIX</Link><div className="mb-7"><p className="text-sm font-bold text-blue-700">GET STARTED</p><h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Create your workspace</h2><p className="mt-3 text-sm text-slate-500">A few details and your quality command center is ready.</p></div><form onSubmit={handleRegister} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8"><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" icon={User} name="name" placeholder="Umair Nasim" /><Field label="Mill name" icon={Building2} name="millName" placeholder="Karachi Mills" /></div><Field label="Work email" icon={Mail} name="email" type="email" placeholder="you@mill.com" /><div><label className="mb-2 block text-sm font-bold text-slate-700">Password</label><div className="relative"><LockKeyhole className="absolute left-3.5 top-3.5 text-slate-400" size={18} /><input required name="password" type={showPassword ? "text" : "password"} value={formData.password} onChange={update} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-400">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div><Field label="Confirm password" icon={LockKeyhole} name="confirmPassword" type={showPassword ? "text" : "password"} placeholder="Repeat your password" /><button type="submit" disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60">{loading ? "Creating workspace…" : "Create workspace"}<ArrowRight size={18} /></button></form><p className="mt-7 text-center text-sm text-slate-500">Already have a workspace? <Link to="/login" className="font-bold text-blue-700">Sign in</Link></p></div></section>
    </div></main>
  );
};

export default RegisterPage;
