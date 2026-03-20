import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getAdminStats, getAllRequests, approveCertificate, rejectCertificate } from "../../services/api";

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)"   },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.25)"   },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.25)"   },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.25)" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.25)"   },
};
const STATUS_ICON = { issued:"🎓", approved:"✅", pending:"⏳", correction:"✏️", rejected:"❌" };

// ── Mini bar chart ──
const BarChart = ({ data }) => {
  const max = Math.max(...data.map((d) => d.val), 1);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:"5px", height:"55px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"3px", flex:1 }}>
          <div style={{
            width:"100%", minHeight:"3px",
            height:`${(d.val / max) * 48}px`,
            background: i === data.length-1
              ? "linear-gradient(180deg,#00d2ff,#0062ff)"
              : "rgba(0,210,255,0.12)",
            borderRadius:"3px 3px 0 0",
            transition:"height .6s ease",
          }} />
          <span style={{ fontSize:".55rem", color:"rgba(0,210,255,.35)", fontFamily:"'Orbitron',sans-serif" }}>
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const [visible, setVisible]       = useState(false);
  const [stats, setStats]           = useState({ totalUsers:0, totalCerts:0, pending:0, approved:0, rejected:0, correction:0 });
  const [requests, setRequests]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [actionLoading, setAction]  = useState(null); // certId being actioned
  const [rejectModal, setRejectModal] = useState(null); // cert to reject
  const [rejectReason, setRejectReason] = useState("");
  const [filterStatus, setFilter]   = useState("pending");
  const [search, setSearch]         = useState("");
  const [toast, setToast]           = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([getAdminStats(), getAllRequests()]);
      setStats(s);
      setRequests(r);
    } catch (err) {
      console.error("Admin fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    fetchAll();
    const id = setInterval(fetchAll, 30000);
    return () => clearInterval(id);
  }, [fetchAll]);

  // ── Approve ──
  const handleApprove = async (cert) => {
    setAction(cert._id);
    try {
      await approveCertificate(cert._id);
      setRequests((prev) => prev.map((r) => r._id === cert._id ? { ...r, status:"approved" } : r));
      setStats((prev) => ({ ...prev, pending: Math.max(0, prev.pending-1), approved: prev.approved+1 }));
      showToast(`✅ Certificate approved for ${cert.studentName || "user"}`);
    } catch (err) {
      showToast("❌ Approve failed. Try again.", "error");
    } finally {
      setAction(null);
    }
  };

  // ── Reject ──
  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    setAction(rejectModal._id);
    try {
      await rejectCertificate(rejectModal._id, rejectReason);
      setRequests((prev) => prev.map((r) => r._id === rejectModal._id ? { ...r, status:"rejected", rejectionReason: rejectReason } : r));
      setStats((prev) => ({ ...prev, pending: Math.max(0, prev.pending-1), rejected: prev.rejected+1 }));
      showToast(`❌ Certificate rejected`);
      setRejectModal(null);
      setRejectReason("");
    } catch (err) {
      showToast("Failed to reject. Try again.", "error");
    } finally {
      setAction(null);
    }
  };

  // ── Filter + Search ──
  const filtered = requests.filter((r) => {
    const matchStatus = filterStatus === "all" || r.status === filterStatus;
    const matchSearch =
      (r.studentName || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.courseName  || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.certNumber  || "").toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statsCards = [
    { icon:"👥", label:"Total Users",    value:stats.totalUsers,  color:"#a78bfa" },
    { icon:"🎓", label:"Total Certs",    value:stats.totalCerts,  color:"#00d2ff" },
    { icon:"⏳", label:"Pending",         value:stats.pending,     color:"#ffaa00" },
    { icon:"✅", label:"Approved",         value:stats.approved,    color:"#00ff88" },
    { icon:"✏️",  label:"Corrections",     value:stats.correction,  color:"#ff6b9d" },
    { icon:"❌", label:"Rejected",          value:stats.rejected,    color:"#ff4d4d" },
  ];

  // Dummy chart — replace with real monthly data from backend
  const chartData = [
    { label:"Oct", val:8  },
    { label:"Nov", val:14 },
    { label:"Dec", val:10 },
    { label:"Jan", val:20 },
    { label:"Feb", val:16 },
    { label:"Mar", val:stats.totalCerts || 24 },
  ];

  const statusFilters = ["all","pending","approved","issued","correction","rejected"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .ad-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s}
        .ad-wrap.visible{opacity:1;transform:none}

        /* TOAST */
        .ad-toast{position:fixed;top:80px;right:1.5rem;z-index:999;padding:.8rem 1.4rem;border-radius:12px;font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:1.5px;animation:slideIn .3s ease both;box-shadow:0 10px 40px rgba(0,0,0,.4)}
        .ad-toast.success{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.3);color:#00ff88}
        .ad-toast.error{background:rgba(255,77,77,.1);border:1px solid rgba(255,77,77,.3);color:#ff6b6b}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}

        /* HEADER */
        .ad-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .ad-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .ad-title span{background:linear-gradient(90deg,#a78bfa,#00d2ff);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .ad-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}
        .ad-header-right{display:flex;gap:.8rem;flex-wrap:wrap;align-items:center}
        .ad-refresh{display:flex;align-items:center;gap:6px;padding:.42rem 1rem;border-radius:8px;border:1px solid rgba(0,210,255,.2);background:rgba(0,210,255,.05);color:rgba(0,210,255,.6);font-size:.7rem;letter-spacing:1px;cursor:pointer;font-family:'Orbitron',sans-serif;transition:all .25s}
        .ad-refresh:hover{background:rgba(0,210,255,.1);color:#00d2ff}
        .ad-spin{animation:spin 1s linear infinite;display:inline-block}
        @keyframes spin{to{transform:rotate(360deg)}}
        .ad-admin-badge{display:flex;align-items:center;gap:7px;padding:.35rem 1rem;border:1px solid rgba(167,139,250,.25);border-radius:50px;font-size:.7rem;letter-spacing:2px;text-transform:uppercase;color:#a78bfa;background:rgba(167,139,250,.05);font-family:'Orbitron',sans-serif}
        .ad-badge-dot{width:6px;height:6px;border-radius:50%;background:#a78bfa;animation:pulse 1.5s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}

        /* STATS */
        .ad-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:1rem;margin-bottom:1.5rem;animation:fadeUp .5s .2s ease both}
        .ad-stat{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.1);border-radius:14px;padding:1.1rem;position:relative;overflow:hidden;transition:all .3s;cursor:default}
        .ad-stat:hover{transform:translateY(-4px);box-shadow:0 10px 35px rgba(0,210,255,.07)}
        .ad-stat-line{position:absolute;top:0;left:0;right:0;height:2px}
        .ad-stat-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem}
        .ad-stat-icon{font-size:1.3rem}
        .ad-stat-tag{font-size:.55rem;letter-spacing:1.5px;text-transform:uppercase;padding:2px 6px;border-radius:4px;font-family:'Orbitron',sans-serif}
        .ad-stat-val{font-family:'Orbitron',sans-serif;font-size:1.8rem;font-weight:900;color:white;line-height:1;margin-bottom:3px}
        .ad-stat-label{font-size:.75rem;color:rgba(160,210,240,.4);letter-spacing:.5px}
        .ad-skel{background:linear-gradient(90deg,rgba(0,210,255,.05) 25%,rgba(0,210,255,.1) 50%,rgba(0,210,255,.05) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:6px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}

        /* OVERVIEW GRID */
        .ad-overview{display:grid;grid-template-columns:1fr 280px;gap:1.2rem;margin-bottom:1.5rem;animation:fadeUp .5s .3s ease both}
        @media(max-width:860px){.ad-overview{grid-template-columns:1fr}}

        /* QUICK NAV */
        .ad-card{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.1);border-radius:14px;overflow:hidden}
        .ad-card-hd{display:flex;align-items:center;justify-content:space-between;padding:.95rem 1.2rem;border-bottom:1px solid rgba(0,210,255,.07)}
        .ad-card-title{font-family:'Orbitron',sans-serif;font-size:.7rem;font-weight:700;letter-spacing:2px;color:rgba(200,235,255,.8);text-transform:uppercase}
        .ad-card-link{font-size:.72rem;color:rgba(0,210,255,.5);text-decoration:none;letter-spacing:1px;transition:color .2s}
        .ad-card-link:hover{color:#00d2ff}

        .ad-nav-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;padding:1.1rem}
        .ad-nav-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:1rem .8rem;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid rgba(0,210,255,.1);text-decoration:none;transition:all .3s}
        .ad-nav-btn:hover{transform:translateY(-3px);border-color:rgba(0,210,255,.3);background:rgba(0,210,255,.06);box-shadow:0 8px 25px rgba(0,210,255,.08)}
        .ad-nav-icon{font-size:1.5rem}
        .ad-nav-label{font-family:'Orbitron',sans-serif;font-size:.6rem;letter-spacing:1px;text-transform:uppercase;text-align:center;line-height:1.3}

        /* CHART */
        .ad-chart-body{padding:1.1rem 1.2rem}
        .ad-chart-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem}
        .ad-chart-num{font-family:'Orbitron',sans-serif;font-size:1.6rem;font-weight:900;background:linear-gradient(90deg,#00d2ff,#0062ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
        .ad-chart-lbl{font-size:.7rem;color:rgba(160,210,240,.4);margin-top:2px}

        /* REQUESTS TABLE */
        .ad-requests{animation:fadeUp .5s .35s ease both}
        .ad-toolbar{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem}
        .ad-search-wrap{position:relative;flex:1;min-width:180px}
        .ad-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:.85rem;opacity:.4;pointer-events:none}
        .ad-search{width:100%;padding:.62rem 1rem .62rem 2.3rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.9rem;outline:none;transition:all .3s}
        .ad-search::placeholder{color:rgba(255,255,255,.2)}
        .ad-search:focus{border-color:#00d2ff;box-shadow:0 0 0 3px rgba(0,210,255,.08)}

        .ad-pills{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem}
        .ad-pill{padding:.28rem .85rem;border-radius:50px;font-size:.65rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;cursor:pointer;border:1px solid rgba(0,210,255,.12);background:rgba(0,0,0,.2);color:rgba(160,210,240,.45);transition:all .2s}
        .ad-pill:hover{border-color:rgba(0,210,255,.3);color:rgba(0,210,255,.8)}
        .ad-pill.active{background:rgba(0,210,255,.1);border-color:rgba(0,210,255,.4);color:#00d2ff}

        /* TABLE */
        .ad-tbl-wrap{overflow-x:auto}
        .ad-tbl{width:100%;border-collapse:collapse;min-width:700px}
        .ad-tbl th{font-family:'Orbitron',sans-serif;font-size:.57rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);padding:.65rem 1rem;text-align:left;border-bottom:1px solid rgba(0,210,255,.07);font-weight:400;white-space:nowrap}
        .ad-tbl td{padding:.8rem 1rem;border-bottom:1px solid rgba(0,210,255,.05);font-size:.85rem;color:rgba(200,230,255,.7);font-family:'Rajdhani',sans-serif;vertical-align:middle}
        .ad-tbl tr:last-child td{border-bottom:none}
        .ad-tbl tr:hover td{background:rgba(0,210,255,.02)}
        .ad-cid{font-family:'Orbitron',sans-serif;font-size:.65rem;color:rgba(0,210,255,.55);letter-spacing:1px}
        .ad-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:20px;font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;font-weight:700}
        .ad-bdot{width:4px;height:4px;border-radius:50%;background:currentColor}

        /* ACTION BUTTONS */
        .ad-actions-cell{display:flex;gap:.5rem;align-items:center}
        .ad-btn{padding:.38rem .9rem;border-radius:7px;font-family:'Orbitron',sans-serif;font-size:.6rem;font-weight:700;letter-spacing:1px;cursor:pointer;transition:all .25s;border:none;display:flex;align-items:center;gap:5px;white-space:nowrap}
        .ad-btn-approve{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.25);color:#00ff88}
        .ad-btn-approve:hover{background:rgba(0,255,136,.2);box-shadow:0 0 15px rgba(0,255,136,.2)}
        .ad-btn-reject{background:rgba(255,77,77,.08);border:1px solid rgba(255,77,77,.2);color:#ff6b6b}
        .ad-btn-reject:hover{background:rgba(255,77,77,.15);box-shadow:0 0 15px rgba(255,77,77,.15)}
        .ad-btn-issue{background:rgba(0,210,255,.1);border:1px solid rgba(0,210,255,.25);color:#00d2ff}
        .ad-btn-issue:hover{background:rgba(0,210,255,.18)}
        .ad-btn:disabled{opacity:.35;cursor:not-allowed;transform:none!important}
        .ad-btn-spin{width:10px;height:10px;border:1.5px solid rgba(255,255,255,.3);border-top-color:currentColor;border-radius:50%;animation:spin .7s linear infinite}

        /* EMPTY */
        .ad-empty{text-align:center;padding:3rem;color:rgba(160,210,240,.3)}
        .ad-empty-icon{font-size:2.5rem;margin-bottom:.7rem;opacity:.3}
        .ad-empty-txt{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px}

        /* REJECT MODAL */
        .ad-modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.8);backdrop-filter:blur(8px);z-index:500;display:flex;align-items:center;justify-content:center;padding:1rem;animation:fadeIn .2s ease}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .ad-modal{width:100%;max-width:440px;background:rgba(2,8,20,.98);border:1px solid rgba(255,77,77,.2);border-radius:18px;overflow:hidden;animation:slideUp .3s ease both}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        .ad-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ff4d4d,#ff6b9d,transparent)}
        .ad-modal-hd{display:flex;align-items:center;justify-content:space-between;padding:1.1rem 1.4rem;border-bottom:1px solid rgba(255,77,77,.08)}
        .ad-modal-title{font-family:'Orbitron',sans-serif;font-size:.75rem;letter-spacing:2px;color:rgba(255,150,150,.9);text-transform:uppercase}
        .ad-modal-close{width:28px;height:28px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.5);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.85rem;transition:all .2s}
        .ad-modal-close:hover{background:rgba(255,77,77,.1);color:#ff6b6b}
        .ad-modal-body{padding:1.4rem}
        .ad-modal-cert{font-size:.88rem;color:rgba(200,230,255,.6);margin-bottom:1.2rem;line-height:1.5}
        .ad-modal-cert strong{color:white;font-family:'Orbitron',sans-serif;font-size:.8rem}
        .ad-modal-label{font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:2px;text-transform:uppercase;color:rgba(255,77,77,.5);margin-bottom:.4rem}
        .ad-modal-textarea{width:100%;padding:.8rem 1rem;min-height:90px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(255,77,77,.2);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.95rem;outline:none;transition:all .3s}
        .ad-modal-textarea::placeholder{color:rgba(255,255,255,.2)}
        .ad-modal-textarea:focus{border-color:#ff4d4d;box-shadow:0 0 0 3px rgba(255,77,77,.08)}
        .ad-modal-actions{display:flex;gap:.8rem;margin-top:1.2rem;justify-content:flex-end}
        .ad-modal-cancel{padding:.7rem 1.4rem;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(255,255,255,.4);font-family:'Orbitron',sans-serif;font-size:.65rem;letter-spacing:1.5px;cursor:pointer;transition:all .25s}
        .ad-modal-cancel:hover{border-color:rgba(255,255,255,.2);color:rgba(255,255,255,.7)}
        .ad-modal-confirm{padding:.7rem 1.6rem;border-radius:9px;border:none;background:linear-gradient(135deg,#ff4d4d,#ff6b9d);color:white;font-family:'Orbitron',sans-serif;font-size:.65rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:6px}
        .ad-modal-confirm:hover{transform:translateY(-2px);box-shadow:0 0 25px rgba(255,77,77,.3)}
        .ad-modal-confirm:disabled{opacity:.4;cursor:not-allowed;transform:none!important}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {/* TOAST */}
      {toast && (
        <div className={`ad-toast ${toast.type}`}>{toast.msg}</div>
      )}

      <div className={`ad-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="ad-header">
          <div>
            <div className="ad-title">Admin <span>Dashboard</span></div>
            <div className="ad-sub">Manage certificates · approve · reject · issue</div>
          </div>
          <div className="ad-header-right">
            <button className="ad-refresh" onClick={fetchAll} disabled={loading}>
              <span className={loading ? "ad-spin" : ""}>↻</span>
              {loading ? "Syncing..." : "Refresh"}
            </button>
            <div className="ad-admin-badge">
              <div className="ad-badge-dot" /> Admin
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="ad-stats">
          {statsCards.map((s, i) => (
            <div className="ad-stat" key={i}>
              <div className="ad-stat-line"
                style={{ background:`linear-gradient(90deg,transparent,${s.color},transparent)` }} />
              <div className="ad-stat-row">
                <span className="ad-stat-icon">{s.icon}</span>
                <span className="ad-stat-tag"
                  style={{ background:`${s.color}18`, color:s.color, border:`1px solid ${s.color}30` }}>
                  Live
                </span>
              </div>
              {loading
                ? <div className="ad-skel" style={{ height:"28px", width:"50px", marginBottom:"5px" }} />
                : <div className="ad-stat-val">{s.value ?? 0}</div>
              }
              <div className="ad-stat-label" style={{ color:`${s.color}88` }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* OVERVIEW: Quick Nav + Chart */}
        <div className="ad-overview">
          <div className="ad-card">
            <div className="ad-card-hd">
              <span className="ad-card-title">// Quick Navigation</span>
            </div>
            <div className="ad-nav-grid">
              {[
                { icon:"📋", label:"Verify Requests",  path:"/admin/verify-requests",  color:"#ffaa00" },
                { icon:"🎓", label:"Issue Certificate", path:"/admin/issue-certificate", color:"#00ff88" },
                { icon:"📜", label:"Audit Logs",        path:"/admin/audit-logs",        color:"#00d2ff" },
                { icon:"🔍", label:"Verify Cert",       path:"/verify",                  color:"#a78bfa" },
              ].map((a, i) => (
                <Link to={a.path} className="ad-nav-btn" key={i}>
                  <span className="ad-nav-icon"
                    style={{ filter:`drop-shadow(0 0 8px ${a.color}60)` }}>{a.icon}</span>
                  <span className="ad-nav-label" style={{ color:a.color }}>{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="ad-card">
            <div className="ad-card-hd">
              <span className="ad-card-title">// Activity</span>
              <span style={{ fontSize:".65rem", color:"rgba(0,210,255,.3)", letterSpacing:"1px" }}>6 months</span>
            </div>
            <div className="ad-chart-body">
              <div className="ad-chart-meta">
                <div>
                  <div className="ad-chart-num">{stats.totalCerts ?? 0}</div>
                  <div className="ad-chart-lbl">Total certificates</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:".78rem", color:"#ffaa00", fontFamily:"'Orbitron',sans-serif" }}>
                    ⏳ {stats.pending ?? 0}
                  </div>
                  <div style={{ fontSize:".68rem", color:"rgba(160,210,240,.4)" }}>pending</div>
                </div>
              </div>
              <BarChart data={chartData} />
            </div>
          </div>
        </div>

        {/* REQUESTS TABLE */}
        <div className="ad-requests">
          <div className="ad-card">
            <div className="ad-card-hd">
              <span className="ad-card-title">// Certificate Requests</span>
              <span style={{ fontSize:".7rem", color:"rgba(0,210,255,.4)", letterSpacing:"1px" }}>
                {filtered.length} shown
              </span>
            </div>

            <div style={{ padding:"1rem 1.2rem 0" }}>
              {/* Search */}
              <div className="ad-toolbar">
                <div className="ad-search-wrap">
                  <span className="ad-search-icon">🔍</span>
                  <input className="ad-search" placeholder="Search by name, course, ID..."
                    value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </div>
              {/* Filter pills */}
              <div className="ad-pills">
                {statusFilters.map((s) => (
                  <button key={s} className={`ad-pill ${filterStatus === s ? "active" : ""}`}
                    onClick={() => setFilter(s)}>
                    {s === "all" ? "All" : `${STATUS_ICON[s] || ""} ${s}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="ad-tbl-wrap">
              {loading ? (
                <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"10px" }}>
                  {[1,2,3,4].map(i => <div key={i} className="ad-skel" style={{ height:"16px" }} />)}
                </div>
              ) : filtered.length === 0 ? (
                <div className="ad-empty">
                  <div className="ad-empty-icon">📭</div>
                  <div className="ad-empty-txt">No requests found</div>
                </div>
              ) : (
                <table className="ad-tbl">
                  <thead>
                    <tr>
                      <th>Cert ID</th>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r, i) => {
                      const sc = STATUS_STYLE[r.status] || STATUS_STYLE.pending;
                      const isActioning = actionLoading === r._id;
                      return (
                        <tr key={r._id || i}>
                          <td><span className="ad-cid">{r.certNumber || r._id?.slice(-6).toUpperCase()}</span></td>
                          <td>{r.studentName || "—"}</td>
                          <td style={{ maxWidth:"180px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                            {r.courseName || r.name}
                          </td>
                          <td style={{ whiteSpace:"nowrap" }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className="ad-badge"
                              style={{ background:sc.bg, color:sc.color, border:`1px solid ${sc.border}` }}>
                              <span className="ad-bdot" />
                              {r.status}
                            </span>
                          </td>
                          <td>
                            <div className="ad-actions-cell">
                              {/* Approve — show for pending/correction */}
                              {(r.status === "pending" || r.status === "correction") && (
                                <button className="ad-btn ad-btn-approve"
                                  onClick={() => handleApprove(r)} disabled={isActioning}>
                                  {isActioning ? <div className="ad-btn-spin" /> : "✅"} Approve
                                </button>
                              )}
                              {/* Reject — show for pending/correction */}
                              {(r.status === "pending" || r.status === "correction") && (
                                <button className="ad-btn ad-btn-reject"
                                  onClick={() => { setRejectModal(r); setRejectReason(""); }}
                                  disabled={isActioning}>
                                  ❌ Reject
                                </button>
                              )}
                              {/* Issue — show for approved */}
                              {r.status === "approved" && (
                                <Link to={`/admin/issue-certificate?id=${r._id}`}
                                  className="ad-btn ad-btn-issue" style={{ textDecoration:"none" }}>
                                  🎓 Issue
                                </Link>
                              )}
                              {/* Done states */}
                              {(r.status === "issued" || r.status === "rejected") && (
                                <span style={{ fontSize:".72rem", color:"rgba(160,210,240,.3)", letterSpacing:"1px" }}>
                                  {r.status === "issued" ? "✓ Issued" : "✗ Rejected"}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* REJECT MODAL */}
      {rejectModal && (
        <div className="ad-modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="ad-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ad-modal-hd">
              <span className="ad-modal-title">// Reject Certificate</span>
              <button className="ad-modal-close" onClick={() => setRejectModal(null)}>✕</button>
            </div>
            <div className="ad-modal-body">
              <div className="ad-modal-cert">
                Rejecting: <strong>{rejectModal.courseName || rejectModal.name}</strong><br />
                Student: {rejectModal.studentName || "Unknown"}
              </div>
              <div className="ad-modal-label">Rejection Reason *</div>
              <textarea className="ad-modal-textarea"
                placeholder="Explain why this request is being rejected..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)} />
              <div className="ad-modal-actions">
                <button className="ad-modal-cancel" onClick={() => setRejectModal(null)}>Cancel</button>
                <button className="ad-modal-confirm" onClick={handleReject}
                  disabled={!rejectReason.trim() || actionLoading === rejectModal._id}>
                  {actionLoading === rejectModal._id
                    ? <><div className="ad-btn-spin" style={{ borderTopColor:"white" }} /> Rejecting...</>
                    : <>❌ Confirm Reject</>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;