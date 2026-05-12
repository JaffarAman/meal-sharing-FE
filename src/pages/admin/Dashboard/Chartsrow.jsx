import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// ── DonationChart ─────────────────────────────────────────────────────────────
export const DonationChart = () => {
  const { backendUrl } = useContext(AppContext);
  const [active, setActive] = useState("Weekly");
  
  // Initialize with default values so Recharts always has data to render
  const [chartData, setChartData] = useState([
    { name: "Mon", Requests: 0 },
    { name: "Tue", Requests: 0 },
    { name: "Wed", Requests: 0 },
    { name: "Thu", Requests: 0 },
    { name: "Fri", Requests: 0 },
    { name: "Sat", Requests: 0 },
    { name: "Sun", Requests: 0 }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/request`);
        if (data.success && data.data && data.data.length > 0) {
          const requests = data.data;
          
          if (active === "Weekly") {
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            const counts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
            
            requests.forEach(req => {
              const d = new Date(req.createdAt);
              const dayIndex = d.getDay();
              const dayStr = dayIndex === 0 ? "Sun" : days[dayIndex - 1];
              counts[dayStr] += 1;
            });
            
            setChartData(days.map(d => ({ name: d, Requests: counts[d] })));
          } else {
            const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
            const counts = [0, 0, 0, 0];
            
            requests.forEach(req => {
              const d = new Date(req.createdAt);
              const date = d.getDate();
              if (date <= 7) counts[0]++;
              else if (date <= 14) counts[1]++;
              else if (date <= 21) counts[2]++;
              else counts[3]++;
            });
            
            setChartData(weeks.map((w, i) => ({ name: w, Requests: counts[i] })));
          }
        } else {
          // No data from API, set to all zeros depending on the active tab
          if (active === "Weekly") {
            setChartData(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => ({ name: d, Requests: 0 })));
          } else {
            setChartData(["Week 1", "Week 2", "Week 3", "Week 4"].map(d => ({ name: d, Requests: 0 })));
          }
        }
      } catch (error) {
        console.error("Error fetching donation chart data", error);
      }
    };
    fetchData();
  }, [backendUrl, active]);

  return (
    <div
      className="rounded-3xl p-6 flex flex-col"
      style={{
        gridColumn: "span 2",
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(30px)",
        WebkitBackdropFilter: "blur(30px)",
        border: "1.5px solid rgba(255,255,255,0.75)",
        boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
        minHeight: "350px"
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-lg font-bold">Donation Requests Activity</h4>
        <div className="flex gap-2">
          {["Weekly", "Monthly"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActive(tab)}
              className="px-3 py-1 text-xs font-bold rounded-lg transition-colors"
              style={{
                fontFamily: "Outfit, sans-serif",
                background:
                  active === tab
                    ? "rgba(255,140,0,0.1)"
                    : "transparent",
                color: active === tab ? "#FF8C00" : "#575c5f",
                border: "none",
                cursor: "pointer",
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, width: "100%", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FF8C00" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: "#575c5f" }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#575c5f" }} allowDecimals={false} />
              <Tooltip 
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                itemStyle={{ color: "#FF8C00", fontWeight: "bold" }}
              />
              <Area type="monotone" dataKey="Requests" stroke="#FF8C00" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ── RiderActivity ─────────────────────────────────────────────────────────────
export const RiderActivity = () => {
  const { backendUrl } = useContext(AppContext);
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchesRes, requestsRes] = await Promise.all([
          axios.get(`${backendUrl}/api/auth/users?role=branch`),
          axios.get(`${backendUrl}/api/request`)
        ]);

        if (branchesRes.data.success && requestsRes.data.success) {
          const branchesData = branchesRes.data.users || [];
          const requestsData = requestsRes.data.data || [];
          const totalRequests = requestsData.length;

          // Calculate activity for each branch based on their donation requests count
          const branchStats = branchesData.map((b) => {
            const branchRequestsCount = requestsData.filter(
              (req) => req.requestTo?.name === b.name
            ).length;
            
            const pct = totalRequests > 0 
              ? Math.round((branchRequestsCount / totalRequests) * 100) 
              : 0;

            return {
              label: b.name || "Unknown Branch",
              pct: pct,
              count: branchRequestsCount
            };
          });

          // Sort by donation volume (count) descending and show top 4
          const sorted = branchStats
            .sort((a, b) => b.count - a.count)
            .slice(0, 4);

          setBranches(sorted.length ? sorted : [{ label: "No branches yet", pct: 0 }]);
        }
      } catch (error) {
        console.error("Error fetching branch activity data", error);
      }
    };
    fetchData();
  }, [backendUrl]);

  return (
    <div
      className="rounded-3xl p-6"
      style={{
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(30px)",
        WebkitBackdropFilter: "blur(30px)",
        border: "1.5px solid rgba(255,255,255,0.75)",
        boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
      }}
    >
      <h4 className="text-lg font-bold mb-6">Branch Activity Network</h4>
      <div className="flex flex-col gap-5">
        {branches.map(({ label, pct }) => (
          <div key={label}>
            <div
              className="flex justify-between mb-1.5"
              style={{ fontSize: 12, fontWeight: 700 }}
            >
              <span className="truncate max-w-[150px]">{label}</span>
              <span style={{ color: "#FF8C00" }}>{pct}%</span>
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: 12, background: "#e3e9ed" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  background: "#FF8C00",
                  filter: "drop-shadow(0 0 4px rgba(255,140,0,0.4))",
                  transition: "width 0.8s ease",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── ChartsRow (composed) ──────────────────────────────────────────────────────
const ChartsRow = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <DonationChart />
    <RiderActivity />
  </div>
);

export default ChartsRow;