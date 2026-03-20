import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getRole, logout, getUserName } from "../../utils/auth";

const PAGE_TITLES = {
  "/user/dashboard":           { main:"USER DASHBOARD",     sub:"// DigiCert Portal" },
  "/user/my-certificates":     { main:"MY CERTIFICATES",    sub:"// Your Issued Certs" },
  "/user/request-certificate": { main:"REQUEST CERTIFICATE",sub:"// New Application" },
  "/user/correction-request":  { main:"CORRECTION REQUEST", sub:"// Update Details" },
  "/user/profile":             { main:"MY PROFILE",         sub:"// Account Settings" },
  "/admin/dashboard":          { main:"ADMIN DASHBOARD",    sub:"// Control Panel" },
  "/admin/verify-requests":    { main:"VERIFY REQUESTS",    sub:"// Pending Approvals" },
  "/admin/issue-certificate":  { main:"ISSUE CERTIFICATE",  sub:"// Generate Cert" },
  "/admin/audit-logs":         { main:"AUDIT LOGS",         sub:"// System Activity" },
  "/verify":                   { main:"VERIFY CERTIFICATE", sub:"// Public Check" },
};

const Topbar = ({ collapsed }) => {
  const [time, setTime] = useState(new Date());
  const [dropOpen, setDropOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const role = getRole();
  const userName = getUserName();
  const pageTitle = PAGE_TITLES[location.pathname] || { main:"DIGICERT", sub:"// Portal" };

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const h = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const notifications = [
    { icon: "🎓", text: "Certificate #1042 has been issued", time: "2m ago", unread: true },
    { icon: "✅", text: "Your request was approved", time: "1h ago", unread: true },
    { icon: "📋", text: "New correction request submitted", time: "3h ago", unread: false },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  const formatTime = (d) =>
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  const formatDate = (d) =>
    d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        .tb-wrap {
          position: fixed; top: 0;
          left: ${collapsed ? "72px" : "240px"};
          right: 0; height: 64px;
          background: rgba(2, 8, 20, 0.95);
          border-bottom: 1px solid rgba(0,210,255,0.1);
          backdrop-filter: blur(20px);
          display: flex; align-items: center;
          padding: 0 1.5rem; gap: 1rem;
          z-index: 100;
          transition: left 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        .tb-wrap::after {
          content: '';
          position: absolute; bottom: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,210,255,0.3), transparent);
        }

        /* ── PAGE TITLE ── */
        .tb-title {
          flex: 1;
        }
        .tb-title-main {
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem; font-weight: 700;
          letter-spacing: 2px; color: rgba(200,235,255,0.9);
        }
        .tb-title-sub {
          font-size: 0.75rem; color: rgba(0,210,255,0.4);
          letter-spacing: 1px; margin-top: 1px;
        }

        /* ── CLOCK ── */
        .tb-clock {
          display: flex; flex-direction: column; align-items: flex-end;
          padding: 0 1.2rem;
          border-right: 1px solid rgba(0,210,255,0.1);
        }
        .tb-clock-time {
          font-family: 'Orbitron', sans-serif;
          font-size: 0.8rem; font-weight: 700;
          color: #00d2ff; letter-spacing: 2px;
        }
        .tb-clock-date {
          font-size: 0.7rem; color: rgba(0,210,255,0.4);
          letter-spacing: 1px;
        }

        /* ── NOTIF ── */
        .tb-notif-wrap { position: relative; }
        .tb-icon-btn {
          width: 38px; height: 38px; border-radius: 10px;
          background: rgba(0,210,255,0.05);
          border: 1px solid rgba(0,210,255,0.12);
          color: rgba(0,210,255,0.6); font-size: 1rem;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.25s; position: relative;
        }
        .tb-icon-btn:hover {
          background: rgba(0,210,255,0.1);
          border-color: rgba(0,210,255,0.3);
          color: #00d2ff;
          box-shadow: 0 0 15px rgba(0,210,255,0.2);
        }
        .tb-badge {
          position: absolute; top: -4px; right: -4px;
          width: 16px; height: 16px; border-radius: 50%;
          background: linear-gradient(135deg, #00d2ff, #0062ff);
          color: #020b18; font-size: 0.55rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Orbitron', sans-serif;
        }

        /* ── DROPDOWN BASE ── */
        .tb-dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          background: rgba(2,8,20,0.98);
          border: 1px solid rgba(0,210,255,0.15);
          border-radius: 14px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(0,210,255,0.06);
          animation: dropDown 0.2s ease both;
          z-index: 300;
        }
        @keyframes dropDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .tb-dropdown::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, #00d2ff, transparent);
        }

        /* Notif dropdown */
        .tb-notif-dropdown { width: 300px; }
        .tb-notif-header {
          padding: 0.9rem 1.2rem;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.72rem; letter-spacing: 2px;
          color: rgba(0,210,255,0.7); text-transform: uppercase;
          border-bottom: 1px solid rgba(0,210,255,0.08);
          display: flex; justify-content: space-between; align-items: center;
        }
        .tb-notif-clear {
          font-size: 0.65rem; color: rgba(0,210,255,0.4);
          cursor: pointer; transition: color 0.2s;
          background: none; border: none; font-family: 'Rajdhani', sans-serif;
          letter-spacing: 1px;
        }
        .tb-notif-clear:hover { color: #00d2ff; }
        .tb-notif-item {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 0.8rem 1.2rem;
          border-bottom: 1px solid rgba(0,210,255,0.05);
          transition: background 0.2s;
          cursor: pointer;
        }
        .tb-notif-item:hover { background: rgba(0,210,255,0.04); }
        .tb-notif-item.unread { background: rgba(0,210,255,0.03); }
        .tb-notif-icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
        .tb-notif-text { font-size: 0.82rem; color: rgba(200,230,255,0.7); line-height: 1.4; }
        .tb-notif-time { font-size: 0.7rem; color: rgba(0,210,255,0.35); margin-top: 2px; }
        .tb-notif-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #00d2ff; flex-shrink: 0; margin-top: 5px;
        }

        /* User dropdown */
        .tb-user-wrap { position: relative; } 
        .tb-user-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 0.4rem 0.8rem;
          border-radius: 10px;
          background: rgba(0,210,255,0.05);
          border: 1px solid rgba(0,210,255,0.12);
          cursor: pointer; transition: all 0.25s;
        }
        .tb-user-btn:hover {
          background: rgba(0,210,255,0.09);
          border-color: rgba(0,210,255,0.25);
        }
        .tb-avatar {
          width: 32px; height: 32px; border-radius: 8px;
          background: linear-gradient(135deg, #00d2ff22, #0062ff22);
          border: 1px solid rgba(0,210,255,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem;
        }
        .tb-user-info { text-align: left; }
        .tb-user-name {
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.85rem; font-weight: 600;
          color: rgba(200,235,255,0.9); letter-spacing: 0.5px;
        }
        .tb-user-role {
          font-size: 0.65rem; letter-spacing: 1.5px; text-transform: uppercase;
          color: rgba(0,210,255,0.5);
        }
        .tb-chevron { color: rgba(0,210,255,0.4); font-size: 0.6rem; }

        .tb-user-dropdown { width: 200px; }
        .tb-user-menu-item {
          display: flex; align-items: center; gap: 10px;
          padding: 0.75rem 1.2rem;
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.9rem; font-weight: 600; letter-spacing: 0.5px;
          color: rgba(160,210,240,0.6);
          cursor: pointer; transition: all 0.2s;
          border-bottom: 1px solid rgba(0,210,255,0.05);
          text-decoration: none; display: flex;
        }
        .tb-user-menu-item:hover { background: rgba(0,210,255,0.06); color: #00d2ff; }
        .tb-user-menu-item.danger { color: rgba(255,100,100,0.6); }
        .tb-user-menu-item.danger:hover { background: rgba(255,77,77,0.08); color: #ff6b6b; }
      `}</style>

      <div className="tb-wrap" ref={dropRef}>

        {/* Page title */}
        <div className="tb-title">
          <div className="tb-title-main">{pageTitle.main}</div>
          <div className="tb-title-sub">{pageTitle.sub}</div>
        </div>

        {/* Clock */}
        <div className="tb-clock">
          <div className="tb-clock-time">{formatTime(time)}</div>
          <div className="tb-clock-date">{formatDate(time)}</div>
        </div>

        {/* Notifications */}
        <div className="tb-notif-wrap">
          <button className="tb-icon-btn" onClick={() => { setNotifOpen(!notifOpen); setDropOpen(false); }}>
            🔔
            {unreadCount > 0 && <span className="tb-badge">{unreadCount}</span>}
          </button>
          {notifOpen && (
            <div className="tb-dropdown tb-notif-dropdown">
              <div className="tb-notif-header">
                Notifications
                <button className="tb-notif-clear">Clear all</button>
              </div>
              {notifications.map((n, i) => (
                <div key={i} className={`tb-notif-item ${n.unread ? "unread" : ""}`}>
                  <span className="tb-notif-icon">{n.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div className="tb-notif-text">{n.text}</div>
                    <div className="tb-notif-time">{n.time}</div>
                  </div>
                  {n.unread && <div className="tb-notif-dot" />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="tb-user-wrap">
          <div className="tb-user-btn" onClick={() => { setDropOpen(!dropOpen); setNotifOpen(false); }}>
            <div className="tb-avatar">👤</div>
            <div className="tb-user-info">
              <div className="tb-user-name">{userName || "User"}</div>
              <div className="tb-user-role">{role || "user"}</div>
            </div>
            <span className="tb-chevron">▼</span>
          </div>
          {dropOpen && (
            <div className="tb-dropdown tb-user-dropdown">
              <div className="tb-user-menu-item" onClick={() => { setDropOpen(false); navigate(role === "admin" ? "/admin/dashboard" : "/user/profile"); }}>👤 &nbsp;Profile</div>
              <div className="tb-user-menu-item" onClick={() => { setDropOpen(false); navigate(role === "admin" ? "/admin/dashboard" : "/user/profile?tab=settings"); }}>⚙️ &nbsp;Settings</div>
              <div className="tb-user-menu-item danger" onClick={handleLogout}>🚪 &nbsp;Logout</div>
            </div>
          )}
        </div>

      </div>
    </>
  );
};

export default Topbar;