import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const Home = () => {
  const canvasRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  // Particle canvas effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.2,
    }));

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 210, 255, ${p.alpha})`;
        ctx.fill();
      });

      // Draw lines between close particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 210, 255, ${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Mouse glow tracker
  useEffect(() => {
    const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  // Scroll parallax
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --cyan: #00d2ff;
          --blue: #0062ff;
          --dark: #020b18;
          --card-bg: rgba(0, 210, 255, 0.04);
          --border: rgba(0, 210, 255, 0.18);
          --glow: 0 0 30px rgba(0, 210, 255, 0.3);
        }

        body { background: var(--dark); font-family: 'Rajdhani', sans-serif; overflow-x: hidden; }

        /* ── CANVAS ── */
        .hc-canvas {
          position: fixed; top: 0; left: 0;
          width: 100vw; height: 100vh;
          pointer-events: none; z-index: 0;
        }

        /* ── MOUSE GLOW ── */
        .hc-cursor-glow {
          position: fixed;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,210,255,0.07) 0%, transparent 70%);
          pointer-events: none; z-index: 1;
          transform: translate(-50%, -50%);
          transition: left 0.1s ease, top 0.1s ease;
        }

        /* ── WRAPPER ── */
        .hc-wrap {
          position: relative; z-index: 2;
          min-height: 100vh;
          color: white;
        }

        /* ── NAVBAR ── */
        .hc-nav {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1.4rem 3rem;
          background: rgba(2, 11, 24, 0.7);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
          position: sticky; top: 0; z-index: 100;
          animation: slideDown 0.6s ease both;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-30px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .hc-logo {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.4rem; font-weight: 900;
          letter-spacing: 2px;
          background: linear-gradient(90deg, var(--cyan), var(--blue));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          text-shadow: none;
          filter: drop-shadow(0 0 12px rgba(0,210,255,0.5));
        }

        .hc-logo span { font-size: 1.6rem; margin-right: 6px; }

        .hc-nav-btns { display: flex; gap: 1rem; }

        .hc-btn {
          padding: 0.55rem 1.5rem;
          border-radius: 6px;
          font-family: 'Rajdhani', sans-serif;
          font-size: 0.95rem; font-weight: 600;
          letter-spacing: 1px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .hc-btn-outline {
          border: 1px solid var(--cyan);
          color: var(--cyan);
          background: transparent;
        }
        .hc-btn-outline:hover {
          background: rgba(0,210,255,0.1);
          box-shadow: var(--glow);
          transform: translateY(-2px);
        }

        .hc-btn-solid {
          background: linear-gradient(135deg, var(--cyan), var(--blue));
          color: #020b18; border: none;
          font-weight: 700;
        }
        .hc-btn-solid:hover {
          box-shadow: 0 0 25px rgba(0,210,255,0.6);
          transform: translateY(-2px) scale(1.03);
        }

        /* ── HERO ── */
        .hc-hero {
          min-height: 90vh;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center;
          padding: 5rem 2rem;
          position: relative;
          overflow: hidden;
        }

        .hc-badge {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.4rem 1.2rem;
          border: 1px solid rgba(0,210,255,0.3);
          border-radius: 50px;
          font-size: 0.8rem; letter-spacing: 2px; text-transform: uppercase;
          color: var(--cyan);
          background: rgba(0,210,255,0.06);
          margin-bottom: 2rem;
          animation: fadeUp 0.8s 0.2s ease both;
        }

        .hc-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--cyan);
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }

        .hc-title {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(2.2rem, 6vw, 5rem);
          font-weight: 900;
          line-height: 1.1;
          letter-spacing: -1px;
          margin-bottom: 1.5rem;
          animation: fadeUp 0.8s 0.4s ease both;
        }

        .hc-title-line1 { display: block; color: #e0f7ff; }
        .hc-title-line2 {
          display: block;
          background: linear-gradient(90deg, var(--cyan) 0%, #fff 50%, var(--blue) 100%);
          background-size: 200%;
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite, fadeUp 0.8s 0.4s ease both;
        }

        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }

        .hc-subtitle {
          font-size: 1.15rem;
          color: rgba(180, 220, 255, 0.7);
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 3rem;
          animation: fadeUp 0.8s 0.6s ease both;
        }

        .hc-hero-cta {
          display: flex; gap: 1.2rem; flex-wrap: wrap; justify-content: center;
          animation: fadeUp 0.8s 0.8s ease both;
        }

        .hc-verify-btn {
          padding: 1rem 2.5rem;
          border-radius: 8px;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.9rem; font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          text-decoration: none;
          color: #020b18;
          background: linear-gradient(135deg, var(--cyan), var(--blue));
          position: relative; overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 0 30px rgba(0,210,255,0.4);
        }

        .hc-verify-btn::before {
          content: '';
          position: absolute; top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.5s ease;
        }
        .hc-verify-btn:hover::before { left: 100%; }
        .hc-verify-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 0 50px rgba(0,210,255,0.7);
        }

        .hc-ghost-btn {
          padding: 1rem 2.5rem;
          border-radius: 8px;
          font-family: 'Rajdhani', sans-serif;
          font-size: 1rem; font-weight: 600;
          letter-spacing: 1.5px;
          text-decoration: none;
          color: var(--cyan);
          border: 1px solid rgba(0,210,255,0.4);
          background: transparent;
          transition: all 0.3s ease;
        }
        .hc-ghost-btn:hover {
          background: rgba(0,210,255,0.08);
          box-shadow: var(--glow);
          transform: translateY(-3px);
        }

        /* ── STATS ROW ── */
        .hc-stats {
          display: flex; justify-content: center; gap: 4rem;
          padding: 2rem 2rem 4rem;
          animation: fadeUp 0.8s 1s ease both;
          flex-wrap: wrap;
        }

        .hc-stat { text-align: center; }
        .hc-stat-num {
          font-family: 'Orbitron', sans-serif;
          font-size: 2rem; font-weight: 900;
          background: linear-gradient(135deg, var(--cyan), var(--blue));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .hc-stat-label {
          font-size: 0.8rem; letter-spacing: 2px;
          text-transform: uppercase; color: rgba(255,255,255,0.4);
          margin-top: 4px;
        }

        /* ── FEATURES ── */
        .hc-features-section {
          padding: 4rem 2rem 6rem;
          max-width: 1200px; margin: 0 auto;
        }

        .hc-section-title {
          text-align: center;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.75rem; letter-spacing: 4px;
          text-transform: uppercase; color: var(--cyan);
          margin-bottom: 1rem;
        }

        .hc-section-heading {
          text-align: center;
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(1.5rem, 3vw, 2.5rem);
          font-weight: 700; color: white;
          margin-bottom: 3.5rem;
        }

        .hc-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .hc-card {
          position: relative;
          padding: 2.5rem 2rem;
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.4s ease;
          cursor: default;
        }

        .hc-card::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(0,210,255,0.05), transparent);
          opacity: 0; transition: opacity 0.4s ease;
        }

        .hc-card:hover {
          transform: translateY(-8px);
          border-color: rgba(0,210,255,0.5);
          box-shadow: 0 20px 60px rgba(0,210,255,0.15), inset 0 0 30px rgba(0,210,255,0.04);
        }
        .hc-card:hover::before { opacity: 1; }

        .hc-card-corner {
          position: absolute; top: 0; right: 0;
          width: 60px; height: 60px;
          background: linear-gradient(225deg, rgba(0,210,255,0.15), transparent);
          clip-path: polygon(100% 0, 0 0, 100% 100%);
        }

        .hc-card-icon {
          font-size: 2.5rem; margin-bottom: 1.2rem;
          display: block;
          filter: drop-shadow(0 0 10px rgba(0,210,255,0.5));
          animation: floatIcon 3s ease-in-out infinite;
        }

        .hc-card:nth-child(2) .hc-card-icon { animation-delay: 0.5s; }
        .hc-card:nth-child(3) .hc-card-icon { animation-delay: 1s; }

        @keyframes floatIcon {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }

        .hc-card h3 {
          font-family: 'Orbitron', sans-serif;
          font-size: 1rem; font-weight: 700;
          letter-spacing: 1px; color: #d0f0ff;
          margin-bottom: 0.8rem;
        }

        .hc-card p {
          color: rgba(180,220,255,0.6);
          font-size: 0.95rem; line-height: 1.7;
          font-weight: 400;
        }

        .hc-card-tag {
          display: inline-block;
          margin-top: 1.2rem;
          padding: 0.25rem 0.8rem;
          font-size: 0.7rem; letter-spacing: 2px;
          text-transform: uppercase; color: var(--cyan);
          border: 1px solid rgba(0,210,255,0.25);
          border-radius: 4px;
          background: rgba(0,210,255,0.05);
        }

        /* ── EXTRA FEATURE CARDS ROW ── */
        .hc-extra-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .hc-mini-card {
          padding: 1.5rem;
          background: rgba(0,62,255,0.05);
          border: 1px solid rgba(0,62,255,0.2);
          border-radius: 12px;
          text-align: center;
          transition: all 0.3s ease;
        }

        .hc-mini-card:hover {
          border-color: rgba(0,210,255,0.4);
          background: rgba(0,210,255,0.06);
          transform: scale(1.03);
        }

        .hc-mini-card-icon { font-size: 1.8rem; margin-bottom: 0.6rem; }
        .hc-mini-card h4 {
          font-family: 'Orbitron', sans-serif;
          font-size: 0.75rem; letter-spacing: 1px;
          color: rgba(200,230,255,0.9); margin-bottom: 0.4rem;
        }
        .hc-mini-card p { font-size: 0.8rem; color: rgba(150,190,220,0.5); }

        /* ── CTA BANNER ── */
        .hc-cta-banner {
          margin: 2rem auto 5rem;
          max-width: 900px;
          padding: 3.5rem 3rem;
          border-radius: 20px;
          background: linear-gradient(135deg, rgba(0,210,255,0.08), rgba(0,62,255,0.08));
          border: 1px solid rgba(0,210,255,0.25);
          text-align: center;
          position: relative; overflow: hidden;
        }

        .hc-cta-banner::before {
          content: '';
          position: absolute; inset: -2px;
          border-radius: 22px;
          background: linear-gradient(135deg, rgba(0,210,255,0.3), transparent, rgba(0,62,255,0.3));
          z-index: -1;
        }

        .hc-cta-banner h2 {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(1.4rem, 3vw, 2rem);
          color: white; margin-bottom: 1rem;
        }

        .hc-cta-banner p {
          color: rgba(180,220,255,0.6);
          font-size: 1rem; margin-bottom: 2rem;
        }

        /* ── FOOTER ── */
        .hc-footer {
          padding: 2rem 3rem;
          border-top: 1px solid var(--border);
          display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: 1rem;
          background: rgba(2,11,24,0.8);
          backdrop-filter: blur(20px);
        }

        .hc-footer-copy {
          font-size: 0.85rem;
          color: rgba(255,255,255,0.3);
          letter-spacing: 1px;
        }

        .hc-footer-links { display: flex; gap: 1.5rem; }
        .hc-footer-links a {
          font-size: 0.85rem;
          color: rgba(0,210,255,0.5);
          text-decoration: none;
          transition: color 0.3s;
          letter-spacing: 1px;
        }
        .hc-footer-links a:hover { color: var(--cyan); }

        /* ── ANIMATIONS ── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── SCAN LINE OVERLAY ── */
        .hc-scanlines {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 1;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.03) 2px,
            rgba(0,0,0,0.03) 4px
          );
        }

        /* ── HEXAGON BG DECORATION ── */
        .hc-hex-bg {
          position: absolute;
          right: -100px; top: 50%;
          transform: translateY(-50%);
          opacity: 0.04;
          font-size: 25rem;
          pointer-events: none;
          user-select: none;
          line-height: 1;
        }

        @media (max-width: 640px) {
          .hc-nav { padding: 1rem 1.5rem; }
          .hc-stats { gap: 2rem; }
          .hc-footer { justify-content: center; text-align: center; }
        }
      `}</style>

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="hc-canvas" />

      {/* Scanlines overlay */}
      <div className="hc-scanlines" />

      {/* Mouse glow */}
      <div
        className="hc-cursor-glow"
        style={{ left: mousePos.x, top: mousePos.y }}
      />

      <div className="hc-wrap">

        {/* ── NAVBAR ── */}
        <nav className="hc-nav">
          <div className="hc-logo">
            <span>🛡</span>DigiCert
          </div>
          <div className="hc-nav-btns">
            <Link to="/login" className="hc-btn hc-btn-outline">Sign In</Link>
            <Link to="/register" className="hc-btn hc-btn-solid">Sign Up</Link>
          </div>
        </nav>

        {/* ── HERO ── */}
        <div className="hc-hero">
          <div className="hc-hex-bg">⬡</div>

          <div className="hc-badge">
            <div className="hc-badge-dot" />
            Trusted Certificate Authority — 2026
          </div>

          <h1 className="hc-title">
            <span className="hc-title-line1">Secure Digital</span>
            <span className="hc-title-line2">Certificate Verification</span>
          </h1>

          <p className="hc-subtitle">Fast &nbsp;•&nbsp; Encrypted &nbsp;•&nbsp; Tamper-Proof</p>

          <div className="hc-hero-cta">
            <Link to="/verify" className="hc-verify-btn">⚡ Verify Certificate</Link>
            <Link to="/register" className="hc-ghost-btn">Get Started →</Link>
          </div>
        </div>

        {/* ── STATS ── */}
        <div className="hc-stats">
          {[
            { num: "99.9%", label: "Uptime" },
            { num: "2M+", label: "Certs Issued" },
            { num: "256-bit", label: "Encryption" },
            { num: "<1s", label: "Verification" },
          ].map((s, i) => (
            <div className="hc-stat" key={i}>
              <div className="hc-stat-num">{s.num}</div>
              <div className="hc-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── FEATURES ── */}
        <div className="hc-features-section">
          <p className="hc-section-title">// Core Features</p>
          <h2 className="hc-section-heading">Everything You Need</h2>

          <div className="hc-cards">
            {[
              {
                icon: "🔐",
                title: "Secure Certificates",
                desc: "Every certificate is issued with AES-256 encryption and a unique cryptographic signature — impossible to forge.",
                tag: "Encrypted",
              },
              {
                icon: "⚡",
                title: "Fast Verification",
                desc: "Instant QR-based validation. Scan, verify, and trust — in under one second, from anywhere in the world.",
                tag: "Real-time",
              },
              {
                icon: "📊",
                title: "Admin Control Panel",
                desc: "Full admin dashboard to issue, revoke, and manage certificates with a complete audit trail.",
                tag: "Full Control",
              },
            ].map((card, i) => (
              <div className="hc-card" key={i}>
                <div className="hc-card-corner" />
                <span className="hc-card-icon">{card.icon}</span>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <span className="hc-card-tag">{card.tag}</span>
              </div>
            ))}
          </div>

          {/* Extra mini cards */}
          <div className="hc-extra-cards">
            {[
              { icon: "🌐", title: "Cloud Hosted", desc: "99.9% uptime SLA" },
              { icon: "🔍", title: "Audit Logs", desc: "Every action tracked" },
              { icon: "📱", title: "Mobile Ready", desc: "QR scan on any device" },
              { icon: "🤖", title: "API Access", desc: "Integrate anywhere" },
              { icon: "🔔", title: "Alerts", desc: "Expiry notifications" },
            ].map((m, i) => (
              <div className="hc-mini-card" key={i}>
                <div className="hc-mini-card-icon">{m.icon}</div>
                <h4>{m.title}</h4>
                <p>{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA BANNER ── */}
        <div className="hc-cta-banner" style={{ marginLeft: "auto", marginRight: "auto" }}>
          <h2>Ready to issue your first certificate?</h2>
          <p>Join thousands of institutions already using DigiCert for secure credential management.</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/register" className="hc-verify-btn">Create Account</Link>
            <Link to="/verify" className="hc-ghost-btn">Try Verification</Link>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer className="hc-footer">
          <div className="hc-footer-copy">© 2026 DigiCert • Secure Certificate System</div>
          <div className="hc-footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">API Docs</a>
            <a href="#">Support</a>
          </div>
        </footer>

      </div>
    </>
  );
};

export default Home;