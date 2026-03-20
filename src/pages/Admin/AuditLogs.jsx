import { useState, useEffect, useCallback } from "react";
import { getAuditLogs } from "../../services/api";

const ACTION_STYLE = {
  register:   { bg:"rgba(167,139,250,0.1)", color:"#a78bfa", border:"rgba(167,139,250,0.25)", icon:"👤" },
  login:      { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.25)",   icon:"🔑" },
  logout:     { bg:"rgba(160,210,240,0.08)",color:"rgba(160,210,240,0.5)", border:"rgba(160,210,240,0.15)", icon:"🚪" },
  request:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.25)",   icon:"📋" },
  approved:   { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)",   icon:"✅" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.25)",   icon:"❌" },
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)",   icon:"🎓" },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.25)", icon:"✏️" },
  download:   { bg:"rgba(0,210,255,0.08)",  color:"#00d2ff", border:"rgba(0,210,255,0.2)",    icon:"⬇️" },
  verify:     { bg:"rgba(167,139,250,0.1)", color:"#a78bfa", border:"rgba(167,139,250,0.25)", icon:"🔍" },
  default:    { bg:"rgba(0,210,255,0.05)",  color:"rgba(0,210,255,0.6)", border:"rgba(0,210,255,0.15)", icon:"📌" },
};

const getActionStyle = (action = "") => {
  const key = Object.keys(ACTION_STYLE).find((k) => action.toLowerCase().includes(k));
  return ACTION_STYLE[key] || ACTION_STYLE.default;
};

const timeAgo = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins  = Math.floor(diff / 60000);
  const hrs   = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return "just now";
  if (mins < 60)  return `${mins}m ago`;
  if (hrs  < 24)  return `${hrs}h ago`;
  if (days < 7)   return `${days}d ago`;
  return new Date(date).toLocaleDateString();
};

const FILTERS = ["all", "register", "login", "request", "approved", "rejected", "issued", "correction"];

const AuditLogs = () => {
  const [logs, setLogs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [visible, setVisible]     = useState(false);
  const [filter, setFilter]       = useState("all");
  const [search, setSearch]       = useState("");
  const [page, setPage]           = useState(1);
  const [selectedLog, setSelected] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const PER_PAGE = 15;

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuditLogs();
      // Support both array and { logs: [] } response
      setLogs(Array.isArray(data) ? data : data.logs || []);
    } catch (err) {
      console.error("AuditLogs fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    fetchLogs();
  }, [fetchLogs]);

  // Auto refresh every 15s
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(fetchLogs, 15000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchLogs]);

  // ── Filter + Search ──
  const filtered = logs.filter((log) => {
    const matchFilter = filter === "all" || (log.action || "").toLowerCase().includes(filter);
    const q = search.toLowerCase();
    const matchSearch =
      (log.action       || "").toLowerCase().includes(q) ||
      (log.userName     || "").toLowerCase().includes(q) ||
      (log.userEmail    || "").toLowerCase().includes(q) ||
      (log.details      || "").toLowerCase().includes(q) ||
      (log.ip           || "").toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  // ── Pagination ──
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const countOf = (f) =>
    f === "all" ? logs.length : logs.filter((l) => (l.action || "").toLowerCase().includes(f)).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .al-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s}
        .al-wrap.visible{opacity:1;transform:none}

        /* HEADER */
        .al-header{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .al-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .al-title span{background:linear-gradient(90deg,#00d2ff,#a78bfa);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .al-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}
        .al-header-right{display:flex;gap:.7rem;align-items:center;flex-wrap:wrap}
        .al-refresh{display:flex;align-items:center;gap:6px;padding:.42rem 1rem;border-radius:8px;border:1px solid rgba(0,210,255,.2);background:rgba(0,210,255,.05);color:rgba(0,210,255,.6);font-size:.7rem;letter-spacing:1px;cursor:pointer;font-family:'Orbitron',sans-serif;transition:all .25s}
        .al-refresh:hover{background:rgba(0,210,255,.1);color:#00d2ff}
        .al-spin{animation:spin 1s linear infinite;display:inline-block}
        @keyframes spin{to{transform:rotate(360deg)}}
        .al-auto-toggle{display:flex;align-items:center;gap:6px;padding:.42rem 1rem;border-radius:8px;font-family:'Orbitron',sans-serif;font-size:.68rem;letter-spacing:1px;cursor:pointer;transition:all .25s;border:1px solid}
        .al-auto-toggle.on{border-color:rgba(0,255,136,.3);background:rgba(0,255,136,.08);color:#00ff88}
        .al-auto-toggle.off{border-color:rgba(0,210,255,.15);background:transparent;color:rgba(0,210,255,.4)}

        /* STATS ROW */
        .al-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.8rem;margin-bottom:1.5rem;animation:fadeUp .5s .15s ease both}
        .al-stat{background:rgba(0,210,255,.03);border:1px solid rgba(0,210,255,.08);border-radius:12px;padding:.9rem;text-align:center;position:relative;overflow:hidden}
        .al-stat-line{position:absolute;top:0;left:0;right:0;height:2px}
        .al-stat-val{font-family:'Orbitron',sans-serif;font-size:1.4rem;font-weight:900;color:white;margin-bottom:2px}
        .al-stat-label{font-size:.62rem;letter-spacing:1px;text-transform:uppercase;color:rgba(160,210,240,.35)}

        /* TOOLBAR */
        .al-toolbar{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem;animation:fadeUp .5s .2s ease both}
        .al-search-wrap{position:relative;flex:1;min-width:200px}
        .al-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:.85rem;opacity:.4;pointer-events:none}
        .al-search{width:100%;padding:.62rem 1rem .62rem 2.3rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.9rem;outline:none;transition:all .3s}
        .al-search::placeholder{color:rgba(255,255,255,.2)}
        .al-search:focus{border-color:#00d2ff;box-shadow:0 0 0 3px rgba(0,210,255,.08)}
        .al-count{font-family:'Orbitron',sans-serif;font-size:.68rem;color:rgba(0,210,255,.4);letter-spacing:1px;white-space:nowrap}

        /* FILTER PILLS */
        .al-pills{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.2rem;animation:fadeUp .5s .22s ease both}
        .al-pill{padding:.28rem .85rem;border-radius:50px;font-size:.62rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;cursor:pointer;border:1px solid rgba(0,210,255,.1);background:rgba(0,0,0,.2);color:rgba(160,210,240,.4);transition:all .2s;display:flex;align-items:center;gap:4px}
        .al-pill:hover{border-color:rgba(0,210,255,.3);color:rgba(0,210,255,.7)}
        .al-pill.active{background:rgba(0,210,255,.1);border-color:rgba(0,210,255,.4);color:#00d2ff}
        .al-pill-count{font-size:.58rem;opacity:.7}

        /* TABLE */
        .al-card{background:rgba(0,210,255,.02);border:1px solid rgba(0,210,255,.1);border-radius:14px;overflow:hidden;animation:fadeUp .5s .25s ease both}
        .al-card::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#00d2ff,#a78bfa,transparent)}
        .al-tbl-wrap{overflow-x:auto}
        .al-tbl{width:100%;border-collapse:collapse;min-width:650px}
        .al-tbl th{font-family:'Orbitron',sans-serif;font-size:.55rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.3);padding:.7rem 1rem;text-align:left;border-bottom:1px solid rgba(0,210,255,.07);font-weight:400;white-space:nowrap}
        .al-tbl td{padding:.75rem 1rem;border-bottom:1px solid rgba(0,210,255,.04);vertical-align:middle}
        .al-tbl tr:last-child td{border-bottom:none}
        .al-tbl tr{transition:background .2s;cursor:pointer}
        .al-tbl tr:hover td{background:rgba(0,210,255,.02)}

        /* ACTION BADGE */
        .al-action-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;font-weight:700;white-space:nowrap}

        /* USER CELL */
        .al-user{display:flex;align-items:center;gap:8px}
        .al-avatar{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;font-family:'Orbitron',sans-serif;flex-shrink:0}
        .al-user-name{font-size:.82rem;color:rgba(200,230,255,.8);font-family:'Rajdhani',sans-serif;white-space:nowrap}
        .al-user-email{font-size:.68rem;color:rgba(160,210,240,.35);white-space:nowrap}

        /* DETAILS CELL */
        .al-details{font-size:.8rem;color:rgba(160,210,240,.55);font-family:'Rajdhani',sans-serif;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

        /* TIME */
        .al-time{font-size:.72rem;color:rgba(160,210,240,.4);white-space:nowrap;font-family:'Orbitron',sans-serif;letter-spacing:.5px}
        .al-time-full{font-size:.65rem;color:rgba(160,210,240,.25);display:block;margin-top:2px}

        /* IP */
        .al-ip{font-family:'Orbitron',sans-serif;font-size:.6rem;color:rgba(0,210,255,.3);letter-spacing:1px}

        /* SKELETON */
        .al-skel{background:linear-gradient(90deg,rgba(0,210,255,.04) 25%,rgba(0,210,255,.08) 50%,rgba(0,210,255,.04) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:4px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}

        /* EMPTY */
        .al-empty{text-align:center;padding:3rem;color:rgba(160,210,240,.3)}
        .al-empty-icon{font-size:2.5rem;margin-bottom:.7rem;opacity:.3}
        .al-empty-txt{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px}

        /* PAGINATION */
        .al-pagination{display:flex;align-items:center;justify-content:space-between;padding:.9rem 1.2rem;border-top:1px solid rgba(0,210,255,.07);flex-wrap:wrap;gap:.8rem}
        .al-page-info{font-family:'Orbitron',sans-serif;font-size:.65rem;color:rgba(0,210,255,.35);letter-spacing:1px}
        .al-page-btns{display:flex;gap:.4rem}
        .al-page-btn{width:32px;height:32px;border-radius:8px;border:1px solid rgba(0,210,255,.15);background:rgba(0,0,0,.2);color:rgba(0,210,255,.5);font-family:'Orbitron',sans-serif;font-size:.65rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center}
        .al-page-btn:hover{border-color:rgba(0,210,255,.4);color:#00d2ff;background:rgba(0,210,255,.08)}
        .al-page-btn.active{background:rgba(0,210,255,.15);border-color:#00d2ff;color:#00d2ff}
        .al-page-btn:disabled{opacity:.25;cursor:not-allowed}

        /* DETAIL MODAL */
        .al-overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);backdrop-filter:blur(10px);z-index:500;display:flex;align-items:center;justify-content:center;padding:1rem;animation:fadeIn .2s ease}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .al-modal{width:100%;max-width:480px;background:rgba(2,8,20,.98);border:1px solid rgba(0,210,255,.15);border-radius:18px;overflow:hidden;animation:slideUp .3s ease both}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        .al-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#00d2ff,#a78bfa,transparent)}
        .al-modal-hd{display:flex;align-items:center;justify-content:space-between;padding:1.1rem 1.4rem;border-bottom:1px solid rgba(0,210,255,.07)}
        .al-modal-title{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px;color:rgba(200,230,255,.7);text-transform:uppercase}
        .al-modal-close{width:28px;height:28px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.4);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s}
        .al-modal-close:hover{background:rgba(255,77,77,.1);color:#ff6b6b}
        .al-modal-body{padding:1.4rem;display:flex;flex-direction:column;gap:.7rem}
        .al-modal-row{display:flex;gap:1rem;align-items:flex-start}
        .al-modal-label{font-family:'Orbitron',sans-serif;font-size:.6rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);min-width:80px;padding-top:2px}
        .al-modal-val{font-size:.88rem;color:rgba(200,230,255,.8);font-family:'Rajdhani',sans-serif;flex:1;word-break:break-all}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div className={`al-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="al-header">
          <div>
            <div className="al-title">Audit <span>Logs</span></div>
            <div className="al-sub">Track all system activity in real-time</div>
          </div>
          <div className="al-header-right">
            <button
              className={`al-auto-toggle ${autoRefresh ? "on" : "off"}`}
              onClick={() => setAutoRefresh(!autoRefresh)}>
              ⚡ Auto {autoRefresh ? "ON" : "OFF"}
            </button>
            <button className="al-refresh" onClick={fetchLogs} disabled={loading}>
              <span className={loading ? "al-spin" : ""}>↻</span>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="al-stats">
          {[
            { label:"Total Logs",  val: logs.length,                                              color:"#00d2ff" },
            { label:"Logins",      val: logs.filter(l=>(l.action||"").toLowerCase().includes("login")).length,    color:"#a78bfa" },
            { label:"Requests",    val: logs.filter(l=>(l.action||"").toLowerCase().includes("request")).length,  color:"#ffaa00" },
            { label:"Approved",    val: logs.filter(l=>(l.action||"").toLowerCase().includes("approved")).length, color:"#00ff88" },
            { label:"Rejected",    val: logs.filter(l=>(l.action||"").toLowerCase().includes("rejected")).length, color:"#ff4d4d" },
            { label:"Issued",      val: logs.filter(l=>(l.action||"").toLowerCase().includes("issued")).length,   color:"#00ff88" },
          ].map((s, i) => (
            <div className="al-stat" key={i}>
              <div className="al-stat-line"
                style={{ background:`linear-gradient(90deg,transparent,${s.color},transparent)` }} />
              {loading
                ? <div className="al-skel" style={{ height:"22px", width:"40px", margin:"0 auto 4px" }} />
                : <div className="al-stat-val" style={{ color: s.color }}>{s.val}</div>
              }
              <div className="al-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* TOOLBAR */}
        <div className="al-toolbar">
          <div className="al-search-wrap">
            <span className="al-search-icon">🔍</span>
            <input className="al-search" placeholder="Search action, user, email, IP..."
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <span className="al-count">{filtered.length} logs</span>
        </div>

        {/* FILTER PILLS */}
        <div className="al-pills">
          {FILTERS.map((f) => (
            <button key={f} className={`al-pill ${filter === f ? "active" : ""}`}
              onClick={() => { setFilter(f); setPage(1); }}>
              {ACTION_STYLE[f]?.icon || "📋"} {f}
              <span className="al-pill-count">({countOf(f)})</span>
            </button>
          ))}
        </div>

        {/* TABLE */}
        <div className="al-card">
          <div className="al-tbl-wrap">
            {loading ? (
              <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"12px" }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ display:"flex", gap:"1rem", alignItems:"center" }}>
                    <div className="al-skel" style={{ width:"60px", height:"14px" }} />
                    <div className="al-skel" style={{ flex:1, height:"14px" }} />
                    <div className="al-skel" style={{ width:"80px", height:"14px" }} />
                  </div>
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <div className="al-empty">
                <div className="al-empty-icon">📭</div>
                <div className="al-empty-txt">No logs found</div>
              </div>
            ) : (
              <table className="al-tbl">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Action</th>
                    <th>User</th>
                    <th>Details</th>
                    <th>IP</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((log, i) => {
                    const as = getActionStyle(log.action);
                    const initials = (log.userName || "?").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
                    return (
                      <tr key={log._id || i} onClick={() => setSelected(log)}>
                        <td style={{ fontFamily:"'Orbitron',sans-serif", fontSize:".6rem", color:"rgba(0,210,255,.25)" }}>
                          {(page-1)*PER_PAGE + i + 1}
                        </td>
                        <td>
                          <span className="al-action-badge"
                            style={{ background:as.bg, color:as.color, border:`1px solid ${as.border}` }}>
                            {as.icon} {log.action || "unknown"}
                          </span>
                        </td>
                        <td>
                          <div className="al-user">
                            <div className="al-avatar"
                              style={{ background:`${as.color}18`, color:as.color, border:`1px solid ${as.color}30` }}>
                              {initials}
                            </div>
                            <div>
                              <div className="al-user-name">{log.userName || "Unknown"}</div>
                              <div className="al-user-email">{log.userEmail || "—"}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="al-details">{log.details || "—"}</div>
                        </td>
                        <td>
                          <span className="al-ip">{log.ip || "—"}</span>
                        </td>
                        <td>
                          <span className="al-time">{timeAgo(log.createdAt)}</span>
                          <span className="al-time-full">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* PAGINATION */}
          {!loading && totalPages > 1 && (
            <div className="al-pagination">
              <span className="al-page-info">
                Page {page} of {totalPages} · {filtered.length} total
              </span>
              <div className="al-page-btns">
                <button className="al-page-btn" onClick={() => setPage(1)} disabled={page===1}>«</button>
                <button className="al-page-btn" onClick={() => setPage(p=>p-1)} disabled={page===1}>‹</button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = Math.max(1, Math.min(page-2, totalPages-4)) + i;
                  if (p < 1 || p > totalPages) return null;
                  return (
                    <button key={p} className={`al-page-btn ${page===p?"active":""}`}
                      onClick={() => setPage(p)}>{p}</button>
                  );
                })}
                <button className="al-page-btn" onClick={() => setPage(p=>p+1)} disabled={page===totalPages}>›</button>
                <button className="al-page-btn" onClick={() => setPage(totalPages)} disabled={page===totalPages}>»</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── DETAIL MODAL ── */}
      {selectedLog && (
        <div className="al-overlay" onClick={() => setSelected(null)}>
          <div className="al-modal" onClick={(e) => e.stopPropagation()}>
            <div className="al-modal-hd">
              <span className="al-modal-title">// Log Details</span>
              <button className="al-modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="al-modal-body">
              {[
                { label:"Action",  val: selectedLog.action   || "—" },
                { label:"User",    val: selectedLog.userName  || "—" },
                { label:"Email",   val: selectedLog.userEmail || "—" },
                { label:"Role",    val: selectedLog.role      || "—" },
                { label:"Details", val: selectedLog.details   || "—" },
                { label:"IP",      val: selectedLog.ip        || "—" },
                { label:"Time",    val: new Date(selectedLog.createdAt).toLocaleString() },
                { label:"Log ID",  val: selectedLog._id       || "—" },
              ].map((r, i) => (
                <div className="al-modal-row" key={i}>
                  <span className="al-modal-label">{r.label}</span>
                  <span className="al-modal-val"
                    style={ r.label === "Action" ? { color: getActionStyle(selectedLog.action).color } : {} }>
                    {r.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AuditLogs;