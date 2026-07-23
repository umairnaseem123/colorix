import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back to ColorIX");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.error || "Could not sign in. Check your details.");
    } finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-3 sm:p-5">
      <div className="grid min-h-[calc(100vh-24px)] overflow-hidden rounded-[28px] bg-white lg:grid-cols-[1.05fr_.95fr] sm:min-h-[calc(100vh-40px)]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950 p-10 text-white lg:flex lg:flex-col">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="relative flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg font-black text-blue-700 shadow-xl">C</div><span className="text-xl font-extrabold tracking-tight">ColorIX</span></div>
          <div className="relative my-auto max-w-lg">
            <div className="mb-6 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-blue-100"><Sparkles size={14} /> TEXTILE INTELLIGENCE PLATFORM</div>
            <h1 className="text-5xl font-black leading-[1.08] tracking-tight">See quality issues before they become waste.</h1>
            <p className="mt-6 max-w-md text-base leading-7 text-blue-100">A single workspace for fabric inspection, AI defect detection, and quality intelligence across every batch.</p>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {[{ value: "AI", label: "Vision inspection" }, { value: "Live", label: "Batch reporting" }, { value: "24/7", label: "Quality tracking" }].map((item) => <div key={item.label} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"><p className="text-lg font-black">{item.value}</p><p className="mt-1 text-xs leading-4 text-blue-100">{item.label}</p></div>)}
            </div>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-blue-200"><ShieldCheck size={16} /> Secure inspection data for your mill</div>
        </section>

        <section className="flex min-h-full items-center justify-center bg-slate-50 p-6 sm:p-10">
          <div className="w-full max-w-md">
            <Link to="/login" className="mb-12 flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm text-white">C</span> ColorIX</Link>
            <div className="mb-8"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-700"><ScanLine size={21} /></div><p className="text-sm font-bold text-blue-700">WELCOME BACK</p><h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Sign in to your workspace</h2><p className="mt-3 text-sm leading-6 text-slate-500">Monitor fabric quality, manage batches, and review AI inspection results.</p></div>
            <form onSubmit={handleLogin} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
              <div><label className="mb-2 block text-sm font-bold text-slate-700">Work email</label><div className="relative"><Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@mill.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /></div></div>
              <div><div className="mb-2 flex items-center justify-between"><label className="text-sm font-bold text-slate-700">Password</label><span className="text-xs font-medium text-slate-400">Minimum 8 characters</span></div><div className="relative"><LockKeyhole className="absolute left-3.5 top-3.5 text-slate-400" size={18} /><input required type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-700" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
              <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60">{loading ? "Signing in…" : "Sign in to ColorIX"}<ArrowRight size={18} /></button>
            </form>
            <p className="mt-7 text-center text-sm text-slate-500">New to ColorIX? <Link to="/register" className="font-bold text-blue-700 hover:text-blue-800">Create your workspace</Link></p>
            <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-slate-400"><CheckCircle2 size={14} className="text-emerald-500" /> Your inspection data stays private to your account</p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
