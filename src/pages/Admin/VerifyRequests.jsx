import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getAllRequests, approveCertificate, rejectCertificate, revokeCertificate, adminDeleteCertificate as deleteCertificate } from "../../services/api";

const STATUS_STYLE = {
  issued:     { bg:"rgba(0,255,136,0.1)",   color:"#00ff88", border:"rgba(0,255,136,0.25)"   },
  approved:   { bg:"rgba(0,210,255,0.1)",   color:"#00d2ff", border:"rgba(0,210,255,0.25)"   },
  pending:    { bg:"rgba(255,170,0,0.1)",   color:"#ffaa00", border:"rgba(255,170,0,0.25)"   },
  correction: { bg:"rgba(255,107,157,0.1)", color:"#ff6b9d", border:"rgba(255,107,157,0.25)" },
  rejected:   { bg:"rgba(255,77,77,0.1)",   color:"#ff4d4d", border:"rgba(255,77,77,0.25)"   },
  revoked:    { bg:"rgba(255,100,0,0.1)",   color:"#ff6400", border:"rgba(255,100,0,0.25)"   },
};

const TABS = ["all", "pending", "correction", "approved", "issued", "rejected", "revoked"];
const TAB_ICON = { all:"📋", pending:"⏳", correction:"✏️", approved:"✅", issued:"🎓", rejected:"❌", revoked:"🚫" };

const VerifyRequests = () => {
  const [requests, setRequests]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [tab, setTab]                   = useState("pending");
  const [search, setSearch]             = useState("");
  const [selected, setSelected]         = useState(null);
  const [rejectModal, setRejectModal]   = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [revokeModal, setRevokeModal]   = useState(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [deleteModal, setDeleteModal]   = useState(null); // ← NEW
  const [actionLoading, setAction]      = useState(null);
  const [toast, setToast]               = useState(null);
  const [visible, setVisible]           = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllRequests();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    fetchRequests();
  }, [fetchRequests]);

  const countOf = (status) =>
    status === "all" ? requests.length
      : requests.filter((r) => r.status === status).length;

  const filtered = requests.filter((r) => {
    const matchTab = tab === "all" || r.status === tab;
    const q = search.toLowerCase();
    const matchSearch =
      (r.studentName || "").toLowerCase().includes(q) ||
      (r.courseName  || "").toLowerCase().includes(q) ||
      (r.certNumber  || "").toLowerCase().includes(q) ||
      (r.email       || "").toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  // ── Approve ──
  const handleApprove = async (cert) => {
    setAction(cert._id);
    try {
      await approveCertificate(cert._id);
      setRequests((prev) =>
        prev.map((r) => r._id === cert._id ? { ...r, status: "approved" } : r)
      );
      setSelected(null);
      showToast(`✅ Approved — ${cert.studentName || "User"}`);
    } catch {
      showToast("Failed to approve. Try again.", "error");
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
      setRequests((prev) =>
        prev.map((r) => r._id === rejectModal._id ? { ...r, status: "rejected", rejectionReason: rejectReason } : r)
      );
      setSelected(null);
      setRejectModal(null);
      setRejectReason("");
      showToast("❌ Certificate rejected");
    } catch {
      showToast("Failed to reject. Try again.", "error");
    } finally {
      setAction(null);
    }
  };

  // ── Revoke ──
  const handleRevoke = async () => {
    if (!revokeReason.trim()) return;
    setAction(revokeModal._id);
    try {
      await revokeCertificate(revokeModal._id, revokeReason);
      setRequests((prev) =>
        prev.map((r) => r._id === revokeModal._id ? { ...r, status: "revoked", rejectionReason: revokeReason } : r)
      );
      setSelected(null);
      setRevokeModal(null);
      setRevokeReason("");
      showToast("🚫 Certificate revoked");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to revoke. Try again.";
      showToast(msg, "error");
    } finally {
      setAction(null);
    }
  };

  // ── Delete ── ← NEW
  const handleDelete = async () => {
    setAction(deleteModal._id);
    try {
      await deleteCertificate(deleteModal._id);
      setRequests((prev) => prev.filter((r) => r._id !== deleteModal._id));
      setSelected(null);
      setDeleteModal(null);
      showToast("🗑️ Certificate deleted");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to delete. Try again.";
      showToast(msg, "error");
    } finally {
      setAction(null);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .vr-wrap{opacity:0;transform:translateY(16px);transition:opacity .5s,transform .5s}
        .vr-wrap.visible{opacity:1;transform:none}
        .vr-toast{position:fixed;top:80px;right:1.5rem;z-index:999;padding:.8rem 1.4rem;border-radius:12px;font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:1.5px;animation:slideIn .3s ease both;box-shadow:0 10px 40px rgba(0,0,0,.4)}
        .vr-toast.success{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.3);color:#00ff88}
        .vr-toast.error{background:rgba(255,77,77,.1);border:1px solid rgba(255,77,77,.3);color:#ff6b6b}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}
        .vr-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;animation:fadeUp .5s .1s ease both}
        .vr-title{font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;color:white;letter-spacing:1px}
        .vr-title span{background:linear-gradient(90deg,#ffaa00,#ff6b9d);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 3s linear infinite}
        @keyframes shimmer{0%{background-position:0%}100%{background-position:200%}}
        .vr-sub{font-size:.85rem;color:rgba(160,210,240,.45);margin-top:4px}
        .vr-refresh{display:flex;align-items:center;gap:6px;padding:.42rem 1rem;border-radius:8px;border:1px solid rgba(0,210,255,.2);background:rgba(0,210,255,.05);color:rgba(0,210,255,.6);font-size:.7rem;letter-spacing:1px;cursor:pointer;font-family:'Orbitron',sans-serif;transition:all .25s}
        .vr-refresh:hover{background:rgba(0,210,255,.1);color:#00d2ff}
        .vr-spin{animation:spin 1s linear infinite;display:inline-block}
        @keyframes spin{to{transform:rotate(360deg)}}
        .vr-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.2rem;animation:fadeUp .5s .15s ease both}
        .vr-tab{display:flex;align-items:center;gap:6px;padding:.38rem 1rem;border-radius:50px;font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;border:1px solid rgba(0,210,255,.12);background:rgba(0,0,0,.2);color:rgba(160,210,240,.4);transition:all .25s}
        .vr-tab:hover{border-color:rgba(0,210,255,.3);color:rgba(0,210,255,.8)}
        .vr-tab.active{background:rgba(255,170,0,.1);border-color:rgba(255,170,0,.4);color:#ffaa00}
        .vr-tab-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 4px;border-radius:50px;background:rgba(255,255,255,.08);font-size:.6rem;font-weight:700}
        .vr-tab.active .vr-tab-count{background:rgba(255,170,0,.2);color:#ffaa00}
        .vr-search-wrap{position:relative;margin-bottom:1.2rem;animation:fadeUp .5s .2s ease both}
        .vr-search-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:.9rem;opacity:.4;pointer-events:none}
        .vr-search{width:100%;max-width:400px;padding:.65rem 1rem .65rem 2.4rem;background:rgba(0,0,0,.3);border:1px solid rgba(0,210,255,.15);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.95rem;outline:none;transition:all .3s}
        .vr-search::placeholder{color:rgba(255,255,255,.2)}
        .vr-search:focus{border-color:#00d2ff;box-shadow:0 0 0 3px rgba(0,210,255,.08)}
        .vr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1rem;animation:fadeUp .5s .25s ease both}
        .vr-card{background:rgba(0,210,255,.02);border:1px solid rgba(0,210,255,.1);border-radius:14px;overflow:hidden;transition:all .3s;cursor:pointer;position:relative}
        .vr-card:hover{border-color:rgba(255,170,0,.3);transform:translateY(-4px);box-shadow:0 12px 35px rgba(0,0,0,.3)}
        .vr-card-top{height:3px}
        .vr-card-body{padding:1.2rem}
        .vr-card-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:.9rem;gap:.5rem}
        .vr-card-icon{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;background:rgba(0,210,255,.06);border:1px solid rgba(0,210,255,.12)}
        .vr-card-name{font-family:'Orbitron',sans-serif;font-size:.78rem;font-weight:700;color:rgba(220,240,255,.9);margin-bottom:3px;line-height:1.3}
        .vr-card-email{font-size:.75rem;color:rgba(160,210,240,.4);letter-spacing:.5px}
        .vr-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:.58rem;letter-spacing:1.5px;text-transform:uppercase;font-family:'Orbitron',sans-serif;font-weight:700;flex-shrink:0}
        .vr-bdot{width:4px;height:4px;border-radius:50%;background:currentColor}
        .vr-divider{height:1px;background:rgba(0,210,255,.06);margin:.9rem 0}
        .vr-card-row{display:flex;align-items:center;gap:8px;margin-bottom:.5rem}
        .vr-card-row:last-child{margin-bottom:0}
        .vr-row-icon{font-size:.85rem;opacity:.5;flex-shrink:0;width:16px}
        .vr-row-label{font-size:.68rem;letter-spacing:1px;color:rgba(0,210,255,.4);text-transform:uppercase;font-family:'Orbitron',sans-serif;width:55px;flex-shrink:0}
        .vr-row-val{font-size:.82rem;color:rgba(200,230,255,.7);font-family:'Rajdhani',sans-serif;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .vr-card-actions{display:flex;gap:.6rem;margin-top:1rem;padding-top:1rem;border-top:1px solid rgba(0,210,255,.06);flex-wrap:wrap}
        .vr-btn{flex:1;padding:.55rem .8rem;border-radius:8px;font-family:'Orbitron',sans-serif;font-size:.6rem;font-weight:700;letter-spacing:1px;cursor:pointer;transition:all .25s;border:none;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;min-width:60px}
        .vr-btn-approve{background:rgba(0,255,136,.1);border:1px solid rgba(0,255,136,.25);color:#00ff88}
        .vr-btn-approve:hover{background:rgba(0,255,136,.2);box-shadow:0 0 15px rgba(0,255,136,.2)}
        .vr-btn-reject{background:rgba(255,77,77,.08);border:1px solid rgba(255,77,77,.2);color:#ff6b6b}
        .vr-btn-reject:hover{background:rgba(255,77,77,.15)}
        .vr-btn-view{background:rgba(0,210,255,.07);border:1px solid rgba(0,210,255,.2);color:#00d2ff}
        .vr-btn-view:hover{background:rgba(0,210,255,.14)}
        .vr-btn-issue{background:rgba(167,139,250,.1);border:1px solid rgba(167,139,250,.25);color:#a78bfa}
        .vr-btn-issue:hover{background:rgba(167,139,250,.2)}
        .vr-btn-revoke{background:rgba(255,100,0,.08);border:1px solid rgba(255,100,0,.25);color:#ff6400}
        .vr-btn-revoke:hover{background:rgba(255,100,0,.15)}
        .vr-btn-delete{background:rgba(180,0,0,.12);border:1px solid rgba(255,50,50,.25);color:#ff3b3b}
        .vr-btn-delete:hover{background:rgba(255,50,50,.2);box-shadow:0 0 12px rgba(255,50,50,.2)}
        .vr-btn:disabled{opacity:.35;cursor:not-allowed}
        .vr-btn-spin{width:10px;height:10px;border:1.5px solid rgba(255,255,255,.3);border-top-color:currentColor;border-radius:50%;animation:spin .7s linear infinite}
        .vr-skel{background:linear-gradient(90deg,rgba(0,210,255,.04) 25%,rgba(0,210,255,.08) 50%,rgba(0,210,255,.04) 75%);background-size:200% 100%;animation:skel 1.5s infinite;border-radius:8px}
        @keyframes skel{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .vr-skel-card{background:rgba(0,210,255,.02);border:1px solid rgba(0,210,255,.07);border-radius:14px;padding:1.2rem}
        .vr-empty{text-align:center;padding:4rem 2rem;color:rgba(160,210,240,.3);grid-column:1/-1}
        .vr-empty-icon{font-size:3rem;margin-bottom:.8rem;opacity:.3}
        .vr-empty-txt{font-family:'Orbitron',sans-serif;font-size:.75rem;letter-spacing:2px;margin-bottom:.4rem}
        .vr-empty-sub{font-size:.82rem;color:rgba(160,210,240,.2)}
        .vr-overlay{position:fixed;inset:0;background:rgba(2,8,20,.8);backdrop-filter:blur(8px);z-index:999;display:flex;align-items:center;justify-content:center;padding:1rem;animation:fadeIn .2s ease}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .vr-modal{width:100%;max-width:520px;background:rgba(2,8,20,.98);border:1px solid rgba(0,210,255,.15);border-radius:20px;overflow:hidden;animation:slideUp .3s ease both;max-height:90vh;overflow-y:auto}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        .vr-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ffaa00,#ff6b9d,transparent)}
        .vr-modal-hd{display:flex;align-items:center;justify-content:space-between;padding:1.2rem 1.5rem;border-bottom:1px solid rgba(0,210,255,.07);position:sticky;top:0;background:rgba(2,8,20,.98);z-index:1}
        .vr-modal-title{font-family:'Orbitron',sans-serif;font-size:.78rem;letter-spacing:2px;color:rgba(200,230,255,.8);text-transform:uppercase}
        .vr-modal-close{width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.5);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s}
        .vr-modal-close:hover{background:rgba(255,77,77,.1);color:#ff6b6b}
        .vr-modal-body{padding:1.5rem}
        .vr-modal-section{margin-bottom:1.5rem}
        .vr-modal-section-title{font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:3px;text-transform:uppercase;color:rgba(255,170,0,.55);margin-bottom:.8rem;display:flex;align-items:center;gap:8px}
        .vr-modal-section-line{flex:1;height:1px;background:rgba(255,170,0,.08)}
        .vr-modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
        @media(max-width:480px){.vr-modal-grid{grid-template-columns:1fr}}
        .vr-modal-field{background:rgba(0,0,0,.2);border:1px solid rgba(0,210,255,.07);border-radius:8px;padding:.7rem .9rem}
        .vr-modal-field-label{font-size:.6rem;letter-spacing:2px;text-transform:uppercase;color:rgba(0,210,255,.35);font-family:'Orbitron',sans-serif;margin-bottom:4px}
        .vr-modal-field-val{font-size:.88rem;color:rgba(200,230,255,.8);font-family:'Rajdhani',sans-serif}
        .vr-modal-actions{display:flex;gap:.8rem;padding:1.2rem 1.5rem;border-top:1px solid rgba(0,210,255,.07);flex-wrap:wrap}
        .vr-modal-btn{flex:1;min-width:120px;padding:.75rem 1rem;border-radius:10px;font-family:'Orbitron',sans-serif;font-size:.68rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;border:none;display:flex;align-items:center;justify-content:center;gap:6px}
        .vr-modal-btn-approve{background:linear-gradient(135deg,rgba(0,255,136,.2),rgba(0,210,255,.1));border:1px solid rgba(0,255,136,.3);color:#00ff88}
        .vr-modal-btn-approve:hover{background:linear-gradient(135deg,rgba(0,255,136,.3),rgba(0,210,255,.2));box-shadow:0 0 20px rgba(0,255,136,.2)}
        .vr-modal-btn-reject{background:rgba(255,77,77,.08);border:1px solid rgba(255,77,77,.25);color:#ff6b6b}
        .vr-modal-btn-reject:hover{background:rgba(255,77,77,.15)}
        .vr-modal-btn-issue{background:linear-gradient(135deg,rgba(167,139,250,.15),rgba(0,210,255,.1));border:1px solid rgba(167,139,250,.3);color:#a78bfa}
        .vr-modal-btn-revoke{background:rgba(255,100,0,.08);border:1px solid rgba(255,100,0,.3);color:#ff6400}
        .vr-modal-btn-revoke:hover{background:rgba(255,100,0,.15)}
        .vr-modal-btn-delete{background:rgba(180,0,0,.12);border:1px solid rgba(255,50,50,.3);color:#ff3b3b}
        .vr-modal-btn-delete:hover{background:rgba(255,50,50,.2);box-shadow:0 0 15px rgba(255,50,50,.2)}
        .vr-modal-btn:disabled{opacity:.4;cursor:not-allowed}
        .vr-modal-spinner{width:14px;height:14px;border:2px solid rgba(255,255,255,.2);border-top-color:currentColor;border-radius:50%;animation:spin .7s linear infinite}
        .vr-reject-modal{width:100%;max-width:420px;background:rgba(2,8,20,.98);border:1px solid rgba(255,77,77,.2);border-radius:18px;overflow:hidden;animation:slideUp .3s ease both}
        .vr-reject-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ff4d4d,#ff6b9d,transparent)}
        .vr-revoke-modal{width:100%;max-width:420px;background:rgba(2,8,20,.98);border:1px solid rgba(255,100,0,.25);border-radius:18px;overflow:hidden;animation:slideUp .3s ease both}
        .vr-revoke-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ff6400,#ff4d4d,transparent)}
        .vr-delete-modal{width:100%;max-width:400px;background:rgba(2,8,20,.98);border:1px solid rgba(255,50,50,.25);border-radius:18px;overflow:hidden;animation:slideUp .3s ease both}
        .vr-delete-modal::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent,#ff3b3b,#ff6b6b,transparent)}
        .vr-reject-hd{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.3rem;border-bottom:1px solid rgba(255,77,77,.08)}
        .vr-revoke-hd{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.3rem;border-bottom:1px solid rgba(255,100,0,.1)}
        .vr-delete-hd{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.3rem;border-bottom:1px solid rgba(255,50,50,.1)}
        .vr-reject-title{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px;color:rgba(255,150,150,.85);text-transform:uppercase}
        .vr-revoke-title{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px;color:rgba(255,150,100,.9);text-transform:uppercase}
        .vr-delete-title{font-family:'Orbitron',sans-serif;font-size:.72rem;letter-spacing:2px;color:rgba(255,100,100,.9);text-transform:uppercase}
        .vr-reject-body{padding:1.3rem;background:transparent}
        .vr-reject-info{font-size:.85rem;color:rgba(200,230,255,.55);margin-bottom:1rem;line-height:1.5}
        .vr-reject-info strong{color:white;font-family:'Orbitron',sans-serif;font-size:.78rem}
        .vr-reject-label{font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:2px;text-transform:uppercase;color:rgba(255,77,77,.5);margin-bottom:.4rem}
        .vr-revoke-label{font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:2px;text-transform:uppercase;color:rgba(255,100,0,.6);margin-bottom:.4rem}
        .vr-reject-textarea{width:100%;padding:.8rem 1rem;min-height:85px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(255,77,77,.2);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.95rem;outline:none;transition:all .3s}
        .vr-revoke-textarea{width:100%;padding:.8rem 1rem;min-height:85px;resize:vertical;background:rgba(0,0,0,.3);border:1px solid rgba(255,100,0,.2);border-radius:10px;color:white;font-family:'Rajdhani',sans-serif;font-size:.95rem;outline:none;transition:all .3s}
        .vr-reject-textarea::placeholder,.vr-revoke-textarea::placeholder{color:rgba(255,255,255,.2)}
        .vr-reject-textarea:focus{border-color:#ff4d4d;box-shadow:0 0 0 3px rgba(255,77,77,.08)}
        .vr-revoke-textarea:focus{border-color:#ff6400;box-shadow:0 0 0 3px rgba(255,100,0,.08)}
        .vr-reject-actions{display:flex;gap:.8rem;margin-top:1.1rem;justify-content:flex-end}
        .vr-reject-cancel{padding:.68rem 1.3rem;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:transparent;color:rgba(255,255,255,.4);font-family:'Orbitron',sans-serif;font-size:.62rem;letter-spacing:1.5px;cursor:pointer;transition:all .25s}
        .vr-reject-cancel:hover{border-color:rgba(255,255,255,.2);color:rgba(255,255,255,.7)}
        .vr-reject-confirm{padding:.68rem 1.5rem;border-radius:9px;border:none;background:linear-gradient(135deg,#ff4d4d,#ff6b9d);color:white;font-family:'Orbitron',sans-serif;font-size:.65rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:6px}
        .vr-revoke-confirm{padding:.68rem 1.5rem;border-radius:9px;border:none;background:linear-gradient(135deg,#ff6400,#ff4d4d);color:white;font-family:'Orbitron',sans-serif;font-size:.65rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:6px}
        .vr-delete-confirm{padding:.68rem 1.5rem;border-radius:9px;border:none;background:linear-gradient(135deg,#ff3b3b,#cc0000);color:white;font-family:'Orbitron',sans-serif;font-size:.65rem;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:6px}
        .vr-reject-confirm:hover,.vr-revoke-confirm:hover,.vr-delete-confirm:hover{transform:translateY(-2px);box-shadow:0 0 20px rgba(255,77,77,.3)}
        .vr-reject-confirm:disabled,.vr-revoke-confirm:disabled,.vr-delete-confirm:disabled{opacity:.4;cursor:not-allowed;transform:none!important}
        .vr-correction-banner{background:rgba(255,107,157,.06);border:1px solid rgba(255,107,157,.2);border-radius:10px;padding:.8rem 1rem;margin-bottom:1rem;font-size:.82rem;color:#ff6b9d;line-height:1.5}
        .vr-correction-banner strong{font-family:'Orbitron',sans-serif;font-size:.68rem;letter-spacing:1px}
        .vr-delete-warn{background:rgba(255,50,50,.06);border:1px solid rgba(255,50,50,.15);border-radius:10px;padding:.9rem 1rem;margin-bottom:1rem;font-size:.83rem;color:rgba(255,150,150,.7);line-height:1.5;text-align:center}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {toast && <div className={`vr-toast ${toast.type}`}>{toast.msg}</div>}

      <div className={`vr-wrap ${visible ? "visible" : ""}`}>

        {/* HEADER */}
        <div className="vr-header">
          <div>
            <div className="vr-title">Verify <span>Requests</span></div>
            <div className="vr-sub">Review and approve certificate requests</div>
          </div>
          <button className="vr-refresh" onClick={fetchRequests} disabled={loading}>
            <span className={loading ? "vr-spin" : ""}>↻</span>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* TABS */}
        <div className="vr-tabs">
          {TABS.map((t) => (
            <button key={t} className={`vr-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {TAB_ICON[t]} {t}
              <span className="vr-tab-count">{countOf(t)}</span>
            </button>
          ))}
        </div>

        {/* SEARCH */}
        <div className="vr-search-wrap">
          <span className="vr-search-icon">🔍</span>
          <input className="vr-search" placeholder="Search by name, course, email, ID..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* GRID */}
        <div className="vr-grid">
          {loading ? (
            [1,2,3,4,5,6].map((i) => (
              <div className="vr-skel-card" key={i}>
                <div className="vr-skel" style={{ height:"14px", width:"60%", marginBottom:"10px" }} />
                <div className="vr-skel" style={{ height:"10px", width:"40%", marginBottom:"16px" }} />
                <div className="vr-skel" style={{ height:"10px", marginBottom:"8px" }} />
                <div className="vr-skel" style={{ height:"10px", width:"80%" }} />
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="vr-empty">
              <div className="vr-empty-icon">📭</div>
              <div className="vr-empty-txt">No requests found</div>
              <div className="vr-empty-sub">Try a different tab or search term</div>
            </div>
          ) : (
            filtered.map((req) => {
              const sc = STATUS_STYLE[req.status] || STATUS_STYLE.pending;
              const isActioning = actionLoading === req._id;
              const showActions = req.status === "pending" || req.status === "correction";
              return (
                <div className="vr-card" key={req._id}>
                  <div className="vr-card-top"
                    style={{ background:`linear-gradient(90deg,transparent,${sc.color},transparent)` }} />
                  <div className="vr-card-body">
                    <div className="vr-card-header">
                      <div className="vr-card-icon">🎓</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div className="vr-card-name">{req.studentName || "Unknown Student"}</div>
                        <div className="vr-card-email">{req.email || "—"}</div>
                      </div>
                      <span className="vr-badge"
                        style={{ background:sc.bg, color:sc.color, border:`1px solid ${sc.border}` }}>
                        <span className="vr-bdot" />{req.status}
                      </span>
                    </div>

                    <div className="vr-card-row">
                      <span className="vr-row-icon">📚</span>
                      <span className="vr-row-label">Course</span>
                      <span className="vr-row-val">{req.courseName || req.name || "—"}</span>
                    </div>
                    <div className="vr-card-row">
                      <span className="vr-row-icon">🆔</span>
                      <span className="vr-row-label">Cert ID</span>
                      <span className="vr-row-val" style={{ fontFamily:"'Orbitron',sans-serif", fontSize:".68rem", color:"rgba(0,210,255,.6)" }}>
                        {req.certNumber || req._id?.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div className="vr-card-row">
                      <span className="vr-row-icon">📅</span>
                      <span className="vr-row-label">Date</span>
                      <span className="vr-row-val">{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>

                    {req.status === "correction" && (
                      <div style={{ marginTop:".6rem", background:"rgba(255,107,157,.05)", border:"1px solid rgba(255,107,157,.15)", borderRadius:"8px", padding:".6rem .8rem" }}>
                        <div style={{ fontSize:".6rem", letterSpacing:"2px", color:"rgba(255,107,157,.5)", fontFamily:"'Orbitron',sans-serif", marginBottom:".4rem" }}>✏️ CORRECTION REQUEST</div>
                        {req.correctionType && <div style={{ fontSize:".78rem", color:"rgba(200,230,255,.7)" }}>Field: <span style={{ color:"#ff6b9d", fontWeight:600 }}>{req.correctionType}</span></div>}
                        {req.currentValue  && <div style={{ fontSize:".75rem", color:"rgba(160,210,240,.5)", marginTop:"2px" }}><span style={{ color:"#ff6b6b" }}>Old:</span> {req.currentValue}</div>}
                        {req.correctValue  && <div style={{ fontSize:".75rem", color:"rgba(160,210,240,.5)", marginTop:"2px" }}><span style={{ color:"#00ff88" }}>New:</span> {req.correctValue}</div>}
                      </div>
                    )}
                    {req.status === "rejected" && req.rejectionReason && (
                      <div className="vr-card-row" style={{ alignItems:"flex-start" }}>
                        <span className="vr-row-icon">❌</span>
                        <span className="vr-row-label">Reason</span>
                        <span className="vr-row-val" style={{ color:"#ff6b6b", whiteSpace:"normal", fontSize:".78rem" }}>{req.rejectionReason}</span>
                      </div>
                    )}
                    {req.status === "revoked" && req.rejectionReason && (
                      <div className="vr-card-row" style={{ alignItems:"flex-start" }}>
                        <span className="vr-row-icon">🚫</span>
                        <span className="vr-row-label">Reason</span>
                        <span className="vr-row-val" style={{ color:"#ff6400", whiteSpace:"normal", fontSize:".78rem" }}>{req.rejectionReason}</span>
                      </div>
                    )}

                    <div className="vr-card-actions">
                      <button className="vr-btn vr-btn-view" onClick={() => setSelected(req)}>👁 View</button>
                      {showActions && (
                        <>
                          <button className="vr-btn vr-btn-approve" onClick={() => handleApprove(req)} disabled={isActioning}>
                            {isActioning ? <div className="vr-btn-spin" /> : "✅"} Approve
                          </button>
                          <button className="vr-btn vr-btn-reject" onClick={() => { setRejectModal(req); setRejectReason(""); }} disabled={isActioning}>
                            ❌ Reject
                          </button>
                        </>
                      )}
                      {req.status === "approved" && (
                        <Link to={`/admin/issue-certificate?id=${req._id}`} className="vr-btn vr-btn-issue" style={{ textDecoration:"none" }}>
                          🎓 Issue
                        </Link>
                      )}
                      {(req.status === "issued" || req.status === "approved" || req.status === "correction") && (
                        <button className="vr-btn vr-btn-revoke" onClick={() => { setRevokeModal(req); setRevokeReason(""); }} disabled={isActioning}>
                          🚫 Revoke
                        </button>
                      )}
                      {/* DELETE BUTTON — எல்லா status-லயும் */}
                      <button className="vr-btn vr-btn-delete" onClick={() => setDeleteModal(req)} disabled={isActioning}>
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── DETAIL MODAL ── */}
      {selected && (
        <div className="vr-overlay" onClick={() => setSelected(null)}>
          <div className="vr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vr-modal-hd">
              <span className="vr-modal-title">// Certificate Details</span>
              <button className="vr-modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="vr-modal-body">
              {selected.status === "correction" && (
                <div className="vr-correction-banner">
                  <strong>✏️ CORRECTION REQUEST</strong><br />
                  User wants to correct: <strong>{selected.correctionType || "details"}</strong><br />
                  {selected.currentValue && <>Current: <strong style={{color:"white"}}>{selected.currentValue}</strong> → </>}
                  {selected.correctValue && <strong style={{color:"white"}}>New: {selected.correctValue}</strong>}
                </div>
              )}
              <div className="vr-modal-section">
                <div className="vr-modal-section-title">👤 Student Info <div className="vr-modal-section-line" /></div>
                <div className="vr-modal-grid">
                  {[
                    { label:"Name",    val: selected.studentName || "—" },
                    { label:"Email",   val: selected.email        || "—" },
                    { label:"Role",    val: selected.role         || "user" },
                    { label:"User ID", val: (typeof selected.userId === "string" ? selected.userId : selected.userId?._id?.toString() || "")?.slice(-8).toUpperCase() || "—" },
                  ].map((f,i) => (
                    <div className="vr-modal-field" key={i}>
                      <div className="vr-modal-field-label">{f.label}</div>
                      <div className="vr-modal-field-val">{f.val}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="vr-modal-section">
                <div className="vr-modal-section-title">🎓 Certificate Info <div className="vr-modal-section-line" /></div>
                <div className="vr-modal-grid">
                  {[
                    { label:"Course",    val: selected.courseName || selected.name || "—" },
                    { label:"Cert ID",   val: selected.certNumber || selected._id?.slice(-8).toUpperCase() },
                    { label:"Status",    val: selected.status },
                    { label:"Requested", val: new Date(selected.createdAt).toLocaleDateString() },
                    { label:"Grade",     val: selected.grade    || "—" },
                    { label:"Duration",  val: selected.duration || "—" },
                  ].map((f,i) => (
                    <div className="vr-modal-field" key={i}>
                      <div className="vr-modal-field-label">{f.label}</div>
                      <div className="vr-modal-field-val" style={ f.label === "Status" ? { color: STATUS_STYLE[selected.status]?.color } : {} }>{f.val}</div>
                    </div>
                  ))}
                </div>
              </div>
              {selected.rejectionReason && (
                <div className="vr-modal-section">
                  <div className="vr-modal-section-title">
                    {selected.status === "revoked" ? "🚫 Revoke Reason" : "❌ Rejection Reason"}
                    <div className="vr-modal-section-line" />
                  </div>
                  <div className="vr-modal-field" style={{ borderColor: selected.status === "revoked" ? "rgba(255,100,0,.2)" : "rgba(255,77,77,.2)" }}>
                    <div className="vr-modal-field-val" style={{ color: selected.status === "revoked" ? "#ff6400" : "#ff6b6b" }}>
                      {selected.rejectionReason}
                    </div>
                  </div>
                </div>
              )}
            </div>
            {(selected.status === "pending" || selected.status === "correction") && (
              <div className="vr-modal-actions">
                <button className="vr-modal-btn vr-modal-btn-approve" onClick={() => handleApprove(selected)} disabled={actionLoading === selected._id}>
                  {actionLoading === selected._id ? <><div className="vr-modal-spinner" /> Approving...</> : <>✅ Approve</>}
                </button>
                <button className="vr-modal-btn vr-modal-btn-reject" onClick={() => { setRejectModal(selected); setRejectReason(""); }} disabled={actionLoading === selected._id}>
                  ❌ Reject
                </button>
                <button className="vr-modal-btn vr-modal-btn-delete" onClick={() => setDeleteModal(selected)} disabled={actionLoading === selected._id}>
                  🗑️ Delete
                </button>
              </div>
            )}
            {selected.status === "approved" && (
              <div className="vr-modal-actions">
                <Link to={`/admin/issue-certificate?id=${selected._id}`} className="vr-modal-btn vr-modal-btn-issue" style={{ textDecoration:"none" }}>
                  🎓 Issue Certificate
                </Link>
                <button className="vr-modal-btn vr-modal-btn-revoke" onClick={() => { setRevokeModal(selected); setRevokeReason(""); }} disabled={actionLoading === selected._id}>
                  🚫 Revoke
                </button>
                <button className="vr-modal-btn vr-modal-btn-delete" onClick={() => setDeleteModal(selected)} disabled={actionLoading === selected._id}>
                  🗑️ Delete
                </button>
              </div>
            )}
            {selected.status === "issued" && (
              <div className="vr-modal-actions">
                <button className="vr-modal-btn vr-modal-btn-revoke" onClick={() => { setRevokeModal(selected); setRevokeReason(""); }} disabled={actionLoading === selected._id}>
                  🚫 Revoke Certificate
                </button>
                <button className="vr-modal-btn vr-modal-btn-delete" onClick={() => setDeleteModal(selected)} disabled={actionLoading === selected._id}>
                  🗑️ Delete
                </button>
              </div>
            )}
            {(selected.status === "rejected" || selected.status === "revoked") && (
              <div className="vr-modal-actions">
                <button className="vr-modal-btn vr-modal-btn-delete" onClick={() => setDeleteModal(selected)} disabled={actionLoading === selected._id}>
                  🗑️ Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── REJECT MODAL ── */}
      {rejectModal && (
        <div className="vr-overlay" onClick={() => setRejectModal(null)}>
          <div className="vr-reject-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vr-reject-hd">
              <span className="vr-reject-title">// Reject Certificate</span>
              <button className="vr-modal-close" onClick={() => setRejectModal(null)}>✕</button>
            </div>
            <div className="vr-reject-body">
              <div className="vr-reject-info">
                Rejecting: <strong>{rejectModal.courseName || rejectModal.name}</strong><br />
                Student: {rejectModal.studentName || "Unknown"}
              </div>
              <div className="vr-reject-label">Rejection Reason *</div>
              <textarea className="vr-reject-textarea" placeholder="Explain why this request is being rejected..."
                value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
              <div className="vr-reject-actions">
                <button className="vr-reject-cancel" onClick={() => setRejectModal(null)}>Cancel</button>
                <button className="vr-reject-confirm" onClick={handleReject} disabled={!rejectReason.trim() || actionLoading === rejectModal._id}>
                  {actionLoading === rejectModal._id ? <><div className="vr-btn-spin" style={{ borderTopColor:"white" }} /> Rejecting...</> : <>❌ Confirm Reject</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── REVOKE MODAL ── */}
      {revokeModal && (
        <div className="vr-overlay" onClick={() => setRevokeModal(null)}>
          <div className="vr-revoke-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vr-revoke-hd">
              <span className="vr-revoke-title">// Revoke Certificate</span>
              <button className="vr-modal-close" onClick={() => setRevokeModal(null)}>✕</button>
            </div>
            <div className="vr-reject-body">
              <div className="vr-reject-info">
                Revoking: <strong>{revokeModal.courseName || revokeModal.name}</strong><br />
                Student: {revokeModal.studentName || "Unknown"}<br />
                Cert ID: <strong>{revokeModal.certNumber || revokeModal._id?.slice(-8).toUpperCase()}</strong>
              </div>
              <div className="vr-revoke-label">Revoke Reason *</div>
              <textarea className="vr-revoke-textarea" placeholder="Why is this certificate being revoked?..."
                value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} />
              <div className="vr-reject-actions">
                <button className="vr-reject-cancel" onClick={() => setRevokeModal(null)}>Cancel</button>
                <button className="vr-revoke-confirm" onClick={handleRevoke} disabled={!revokeReason.trim() || actionLoading === revokeModal._id}>
                  {actionLoading === revokeModal._id ? <><div className="vr-btn-spin" style={{ borderTopColor:"white" }} /> Revoking...</> : <>🚫 Confirm Revoke</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ── */}
      {deleteModal && (
        <div className="vr-overlay" onClick={() => setDeleteModal(null)}>
          <div className="vr-delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vr-delete-hd">
              <span className="vr-delete-title">// Delete Certificate</span>
              <button className="vr-modal-close" onClick={() => setDeleteModal(null)}>✕</button>
            </div>
            <div className="vr-reject-body">
              <div className="vr-delete-warn">
                ⚠️ This action is <strong style={{color:"white"}}>permanent</strong> and cannot be undone!
              </div>
              <div className="vr-reject-info">
                Deleting: <strong>{deleteModal.courseName || deleteModal.name}</strong><br />
                Student: {deleteModal.studentName || "Unknown"}<br />
                Status: <strong style={{ color: STATUS_STYLE[deleteModal.status]?.color }}>{deleteModal.status}</strong>
              </div>
              <div className="vr-reject-actions">
                <button className="vr-reject-cancel" onClick={() => setDeleteModal(null)}>Cancel</button>
                <button className="vr-delete-confirm" onClick={handleDelete} disabled={actionLoading === deleteModal._id}>
                  {actionLoading === deleteModal._id ? <><div className="vr-btn-spin" style={{ borderTopColor:"white" }} /> Deleting...</> : <>🗑️ Confirm Delete</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VerifyRequests;