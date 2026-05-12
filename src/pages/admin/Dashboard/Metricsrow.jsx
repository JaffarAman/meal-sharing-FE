import { Store, Bike, Users, Loader2 } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";

const badgeStyles = {
  green:  { background: "#ecfdf5", color: "#16a34a" },
  orange: { background: "#fff3e0", color: "#FF8C00" },
  gray:   { background: "#e3e9ed", color: "#575c5f" },
};

const MetricCard = ({ icon: Icon, label, value, badge, badgeColor }) => (
  <div
    className="p-6 rounded-3xl flex flex-col gap-2 relative overflow-hidden group"
    style={{
      background: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(30px)",
      WebkitBackdropFilter: "blur(30px)",
      border: "1.5px solid rgba(255,255,255,0.75)",
      boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
    }}
  >
    <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 pointer-events-none">
      <Icon size={120} />
    </div>
    <div className="flex justify-between items-start relative z-10">
      <div
        className="p-2 rounded-xl"
        style={{ background: "rgba(255,140,0,0.1)", color: "#FF8C00" }}
      >
        <Icon size={20} />
      </div>
      <span
        className="text-xs font-bold px-2 py-1 rounded-lg"
        style={badgeStyles[badgeColor]}
      >
        {badge}
      </span>
    </div>
    <p className="text-sm font-medium mt-4 relative z-10" style={{ color: "#575c5f" }}>
      {label}
    </p>
    <h3 className="text-3xl font-extrabold tracking-tight relative z-10">{value}</h3>
  </div>
);

const MetricsRow = () => {
  const { backendUrl } = useContext(AppContext);
  const [counts, setCounts] = useState({
    donaters: 0,
    branches: 0,
    riders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        // Using Promise.all to fetch all concurrently
        const [donatersRes, branchesRes, ridersRes] = await Promise.all([
          axios.get(`${backendUrl}/api/auth/users?role=donor`),
          axios.get(`${backendUrl}/api/auth/users?role=branch`),
          axios.get(`${backendUrl}/api/auth/users?role=foodRider`)
        ]);

        setCounts({
          donaters: donatersRes.data.success ? donatersRes.data.users.length : 0,
          branches: branchesRes.data.success ? branchesRes.data.users.length : 0,
          riders: ridersRes.data.success ? ridersRes.data.users.length : 0
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [backendUrl]);

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center p-12">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  const metrics = [
    {
      icon: Users,
      label: "Total Donaters",
      value: counts.donaters.toString(),
      badge: "Active",
      badgeColor: "green",
    },
    {
      icon: Store,
      label: "Total Branches",
      value: counts.branches.toString(),
      badge: "Network",
      badgeColor: "orange",
    },
    {
      icon: Bike,
      label: "Active Riders",
      value: counts.riders.toString(),
      badge: "Fleet",
      badgeColor: "green",
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {metrics.map((m) => (
        <MetricCard key={m.label} {...m} />
      ))}
    </div>
  );
};

export default MetricsRow;