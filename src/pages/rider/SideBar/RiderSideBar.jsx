import { useState, useContext } from "react";
import {
  LayoutDashboard,
  Bike,
  History,
  LogOut,
  Snowflake,
  Menu,
  X,
  Bell,
  User,
} from "lucide-react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../../../context/AppContext";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/rider" },
  { icon: Bike, label: "My Tasks", path: "/rider/tasks" },
  { icon: History, label: "History", path: "/rider/history" },
];

const RiderSideBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, userData } = useContext(AppContext);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <div className="flex min-h-screen bg-[#f3f7fa]" style={{ fontFamily: "Outfit, sans-serif" }}>
      {/* Mobile Top Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
            <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold text-slate-900 text-sm">Saylani Meal Sharing</span>
        </div>
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-xl bg-orange-50 text-[#FF8C00] transition-colors active:scale-95"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Aside */}
      <aside 
        className={`fixed left-0 top-0 h-screen w-64 z-50 flex flex-col p-4 gap-2 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: "rgba(248,250,252,0.88)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderRight: "1.5px solid rgba(226,232,240,0.4)",
        }}
      >
        <div className="mt-4 mb-6 px-4 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden">
               <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 leading-tight" style={{ fontSize: 14 }}>
                Saylani Meal Sharing
              </h2>
              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#94a3b8" }}>
                Logistics Partner
              </p>
            </div>
          </div>
        </div>

        <div className="lg:hidden flex items-center gap-3 px-4 mb-6 mt-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
            <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="font-bold text-slate-900">Saylani Menu</h2>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path || (path === "/rider" && location.pathname === "/rider/dashboard");
            return (
              <Link
                key={label}
                to={path}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300"
                style={{
                  color: active ? "#FF8C00" : "#575c5f",
                  background: active ? "white" : "transparent",
                  boxShadow: active ? "0 2px 8px rgba(0,0,0,0.07)" : "none",
                }}
              >
                <Icon size={18} strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Links */}
        <div className="px-2 py-4 flex flex-col gap-1">
          <Link
            to="/rider/profile"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-500 hover:text-[#FF8C00] hover:bg-orange-50"
          >
            <User size={16} />
            <span>Profile</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-500 hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-10">
        <div className="lg:ml-64 flex-1">
          {/* Header */}
          <header className="h-16 hidden lg:flex items-center justify-end px-8 gap-4">
             <button className="p-2 rounded-xl bg-white border border-gray-100 text-slate-500 hover:text-[#FF8C00] transition-all">
                <Bell size={20} />
             </button>
             <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">{userData?.name || "Rider"}</p>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-tighter">{userData?.role === 'foodRider' ? 'Gold Partner' : userData?.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-orange-100 border-2 border-white shadow-sm flex items-center justify-center text-[#FF8C00] font-bold">
                    {userData?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || "RN"}
                </div>
             </div>
          </header>

          <div className="pt-16 lg:pt-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiderSideBar;
