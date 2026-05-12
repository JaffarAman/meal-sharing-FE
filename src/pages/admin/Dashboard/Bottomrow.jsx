import { Check, AlertTriangle, Truck, Loader2 } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";

const statusStyles = {
  pending: { background: "rgba(245,158,11,0.1)", color: "#d97706" }, // amber
  accepted: { background: "rgba(16,185,129,0.1)", color: "#059669" }, // green
  rejected: { background: "rgba(239,68,68,0.1)", color: "#ef4444" }, // red
};

export const OngoingDispatches = () => {
  const { backendUrl } = useContext(AppContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/request`);
        if (data.success) {
          // Filter to show only some requests, maybe sort by date
          const sorted = (data.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
          setRequests(sorted);
        }
      } catch (error) {
        console.error("Error fetching requests", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [backendUrl]);

  return (
    <div
      className="rounded-3xl p-6"
      style={{
        gridColumn: "span 2",
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(30px)",
        WebkitBackdropFilter: "blur(30px)",
        border: "1.5px solid rgba(255,255,255,0.75)",
        boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
      }}
    >
      <h4 className="text-lg font-bold mb-6">Recent Dispatches / Requests</h4>
      {loading ? (
        <div className="flex justify-center p-4">
          <Loader2 className="animate-spin text-orange-500" />
        </div>
      ) : requests.length === 0 ? (
        <p className="text-sm text-slate-500">No requests found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1.5px solid #e3e9ed" }}>
                {["Donor", "Branch / Rider", "Food", "Status"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      paddingBottom: 12,
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#575c5f",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map((req, index) => {
                const donorName = req.requestBy?.name || "Unknown Donor";
                const initials = donorName.substring(0, 2).toUpperCase();
                const branchName = req.requestTo?.name || "Unknown Branch";
                const riderName = req.deliveryRider?.name ? `(Rider: ${req.deliveryRider.name})` : "";
                const foodName = req.foods?.[0]?.name || "Food Items";
                const foodWeight = req.foods?.[0]?.weigth ? `${req.foods[0].weigth}kg` : "";
                const statusColor = statusStyles[req.status] || statusStyles.pending;
                
                return (
                  <tr
                    key={req._id || index}
                    style={{ borderBottom: "1px solid rgba(227,233,237,0.4)" }}
                  >
                    <td style={{ padding: "14px 0" }}>
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex items-center justify-center text-white font-bold rounded-full"
                          style={{
                            width: 32,
                            height: 32,
                            background: `hsl(${(index * 50) % 360},55%,52%)`,
                            fontSize: 12,
                            flexShrink: 0,
                          }}
                        >
                          {initials}
                        </div>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{donorName}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, fontWeight: 500 }}>
                      {branchName} <span className="text-xs text-slate-400">{riderName}</span>
                    </td>
                    <td style={{ fontSize: 13, color: "#575c5f" }}>
                      {foodName} {foodWeight}
                    </td>
                    <td>
                      <span
                        className="rounded-full font-bold uppercase"
                        style={{
                          ...statusColor,
                          padding: "3px 10px",
                          fontSize: 10,
                          letterSpacing: "0.05em",
                        }}
                      >
                        {req.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── ActivityLog ───────────────────────────────────────────────────────────────
export const ActivityLog = () => {
  const { backendUrl } = useContext(AppContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We will just use the latest 3 requests as activity logs to make it "real"
    const fetchLogs = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/request`);
        if (data.success) {
          const sorted = (data.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
          
          const formattedLogs = sorted.map(req => {
            let icon = Check;
            let color = "#10b981"; // green
            let title = "New Request";
            let desc = `${req.requestBy?.name || 'A donor'} submitted a food request.`;
            
            if (req.status === 'accepted') {
              title = "Request Accepted";
              desc = `Branch accepted food request from ${req.requestBy?.name}.`;
            } else if (req.status === 'rejected') {
              icon = AlertTriangle;
              color = "#ef4444"; // red
              title = "Request Rejected";
              desc = req.rejectionReason || "Request was rejected by branch.";
            }

            return {
              id: req._id,
              icon,
              color,
              title,
              desc,
              time: new Date(req.createdAt).toLocaleDateString()
            };
          });
          setLogs(formattedLogs);
        }
      } catch (error) {
        console.error("Error fetching logs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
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
      <h4 className="text-lg font-bold mb-6">Activity Log</h4>

      {loading ? (
        <div className="flex justify-center p-4">
          <Loader2 className="animate-spin text-orange-500" />
        </div>
      ) : logs.length === 0 ? (
        <p className="text-sm text-slate-500">No recent activity.</p>
      ) : (
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Timeline vertical line */}
          <div
            style={{
              position: "absolute",
              left: 11,
              top: 8,
              bottom: 8,
              width: 2,
              background: "#e3e9ed",
            }}
          />

          {logs.map(({ id, icon: Icon, color, title, desc, time }) => (
            <div key={id} style={{ paddingLeft: 32, display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Node dot */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "3px solid white",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                }}
              >
                <Icon size={10} color="white" fill="white" />
              </div>

              <span style={{ fontSize: 12, fontWeight: 700 }}>{title}</span>
              <p style={{ fontSize: 10, color: "#575c5f", lineHeight: "1.5" }}>{desc}</p>
              <span style={{ fontSize: 10, color: "#FF8C00", fontWeight: 600, marginTop: 2 }}>
                {time}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── BottomRow (composed) ──────────────────────────────────────────────────────
const BottomRow = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <OngoingDispatches />
    <ActivityLog />
  </div>
);

export default BottomRow;