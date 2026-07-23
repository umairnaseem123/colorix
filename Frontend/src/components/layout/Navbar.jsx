import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { LogOut, Bell, Menu, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("Logged out!");
  };

  return (
    <nav className="glass-panel border-b border-slate-200/80 h-[72px] flex items-center px-4 sm:px-8">
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="text-gray-600 hover:text-gray-900 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center">
            <span className="text-white font-black text-sm">C</span>
          </div>
          <span className="font-extrabold tracking-tight text-slate-900 hidden sm:inline">
            ColorIX
          </span>
          <span className="hidden md:flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700"><Sparkles size={11} /> Vision AI</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Notifications"><Bell size={19} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 ring-2 ring-white" /></button>

          <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-gray-900">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-gray-600">
                {user?.millName || "Mill"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white hover:bg-slate-700 flex items-center gap-1 transition-colors"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
