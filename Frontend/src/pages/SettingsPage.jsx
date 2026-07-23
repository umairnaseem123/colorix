import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";
import { User, Building2, Bell, LogOut, Save } from "lucide-react";

const Toggle = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
    <div className="pr-6">
      <p className="font-bold text-slate-900 text-sm">{label}</p>
      {description && (
        <p className="text-sm text-slate-500 mt-0.5">{description}</p>
      )}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`shrink-0 w-11 h-6 rounded-full transition-colors relative ${
        checked ? "bg-blue-600" : "bg-slate-300"
      }`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  </div>
);

const SettingsPage = () => {
  const { user, logout, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "Test User");
  const [email, setEmail] = useState(user?.email || "devumar@gmail.com");
  const [millName, setMillName] = useState(user?.millName || "");
  const [millLocation, setMillLocation] = useState("");

  const [notifyDefects, setNotifyDefects] = useState(true);
  const [notifyBatchComplete, setNotifyBatchComplete] = useState(true);
  const [notifyWeeklyReport, setNotifyWeeklyReport] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out!");
    navigate("/login");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name, email, millName, millLocation });
      toast.success("Settings saved!");
    } catch { toast.error("Could not save settings"); }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-1">
          Manage your account, mill details, and notification preferences
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <User size={18} className="text-blue-600" />
            <h2 className="font-black text-slate-900">Profile</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>

        {/* Mill details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <Building2 size={18} className="text-blue-600" />
            <h2 className="font-black text-slate-900">Mill Details</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Mill Name
              </label>
              <input
                type="text"
                value={millName}
                onChange={(e) => setMillName(e.target.value)}
                placeholder="e.g. Sindh Textile Mills"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={millLocation}
                onChange={(e) => setMillLocation(e.target.value)}
                placeholder="e.g. Karachi, Sindh"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <Bell size={18} className="text-blue-600" />
            <h2 className="font-black text-slate-900">Notifications</h2>
          </div>
          <div className="divide-y divide-slate-100">
            <Toggle
              checked={notifyDefects}
              onChange={setNotifyDefects}
              label="Defect alerts"
              description="Get notified as soon as a defect is detected in a batch"
            />
            <Toggle
              checked={notifyBatchComplete}
              onChange={setNotifyBatchComplete}
              label="Batch completion"
              description="Get notified when a batch finishes processing"
            />
            <Toggle
              checked={notifyWeeklyReport}
              onChange={setNotifyWeeklyReport}
              label="Weekly summary report"
              description="Receive a quality summary every Monday morning"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleLogout}
            className="bg-red-50 text-red-600 hover:bg-red-100 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>

          <button
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
