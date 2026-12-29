import React, { useState, useEffect } from "react";
import { Factory, Boxes, Receipt, CheckCircle2 } from "lucide-react";

export function SecurityBadgeCard() {
  const [activePillar, setActivePillar] = useState(0);

  const pillars = [
    {
      icon: <Factory size={18} />,
      title: "Daily Production & Wastage",
      desc: "Instant bag-to-Kg gross, lumps & net finished output tracking",
      metric: "Auto Shift Calc",
      tone: "sky",
    },
    {
      icon: <Boxes size={18} />,
      title: "Godown Stock & Job-Work",
      desc: "Live material inward, dispatches & 1% process loss reconciliation",
      metric: "Zero Stock Drift",
      tone: "emerald",
    },
    {
      icon: <Receipt size={18} />,
      title: "18% GST Billing & Leads",
      desc: "One-click CGST/SGST/IGST tax invoices & buyer inquiry CRM",
      metric: "Print-Ready GST",
      tone: "gold",
    },
  ];

  // Gentle auto-cycling highlight across the 3 plant pillars
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePillar((prev) => (prev + 1) % pillars.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [pillars.length]);

  return (
    <div className="exec-showcase-card">
      <div className="showcase-glow-orb orb-1" />
      <div className="showcase-glow-orb orb-2" />

      {/* Top Executive Preview Header + Live Pulse */}
      <div className="exec-card-header">
        <div>
          <span className="exec-kicker">Admin Command Suite</span>
          <h3 className="exec-title">Everything Your Floor Runs On</h3>
        </div>
        <span className="exec-status-chip">
          <span className="showcase-live-dot" />
          <span>Plant Ready</span>
        </span>
      </div>

      {/* Animated SVG Production Flow Wave */}
      <div className="exec-wave-box" aria-hidden="true">
        <svg
          viewBox="0 0 400 84"
          preserveAspectRatio="none"
          className="exec-wave-svg"
        >
          <defs>
            <linearGradient id="tfWaveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="tfWaveStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#f5c96b" />
            </linearGradient>
            <linearGradient id="tfPulseTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#f5c96b" stopOpacity="0" />
            </linearGradient>
            <filter id="tfGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Horizontal Chart Guide Lines */}
          <line x1="0" y1="22" x2="400" y2="22" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1="0" y1="48" x2="400" y2="48" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />

          {/* Area Fill */}
          <path
            d="M0,58 C45,55 75,26 120,34 C165,42 195,14 245,22 C295,30 335,10 400,16 L400,84 L0,84 Z"
            fill="url(#tfWaveFill)"
            className="exec-wave-area"
          />

          {/* Base Gradient Curve */}
          <path
            id="tfFlowCurve"
            d="M0,58 C45,55 75,26 120,34 C165,42 195,14 245,22 C295,30 335,10 400,16"
            fill="none"
            stroke="url(#tfWaveStroke)"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="exec-wave-line"
          />

          {/* Continuous Flowing Light Streak Along Curve */}
          <path
            d="M0,58 C45,55 75,26 120,34 C165,42 195,14 245,22 C295,30 335,10 400,16"
            fill="none"
            stroke="url(#tfPulseTrail)"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="exec-wave-flow-streak"
          />

          {/* Milestone Nodes with Expanding Ripple Rings */}
          <circle cx="120" cy="34" r="8" fill="none" stroke="#38bdf8" strokeWidth="1.5" className="exec-node-ripple n1" />
          <circle cx="120" cy="34" r="4" fill="#38bdf8" className="exec-wave-node n1" />

          <circle cx="245" cy="22" r="8" fill="none" stroke="#34d399" strokeWidth="1.5" className="exec-node-ripple n2" />
          <circle cx="245" cy="22" r="4" fill="#34d399" className="exec-wave-node n2" />

          <circle cx="385" cy="16" r="9" fill="none" stroke="#f5c96b" strokeWidth="1.5" className="exec-node-ripple n3" />
          <circle cx="385" cy="16" r="4.5" fill="#f5c96b" className="exec-wave-node n3" />

          {/* Glowing Particle Riding the Curve */}
          <circle r="4.5" fill="#ffffff" filter="url(#tfGlow)">
            <animateMotion
              dur="3.4s"
              repeatCount="indefinite"
              path="M0,58 C45,55 75,26 120,34 C165,42 195,14 245,22 C295,30 335,10 400,16"
            />
          </circle>
        </svg>
        <div className="exec-wave-labels">
          <span className={activePillar === 0 ? "wave-lbl-active" : ""}>Inward</span>
          <span className={activePillar === 0 ? "wave-lbl-active" : ""}>Extrusion</span>
          <span className={activePillar === 1 ? "wave-lbl-active" : ""}>Godown Stock</span>
          <span className={activePillar === 2 ? "wave-lbl-active" : ""}>GST Dispatch</span>
        </div>
      </div>

      {/* Interactive 3 Executive Pillars */}
      <div className="exec-pillars-list">
        {pillars.map((item, idx) => {
          const isActive = activePillar === idx;
          return (
            <div
              key={item.title}
              className={`exec-pillar-row tone-${item.tone} ${
                isActive ? "active" : ""
              }`}
              onMouseEnter={() => setActivePillar(idx)}
            >
              <div className="exec-pillar-icon">{item.icon}</div>
              <div className="exec-pillar-copy">
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
              </div>
              <span className="exec-pillar-badge">{item.metric}</span>
            </div>
          );
        })}
      </div>

      <div className="exec-card-footer">
        <CheckCircle2 size={14} className="exec-check-icon" />
        <span>Built exclusively for Techflex Plasto Admin Operations</span>
      </div>
    </div>
  );
}

export default SecurityBadgeCard;

