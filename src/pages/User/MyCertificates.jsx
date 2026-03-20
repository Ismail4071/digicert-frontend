import { useState, useEffect } from "react";
import { useCertificates } from "../../context/CertificateContext";
import { downloadCertificate, deleteCertificateApi } from "../../services/api";

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)"   },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.25)"   },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.25)"   },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.25)" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.25)"   },
};
const STATUS_ICON = { issued:"🎓", approved:"✅", pending:"⏳", correction:"✏️", rejected:"❌" };

const MyCertificates = () => {
  const { certificates, loading, refresh } = useCertificates();
  const [visible, setVisible]     = useState(false);
  const [search, setSearch]       = useState("");
  const [filterStatus, setFilter] = useState("all");
  const [sortBy, setSortBy]       = useState("newest");
  const [selected, setSelected]   = useState(null); // modal
  const [downloading, setDownloading] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // cert to delete
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  // ── Filter + Search + Sort ──
  const filtered = certificates
    .filter((c) => {
      const matchSearch =
        (c.courseName || c.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (c.certNumber || "").toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === "all" || c.status === filterStatus;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "name")   return (a.courseName || "").localeCompare(b.courseName || "");
      return 0;
    });

  // ── Download handler ──
  const handleDelete = async (cert) => {
    setDeleting(cert._id);
    try {
      await deleteCertificateApi(cert._id);
      setDeleteConfirm(null);
      setSelected(null);
      window.location.reload();
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  const handleDownload = async (cert) => {
    if (cert.status !== "issued") return;
    setDownloading(cert._id);
    try {
      const blob = await downloadCertificate(cert._id);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `${cert.certNumber || cert._id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setDownloading(null);
    }
  };

  const statusFilters = ["all","pending","approved","issued","correction","rejected"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .mc-wrap { opacity:0; transform:translateY(16px); transition:opacity .5s,transform .5s; }
        .mc-wrap.visible { opacity:1; transform:none; }

        /* ── HEADER ── */
        .mc-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.8rem; animation:fadeUp .5s .1s ease both; }
        .mc-title-wrap {}
        .mc-title { font-family:'Orbitron',sans-serif; font-size:1.3rem; font-weight:900; color:white; letter-spacing:1px; }
        .mc-title span { background:linear-gradient(90deg,#00d2ff,#0062ff); background-size:200%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; animation:shimmer 3s linear infinite; }
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .mc-sub { font-size:.85rem; color:rgba(160,210,240,.45); margin-top:4px; letter-spacing:.5px; }
        .mc-header-right { display:flex; gap:.8rem; align-items:center; flex-wrap:wrap; }
        .mc-refresh { display:flex; align-items:center; gap:6px; padding:.45rem 1rem; border-radius:8px; border:1px solid rgba(0,210,255,.2); background:rgba(0,210,255,.05); color:rgba(0,210,255,.6); font-size:.72rem; letter-spacing:1px; cursor:pointer; font-family:'Orbitron',sans-serif; transition:all .25s; }
        .mc-refresh:hover { background:rgba(0,210,255,.1); color:#00d2ff; }
        .mc-spin { animation:spin 1s linear infinite; display:inline-block; }
        @keyframes spin{to{transform:rotate(360deg)}}
        .mc-count-badge { padding:.35rem .9rem; border-radius:50px; border:1px solid rgba(0,210,255,.2); background:rgba(0,210,255,.05); font-family:'Orbitron',sans-serif; font-size:.68rem; letter-spacing:2px; color:rgba(0,210,255,.7); }

        /* ── TOOLBAR ── */
        .mc-toolbar { display:flex; gap:.8rem; align-items:center; flex-wrap:wrap; margin-bottom:1.5rem; animation:fadeUp .5s .2s ease both; }
        .mc-search-wrap { position:relative; flex:1; min-width:200px; }
        .mc-search-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); font-size:.9rem; opacity:.4; pointer-events:none; }
        .mc-search { width:100%; padding:.65rem 1rem .65rem 2.4rem; background:rgba(0,0,0,.3); border:1px solid rgba(0,210,255,.15); border-radius:10px; color:white; font-family:'Rajdhani',sans-serif; font-size:.95rem; outline:none; transition:all .3s; }
        .mc-search::placeholder { color:rgba(255,255,255,.2); }
        .mc-search:focus { border-color:#00d2ff; background:rgba(0,210,255,.04); box-shadow:0 0 0 3px rgba(0,210,255,.08); }
        .mc-select { padding:.65rem 1rem; background:rgba(0,0,0,.85); border:1px solid rgba(0,210,255,.15); border-radius:10px; color:rgba(200,230,255,.8); font-family:'Rajdhani',sans-serif; font-size:.9rem; outline:none; cursor:pointer; transition:all .3s; }
        .mc-select:focus { border-color:#00d2ff; }
        .mc-select option { background:#0a1628; color:rgba(200,230,255,.9); padding:.5rem; }

        /* ── STATUS FILTER PILLS ── */
        .mc-pills { display:flex; gap:.5rem; flex-wrap:wrap; margin-bottom:1.5rem; animation:fadeUp .5s .25s ease both; }
        .mc-pill { padding:.3rem .9rem; border-radius:50px; font-size:.68rem; letter-spacing:1.5px; text-transform:uppercase; font-family:'Orbitron',sans-serif; cursor:pointer; border:1px solid rgba(0,210,255,.15); background:rgba(0,0,0,.2); color:rgba(160,210,240,.5); transition:all .25s; }
        .mc-pill:hover { border-color:rgba(0,210,255,.3); color:rgba(0,210,255,.8); }
        .mc-pill.active { background:rgba(0,210,255,.1); border-color:rgba(0,210,255,.4); color:#00d2ff; box-shadow:0 0 12px rgba(0,210,255,.15); }

        /* ── GRID ── */
        .mc-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:1.2rem; animation:fadeUp .5s .3s ease both; }

        /* ── CERT CARD ── */
        .mc-card { background:rgba(0,210,255,.03); border:1px solid rgba(0,210,255,.1); border-radius:16px; overflow:hidden; transition:all .3s; position:relative; }
        .mc-card:hover { transform:translateY(-5px); border-color:rgba(0,210,255,.28); box-shadow:0 15px 40px rgba(0,210,255,.08); }
        .mc-card-top-line { height:2px; }
        .mc-card-body { padding:1.3rem; }
        .mc-card-head { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem; }
        .mc-cert-id { font-family:'Orbitron',sans-serif; font-size:.68rem; letter-spacing:2px; color:rgba(0,210,255,.55); }
        .mc-status-badge { display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:20px; font-size:.62rem; letter-spacing:1.5px; text-transform:uppercase; font-family:'Orbitron',sans-serif; font-weight:700; }
        .mc-sdot { width:5px; height:5px; border-radius:50%; background:currentColor; animation:pulse 2s infinite; }
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .mc-cert-name { font-family:'Orbitron',sans-serif; font-size:.88rem; font-weight:700; color:rgba(220,240,255,.9); margin-bottom:.5rem; line-height:1.3; }
        .mc-cert-meta { display:flex; flex-direction:column; gap:4px; margin-bottom:1.1rem; }
        .mc-meta-row { display:flex; align-items:center; gap:8px; font-size:.8rem; color:rgba(160,210,240,.5); }
        .mc-meta-icon { font-size:.85rem; opacity:.7; }

        /* ── CARD ACTIONS ── */
        .mc-card-actions { display:flex; gap:.6rem; padding:0 1.3rem 1.3rem; }
        .mc-btn { flex:1; padding:.55rem; border-radius:8px; font-size:.72rem; letter-spacing:1px; text-transform:uppercase; font-family:'Orbitron',sans-serif; font-weight:700; cursor:pointer; transition:all .25s; border:none; display:flex; align-items:center; justify-content:center; gap:6px; }
        .mc-btn-view { background:rgba(0,210,255,.08); border:1px solid rgba(0,210,255,.2); color:rgba(0,210,255,.8); }
        .mc-btn-view:hover { background:rgba(0,210,255,.15); color:#00d2ff; }
        .mc-btn-download { background:linear-gradient(135deg,#00d2ff22,#0062ff22); border:1px solid rgba(0,210,255,.3); color:#00d2ff; }
        .mc-btn-download:hover { background:linear-gradient(135deg,#00d2ff,#0062ff); color:#020b18; box-shadow:0 0 20px rgba(0,210,255,.35); }
        .mc-btn-download:disabled { opacity:.35; cursor:not-allowed; transform:none !important; }
        .mc-btn-delete { background:linear-gradient(135deg,#ff4d4d22,#cc000022); border:1px solid rgba(255,77,77,.3); color:#ff4d4d; }
        .mc-btn-delete:hover { background:linear-gradient(135deg,#ff4d4d,#cc0000); color:#fff; box-shadow:0 0 20px rgba(255,77,77,.35); }
        .mc-confirm-overlay { position:fixed; inset:0; background:rgba(2,11,24,.85); display:flex; align-items:center; justify-content:center; z-index:9999; backdrop-filter:blur(6px); }
        .mc-confirm-box { background:linear-gradient(135deg,#0a1628,#0d1f3c); border:1px solid rgba(255,77,77,.4); border-radius:16px; padding:36px; max-width:420px; width:90%; text-align:center; box-shadow:0 0 40px rgba(255,77,77,.2); }
        .mc-confirm-box h3 { color:#ff4d4d; font-family:'Orbitron',sans-serif; font-size:1.1rem; margin-bottom:12px; }
        .mc-confirm-box p { color:#8899aa; font-size:.9rem; margin-bottom:24px; line-height:1.5; }
        .mc-confirm-actions { display:flex; gap:12px; justify-content:center; }
        .mc-confirm-cancel { background:transparent; border:1px solid rgba(136,153,170,.3); color:#8899aa; padding:10px 24px; border-radius:8px; cursor:pointer; font-family:'Rajdhani',sans-serif; font-size:.95rem; transition:all .2s; }
        .mc-confirm-cancel:hover { border-color:#00d2ff; color:#00d2ff; }
        .mc-confirm-delete { background:linear-gradient(135deg,#ff4d4d,#cc0000); border:none; color:#fff; padding:10px 24px; border-radius:8px; cursor:pointer; font-family:'Rajdhani',sans-serif; font-size:.95rem; font-weight:700; transition:all .2s; }
        .mc-confirm-delete:hover { box-shadow:0 0 20px rgba(255,77,77,.5); transform:translateY(-1px); }
        .mc-confirm-delete:disabled { opacity:.5; cursor:not-allowed; transform:none; }
        .mc-btn-disabled { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.08); color:rgba(255,255,255,.2); cursor:not-allowed; }

        /* ── SKELETON ── */
        .mc-skel { background:linear-gradient(90deg,rgba(0,210,255,.05) 25%,rgba(0,210,255,.1) 50%,rgba(0,210,255,.05) 75%); background-size:200% 100%; animation:skel 1.5s infinite; border-radius:8px; }
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .mc-skel-card { background:rgba(0,210,255,.02); border:1px solid rgba(0,210,255,.08); border-radius:16px; padding:1.3rem; display:flex; flex-direction:column; gap:10px; }

        /* ── EMPTY ── */
        .mc-empty { grid-column:1/-1; text-align:center; padding:4rem 2rem; }
        .mc-empty-icon { font-size:3.5rem; margin-bottom:1rem; opacity:.3; }
        .mc-empty-title { font-family:'Orbitron',sans-serif; font-size:.85rem; letter-spacing:2px; color:rgba(160,210,240,.4); margin-bottom:.5rem; }
        .mc-empty-sub { font-size:.82rem; color:rgba(160,210,240,.25); }

        /* ── MODAL ── */
        .mc-modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,.75); backdrop-filter:blur(8px); z-index:500; display:flex; align-items:center; justify-content:center; padding:1rem; animation:fadeIn .2s ease; }
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .mc-modal { width:100%; max-width:520px; background:rgba(2,8,20,.98); border:1px solid rgba(0,210,255,.2); border-radius:20px; overflow:hidden; animation:slideUp .3s ease both; }
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        .mc-modal::before { content:''; display:block; height:2px; background:linear-gradient(90deg,transparent,#00d2ff,#0062ff,transparent); }
        .mc-modal-hd { display:flex; align-items:center; justify-content:space-between; padding:1.2rem 1.5rem; border-bottom:1px solid rgba(0,210,255,.08); }
        .mc-modal-title { font-family:'Orbitron',sans-serif; font-size:.8rem; letter-spacing:2px; color:rgba(200,235,255,.9); text-transform:uppercase; }
        .mc-modal-close { width:30px; height:30px; border-radius:8px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:rgba(255,255,255,.5); cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:.9rem; transition:all .2s; }
        .mc-modal-close:hover { background:rgba(255,77,77,.1); border-color:rgba(255,77,77,.3); color:#ff6b6b; }
        .mc-modal-body { padding:1.5rem; }
        .mc-modal-cert-name { font-family:'Orbitron',sans-serif; font-size:1.1rem; font-weight:700; color:white; margin-bottom:1.2rem; line-height:1.3; }
        .mc-detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:.8rem; margin-bottom:1.2rem; }
        .mc-detail-item { background:rgba(0,0,0,.2); border:1px solid rgba(0,210,255,.08); border-radius:10px; padding:.8rem 1rem; }
        .mc-detail-label { font-family:'Orbitron',sans-serif; font-size:.58rem; letter-spacing:2px; text-transform:uppercase; color:rgba(0,210,255,.4); margin-bottom:4px; }
        .mc-detail-value { font-size:.88rem; color:rgba(200,230,255,.8); font-family:'Rajdhani',sans-serif; font-weight:600; }
        .mc-modal-actions { display:flex; gap:.8rem; margin-top:1.2rem; }

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div className={`mc-wrap ${visible ? "visible" : ""}`}>

        {/* ── HEADER ── */}
        <div className="mc-header">
          <div className="mc-title-wrap">
            <div className="mc-title">My <span>Certificates</span></div>
            <div className="mc-sub">View, download and manage your certificates</div>
          </div>
          <div className="mc-header-right">
            <span className="mc-count-badge">{filtered.length} / {certificates.length} certs</span>
            <button className="mc-refresh" onClick={refresh} disabled={loading}>
              <span className={loading ? "mc-spin" : ""}>↻</span>
              {loading ? "Syncing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* ── TOOLBAR ── */}
        <div className="mc-toolbar">
          <div className="mc-search-wrap">
            <span className="mc-search-icon">🔍</span>
            <input
              className="mc-search"
              placeholder="Search by name or cert ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="mc-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        {/* ── STATUS FILTER PILLS ── */}
        <div className="mc-pills">
          {statusFilters.map((s) => (
            <button
              key={s}
              className={`mc-pill ${filterStatus === s ? "active" : ""}`}
              onClick={() => setFilter(s)}
            >
              {s === "all" ? "All" : `${STATUS_ICON[s]} ${s}`}
            </button>
          ))}
        </div>

        {/* ── CERT GRID ── */}
        <div className="mc-grid">
          {loading ? (
            // Skeleton loading
            Array.from({ length: 6 }).map((_, i) => (
              <div className="mc-skel-card" key={i}>
                <div className="mc-skel" style={{ height:"12px", width:"40%" }} />
                <div className="mc-skel" style={{ height:"18px", width:"80%" }} />
                <div className="mc-skel" style={{ height:"12px", width:"60%" }} />
                <div className="mc-skel" style={{ height:"12px", width:"50%" }} />
                <div style={{ display:"flex", gap:"8px", marginTop:"6px" }}>
                  <div className="mc-skel" style={{ height:"32px", flex:1 }} />
                  <div className="mc-skel" style={{ height:"32px", flex:1 }} />
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="mc-empty">
              <div className="mc-empty-icon">🎓</div>
              <div className="mc-empty-title">No certificates found</div>
              <div className="mc-empty-sub">
                {search || filterStatus !== "all"
                  ? "Try changing your search or filter"
                  : "You haven't requested any certificates yet"}
              </div>
            </div>
          ) : (
            filtered.map((cert, i) => {
              const sc = STATUS_STYLE[cert.status] || STATUS_STYLE.pending;
              const isIssued = cert.status === "issued";
              return (
                <div className="mc-card" key={cert._id || i}>
                  {/* top color line */}
                  <div className="mc-card-top-line"
                    style={{ background:`linear-gradient(90deg,transparent,${sc.color},transparent)` }} />

                  <div className="mc-card-body">
                    <div className="mc-card-head">
                      <span className="mc-cert-id">
                        {cert.certNumber || cert._id?.slice(-8).toUpperCase()}
                      </span>
                      <span className="mc-status-badge"
                        style={{ background:sc.bg, color:sc.color, border:`1px solid ${sc.border}` }}>
                        <span className="mc-sdot" />
                        {cert.status}
                      </span>
                    </div>

                    <div className="mc-cert-name">{cert.courseName || cert.name}</div>

                    <div className="mc-cert-meta">
                      <div className="mc-meta-row">
                        <span className="mc-meta-icon">📅</span>
                        Requested: {new Date(cert.createdAt).toLocaleDateString()}
                      </div>
                      {cert.issuedAt && (
                        <div className="mc-meta-row">
                          <span className="mc-meta-icon">✅</span>
                          Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                        </div>
                      )}
                      {cert.studentName && (
                        <div className="mc-meta-row">
                          <span className="mc-meta-icon">👤</span>
                          {cert.studentName}
                        </div>
                      )}
                      {cert.rejectionReason && (
                        <div className="mc-meta-row" style={{ color:"#ff6b6b" }}>
                          <span className="mc-meta-icon">⚠️</span>
                          {cert.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mc-card-actions">
                    {/* View details */}
                    <button className="mc-btn mc-btn-view" onClick={() => setSelected(cert)}>
                      👁️ View
                    </button>

                    {/* Download — only if issued */}
                    {isIssued ? (
                      <button
                        className="mc-btn mc-btn-download"
                        onClick={() => handleDownload(cert)}
                        disabled={downloading === cert._id}
                      >
                        {downloading === cert._id
                          ? <><span className="mc-spin">↻</span> Downloading</>
                          : <>⬇️ Download</>
                        }
                      </button>
                    ) : (
                      <button className="mc-btn mc-btn-disabled" disabled
                        title={cert.status === "approved" ? "Waiting for admin to issue certificate" : "Not available yet"}>
                        ⬇️ {cert.status === "approved" ? "Issuing Soon" : cert.status === "pending" ? "Pending" : "Not Ready"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── MODAL ── */}
        {selected && (
          <div className="mc-modal-overlay" onClick={() => setSelected(null)}>
            <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
              <div className="mc-modal-hd">
                <span className="mc-modal-title">// Certificate Details</span>
                <button className="mc-modal-close" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div className="mc-modal-body">
                <div className="mc-modal-cert-name">{selected.courseName || selected.name}</div>

                <div className="mc-detail-grid">
                  <div className="mc-detail-item">
                    <div className="mc-detail-label">Cert ID</div>
                    <div className="mc-detail-value">
                      {selected.certNumber || selected._id?.slice(-8).toUpperCase()}
                    </div>
                  </div>
                  <div className="mc-detail-item">
                    <div className="mc-detail-label">Status</div>
                    <div className="mc-detail-value" style={{ color: STATUS_STYLE[selected.status]?.color }}>
                      {STATUS_ICON[selected.status]} {selected.status}
                    </div>
                  </div>
                  <div className="mc-detail-item">
                    <div className="mc-detail-label">Requested</div>
                    <div className="mc-detail-value">
                      {new Date(selected.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="mc-detail-item">
                    <div className="mc-detail-label">Last Updated</div>
                    <div className="mc-detail-value">
                      {new Date(selected.updatedAt || selected.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {selected.studentName && (
                    <div className="mc-detail-item">
                      <div className="mc-detail-label">Student</div>
                      <div className="mc-detail-value">{selected.studentName}</div>
                    </div>
                  )}
                  {selected.issuedAt && (
                    <div className="mc-detail-item">
                      <div className="mc-detail-label">Issued On</div>
                      <div className="mc-detail-value">
                        {new Date(selected.issuedAt).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>

                {selected.rejectionReason && (
                  <div style={{ padding:".8rem 1rem", background:"rgba(255,77,77,.07)", border:"1px solid rgba(255,77,77,.2)", borderRadius:"10px", marginBottom:"1rem" }}>
                    <div style={{ fontSize:".7rem", fontFamily:"'Orbitron',sans-serif", letterSpacing:"2px", color:"#ff4d4d", marginBottom:"4px" }}>
                      REJECTION REASON
                    </div>
                    <div style={{ fontSize:".88rem", color:"rgba(255,150,150,.8)" }}>
                      {selected.rejectionReason}
                    </div>
                  </div>
                )}

                <div className="mc-modal-actions">
                  {selected.status === "issued" && (
                    <button
                      className="mc-btn mc-btn-download"
                      style={{ flex:1 }}
                      onClick={() => { handleDownload(selected); setSelected(null); }}
                    >
                      ⬇️ Download Certificate
                    </button>
                  )}
                  <button
                    className="mc-btn mc-btn-view"
                    style={{ flex:1 }}
                    onClick={() => setSelected(null)}
                  >
                    ✕ Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default MyCertificates;