import { useState } from "react";
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Snowflake,
  LogOut,
  Menu,
  X,
  HeartHandshake,
  User
} from "lucide-react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useContext, useEffect } from "react";
import { AppContext } from "../../../context/AppContext";
import { SocketContext } from "../../../context/SocketContext";
import { toast } from "react-hot-toast";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/donater" },
  { icon: PlusCircle, label: "Donate Food", path: "/donater/request" },
  { icon: History, label: "My Donations", path: "/donater/history" },
];

const DonorSideBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { socket } = useContext(SocketContext);
  const { logout } = useContext(AppContext);

  useEffect(() => {
    if (!socket) return;

    const handleAccepted = (data) => {
      toast.success(`Your donation "${data.foods?.[0]?.name || "Food"}" has been accepted!`, {
        duration: 5000,
        icon: '✅',
        style: { borderRadius: '12px', background: '#16a34a', color: '#fff', fontWeight: 'bold' }
      });
    };

    const handleRejected = (data) => {
      toast.error(`Your donation "${data.foods?.[0]?.name || "Food"}" was not accepted.`, {
        duration: 5000,
        icon: '❌',
        style: { borderRadius: '12px', background: '#dc2626', color: '#fff', fontWeight: 'bold' }
      });
    };

    const handleBranchChanged = (data) => {
      toast.loading(`Routing your request to another branch...`, {
        duration: 4000,
        style: { borderRadius: '12px', background: '#0f172a', color: '#fff', fontWeight: 'bold' }
      });
    };

    socket.on("request_accepted", handleAccepted);
    socket.on("request_rejected", handleRejected);
    socket.on("branch_changed", handleBranchChanged);

    return () => {
      socket.off("request_accepted", handleAccepted);
      socket.off("request_rejected", handleRejected);
      socket.off("branch_changed", handleBranchChanged);
    };
  }, [socket]);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleSignOut = async () => {
    await logout();
    navigate("/login");
  };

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
        className={`fixed left-0 top-0 h-screen w-64 z-50 flex flex-col p-4 gap-2 transition-transform duration-300 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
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
                Make a Difference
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
            const active = location.pathname === path || (path === "/donater" && location.pathname === "/donater/dashboard");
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
            )
          })}
        </nav>

        {/* Support Section */}
        <div className="px-4 py-6 rounded-xl bg-orange-50/50 border border-orange-100/50 mb-2 hidden lg:block">
          <div className="flex items-center gap-2 text-[#FF8C00] mb-2">
            <HeartHandshake size={18} />
            <span className="font-bold text-xs uppercase tracking-wider">Need Help?</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Contact our support if you face any issues with your donation.
          </p>
        </div>

        {/* Bottom Links */}
        <div className="px-2 py-4 flex flex-col gap-1">
          <Link
            to="/donater/profile"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-slate-500 hover:text-[#FF8C00] hover:bg-orange-50"
          >
            <User size={18} />
            <span>Profile</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-slate-500 hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-10">
        <div className="lg:ml-64 flex-1">
          <div className="pt-16 lg:pt-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorSideBar;

