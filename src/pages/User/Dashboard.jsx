import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCertificates } from "../../context/CertificateContext";

// ── Mini bar chart ──
const BarChart = ({ data }) => {
  const max = Math.max(...data.map((d) => d.val), 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:"6px", height:"60px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", flex:1 }}>
          <div style={{
            width:"100%", minHeight:"4px",
            height:`${(d.val / max) * 52}px`,
            background: i === data.length - 1
              ? "linear-gradient(180deg,#00d2ff,#0062ff)"
              : "rgba(0,210,255,0.15)",
            borderRadius:"3px 3px 0 0",
            transition:"height 0.6s ease",
          }} />
          <span style={{ fontSize:"0.6rem", color:"rgba(0,210,255,0.4)", fontFamily:"'Orbitron',sans-serif" }}>
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
};

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.2)"   },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.2)"   },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.2)"   },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.2)" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.2)"   },
};
const STATUS_ICON = { issued:"🎓", approved:"✅", pending:"⏳", correction:"✏️", rejected:"❌" };

const Dashboard = () => {
  const { certificates, stats, loading, refresh } = useCertificates();
  const [visible, setVisible] = useState(false);
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening");
    // Auto-refresh every 30s → catches admin approve/reject instantly
    const id = setInterval(refresh, 30000);
    return () => clearInterval(id);
  }, [refresh]);

  // Stats cards — values come from MongoDB via context
  const statsCards = [
    { icon:"🎓", label:"Total Certificates", value:stats.total,      change:"All time",           color:"#00d2ff" },
    { icon:"⏳", label:"Pending",             value:stats.pending,    change:"Awaiting admin",     color:"#ffaa00" },
    { icon:"✅", label:"Approved",             value:stats.approved,   change:"Successfully issued",color:"#00ff88" },
    { icon:"✏️",  label:"Corrections",          value:stats.correction, change:"Under review",       color:"#ff6b9d" },
    { icon:"❌", label:"Rejected",              value:stats.rejected,   change:"Need resubmission",  color:"#ff4d4d" },
  ];

  // Last 6 months chart
  const chartData = (() => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const count = certificates.filter((c) => {
        const cd = new Date(c.createdAt);
        return cd.getMonth() === d.getMonth() && cd.getFullYear() === d.getFullYear();
      }).length;
      return { label: months[d.getMonth()], val: count };
    });
  })();

  const quickActions = [
    { icon:"📋", label:"Request Certificate", path:"/user/request-certificate", color:"#00d2ff" },
    { icon:"🎓", label:"My Certificates",     path:"/user/my-certificates",     color:"#00ff88" },
    { icon:"✏️",  label:"Correction Request",  path:"/user/correction-request",  color:"#ffaa00" },
    { icon:"🔍", label:"Verify Certificate",  path:"/verify",                   color:"#ff6b9d" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');
        .db-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s}
        .db-wrap.visible{opacity:1;transform:none}
        .db-greeting{margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .db-top-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem}
        .db-hi{font-family:'Orbitron',sans-serif;font-size:clamp(1.1rem,2.5vw,1.5rem);font-weight:900;color:white;letter-spacing:1px}
        .db-hi span{background:linear-gradient(90deg,#00d2ff,#0062ff);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .db-sub{color:rgba(160,210,240,.45);font-size:.88rem;margin-top:4px;letter-spacing:.5px}
        .db-right-row{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap}
        .db-refresh{display:flex;align-items:center;gap:6px;padding:.4rem 1rem;border-radius:8px;border:1px solid rgba(0,210,255,.2);background:rgba(0,210,255,.05);color:rgba(0,210,255,.6);font-size:.72rem;letter-spacing:1px;cursor:pointer;font-family:'Orbitron',sans-serif;transition:all .25s}
        .db-refresh:hover{background:rgba(0,210,255,.1);color:#00d2ff;border-color:rgba(0,210,255,.4)}
        .db-spin{animation:spin 1s linear infinite;display:inline-block}
        @keyframes spin{to{transform:rotate(360deg)}}
        .db-active-badge{display:flex;align-items:center;gap:7px;padding:.35rem 1rem;border:1px solid rgba(0,255,136,.25);border-radius:50px;font-size:.7rem;letter-spacing:2px;text-transform:uppercase;color:#00ff88;background:rgba(0,255,136,.05);font-family:'Orbitron',sans-serif}
        .db-dot{width:6px;height:6px;border-radius:50%;background:#00ff88;animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}

        .db-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1.5rem;animation:fadeUp .5s .2s ease both}
        .db-stat{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.1);border-radius:14px;padding:1.2rem 1.1rem;position:relative;overflow:hidden;transition:all .3s}
        .db-stat:hover{transform:translateY(-4px);border-color:rgba(0,210,255,.3);box-shadow:0 10px 40px rgba(0,210,255,.08)}
        .db-stat-line{position:absolute;top:0;left:0;right:0;height:2px}
        .db-stat-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:.7rem}
        .db-stat-icon{font-size:1.4rem}
        .db-stat-tag{font-size:.58rem;letter-spacing:1.5px;text-transform:uppercase;padding:2px 7px;border-radius:4px;font-family:'Orbitron',sans-serif}
        .db-stat-val{font-family:'Orbitron',sans-serif;font-size:2rem;font-weight:900;color:white;line-height:1;margin-bottom:3px}
        .db-stat-label{font-size:.77rem;color:rgba(160,210,240,.45);letter-spacing:.5px}
        .db-stat-change{font-size:.68rem;margin-top:5px;letter-spacing:.5px}
        .db-skel{background:linear-gradient(90deg,rgba(0,210,255,.05) 25%,rgba(0,210,255,.1) 50%,rgba(0,210,255,.05) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:6px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}

        .db-grid{display:grid;grid-template-columns:1fr 290px;gap:1.2rem;margin-bottom:1.2rem;animation:fadeUp .5s .3s ease both}
        @media(max-width:880px){.db-grid{grid-template-columns:1fr}}
        .db-card{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.1);border-radius:14px;overflow:hidden}
        .db-card-hd{display:flex;align-items:center;justify-content:space-between;padding:.95rem 1.2rem;border-bottom:1px solid rgba(0,210,255,.07)}
        .db-card-title{font-family:'Orbitron',sans-serif;font-size:.7rem;font-weight:700;letter-spacing:2px;color:rgba(200,235,255,.8);text-transform:uppercase}
        .db-card-link{font-size:.73rem;color:rgba(0,210,255,.5);text-decoration:none;letter-spacing:1px;transition:color .2s}
        .db-card-link:hover{color:#00d2ff}

        .db-tbl{width:100%;border-collapse:collapse}
        .db-tbl th{font-family:'Orbitron',sans-serif;font-size:.57rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);padding:.6rem 1.2rem;text-align:left;border-bottom:1px solid rgba(0,210,255,.07);font-weight:400}
        .db-tbl td{padding:.78rem 1.2rem;border-bottom:1px solid rgba(0,210,255,.05);font-size:.84rem;color:rgba(200,230,255,.7);font-family:'Rajdhani',sans-serif}
        .db-tbl tr:last-child td{border-bottom:none}
        .db-tbl tr:hover td{background:rgba(0,210,255,.03)}
        .db-cid{font-family:'Orbitron',sans-serif;font-size:.67rem;color:rgba(0,210,255,.6);letter-spacing:1px}
        .db-badge{display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:20px;font-size:.63rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;font-weight:700}
        .db-bdot{width:5px;height:5px;border-radius:50%;background:currentColor;animation:pulse 2s infinite}

        .db-empty{text-align:center;padding:2.5rem;color:rgba(160,210,240,.3)}
        .db-empty-ico{font-size:2.5rem;margin-bottom:.7rem;opacity:.4}
        .db-empty-txt{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px}

        .db-act-item{display:flex;align-items:flex-start;gap:11px;padding:.7rem 1.2rem;border-bottom:1px solid rgba(0,210,255,.05);transition:background .2s}
        .db-act-item:last-child{border-bottom:none}
        .db-act-item:hover{background:rgba(0,210,255,.03)}
        .db-act-ico{width:30px;height:30px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:.9rem}
        .db-act-text{font-size:.82rem;color:rgba(180,220,255,.65);line-height:1.4}
        .db-act-time{font-size:.67rem;color:rgba(0,210,255,.3);margin-top:2px}

        .db-bottom{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;animation:fadeUp .5s .4s ease both}
        @media(max-width:680px){.db-bottom{grid-template-columns:1fr}}
        .db-qa-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;padding:1.2rem}
        .db-qa{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:1.1rem .8rem;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid rgba(0,210,255,.1);text-decoration:none;transition:all .3s}
        .db-qa:hover{transform:translateY(-3px);border-color:rgba(0,210,255,.3);background:rgba(0,210,255,.06);box-shadow:0 8px 25px rgba(0,210,255,.1)}
        .db-qa-ico{font-size:1.5rem}
        .db-qa-lbl{font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:1px;text-transform:uppercase;text-align:center;line-height:1.3}
        .db-chart-body{padding:1.1rem 1.2rem}
        .db-chart-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem}
        .db-chart-num{font-family:'Orbitron',sans-serif;font-size:1.8rem;font-weight:900;background:linear-gradient(90deg,#00d2ff,#0062ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
        .db-chart-lbl{font-size:.7rem;color:rgba(160,210,240,.4);margin-top:2px}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div className={`db-wrap ${visible ? "visible" : ""}`}>

        {/* GREETING */}
        <div className="db-greeting">
          <div className="db-top-row">
            <div>
              <div className="db-hi">{greeting}, <span>Welcome Back 👋</span></div>
              <div className="db-sub">Live data from MongoDB · Auto-refreshes every 30s</div>
            </div>
            <div className="db-right-row">
              <button className="db-refresh" onClick={refresh} disabled={loading}>
                <span className={loading ? "db-spin" : ""}>↻</span>
                {loading ? "Syncing..." : "Refresh"}
              </button>
              <div className="db-active-badge">
                <div className="db-dot" /> Account Active
              </div>
            </div>
          </div>
        </div>

        {/* ── STATS — real MongoDB data ── */}
        <div className="db-stats">
          {statsCards.map((s, i) => (
            <div className="db-stat" key={i}>
              <div className="db-stat-line"
                style={{ background:`linear-gradient(90deg,transparent,${s.color},transparent)` }} />
              <div className="db-stat-row">
                <span className="db-stat-icon">{s.icon}</span>
                <span className="db-stat-tag"
                  style={{ background:`${s.color}18`, color:s.color, border:`1px solid ${s.color}30` }}>
                  Live
                </span>
              </div>
              {loading
                ? <div className="db-skel" style={{ height:"30px", width:"50px", marginBottom:"6px" }} />
                : <div className="db-stat-val">{s.value ?? 0}</div>
              }
              <div className="db-stat-label">{s.label}</div>
              <div className="db-stat-change" style={{ color:s.color }}>{s.change}</div>
            </div>
          ))}
        </div>

        {/* MAIN GRID */}
        <div className="db-grid">

          {/* Recent Certs table */}
          <div className="db-card">
            <div className="db-card-hd">
              <span className="db-card-title">// Recent Certificates</span>
              <Link to="/user/my-certificates" className="db-card-link">View all →</Link>
            </div>
            {loading ? (
              <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"10px" }}>
                {[1,2,3].map(i => <div key={i} className="db-skel" style={{ height:"18px" }} />)}
              </div>
            ) : certificates.length === 0 ? (
              <div className="db-empty">
                <div className="db-empty-ico">🎓</div>
                <div className="db-empty-txt">No certificates yet</div>
              </div>
            ) : (
              <table className="db-tbl">
                <thead>
                  <tr><th>Cert ID</th><th>Course</th><th>Date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {certificates.slice(0, 4).map((c, i) => {
                    const sc = STATUS_STYLE[c.status] || STATUS_STYLE.pending;
                    return (
                      <tr key={i}>
                        <td><span className="db-cid">{c.certNumber || c._id?.slice(-6).toUpperCase()}</span></td>
                        <td>{c.courseName || c.name}</td>
                        <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className="db-badge"
                            style={{ background:sc.bg, color:sc.color, border:`1px solid ${sc.border}` }}>
                            <span className="db-bdot" />
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Activity feed */}
          <div className="db-card">
            <div className="db-card-hd">
              <span className="db-card-title">// Activity</span>
            </div>
            {certificates.length === 0 ? (
              <div className="db-empty" style={{ padding:"2rem" }}>
                <div className="db-empty-ico">📡</div>
                <div className="db-empty-txt">No activity yet</div>
              </div>
            ) : (
              certificates.slice(0, 5).map((c, i) => {
                const sc = STATUS_STYLE[c.status] || STATUS_STYLE.pending;
                return (
                  <div className="db-act-item" key={i}>
                    <div className="db-act-ico"
                      style={{ background:`${sc.color}15`, border:`1px solid ${sc.color}25` }}>
                      {STATUS_ICON[c.status] || "📋"}
                    </div>
                    <div style={{ flex:1 }}>
                      <div className="db-act-text">
                        {c.courseName || c.name} —{" "}
                        <span style={{ color:sc.color }}>{c.status}</span>
                      </div>
                      <div className="db-act-time">
                        {new Date(c.updatedAt || c.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* BOTTOM GRID */}
        <div className="db-bottom">

          {/* Quick Actions */}
          <div className="db-card">
            <div className="db-card-hd">
              <span className="db-card-title">// Quick Actions</span>
            </div>
            <div className="db-qa-grid">
              {quickActions.map((a, i) => (
                <Link to={a.path} className="db-qa" key={i}>
                  <span className="db-qa-ico"
                    style={{ filter:`drop-shadow(0 0 8px ${a.color}60)` }}>
                    {a.icon}
                  </span>
                  <span className="db-qa-lbl" style={{ color:a.color }}>{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="db-card">
            <div className="db-card-hd">
              <span className="db-card-title">// Certificate Activity</span>
              <span style={{ fontSize:".68rem", color:"rgba(0,210,255,.3)", letterSpacing:"1px" }}>6 months</span>
            </div>
            <div className="db-chart-body">
              <div className="db-chart-meta">
                <div>
                  <div className="db-chart-num">{stats.total ?? 0}</div>
                  <div className="db-chart-lbl">Total certificates</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:".8rem", color:"#00ff88", fontFamily:"'Orbitron',sans-serif" }}>
                    ✅ {stats.approved ?? 0} approved
                  </div>
                  <div style={{ fontSize:".7rem", color:"rgba(160,210,240,.4)" }}>
                    ⏳ {stats.pending ?? 0} pending
                  </div>
                </div>
              </div>
              <BarChart data={chartData} />
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Dashboard;