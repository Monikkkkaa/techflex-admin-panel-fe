import React, { useEffect } from "react";
import {
  X,
  Building2,
  Mail,
  Phone,
  User,
  MessageCircle,
  Trash2,
  Calendar,
} from "lucide-react";

export function InquiryDetailModal({ inquiry, onClose, onDelete, isAdmin }) {
  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (inquiry) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inquiry, onClose]);

  if (!inquiry) return null;

  const phone = inquiry.phone || "";
  const cleanPhone = phone.replace(/\D/g, "");

  const formatDate = (val) => {
    if (!val) return "—";
    try {
      return new Date(val).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return val;
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-lg">
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="section-title-wrap">
              <span className="eyebrow">Lead Record</span>
              <span
                className={`status-pill ${
                  inquiry.status === "Closed"
                    ? "active"
                    : inquiry.status === "Contacted"
                    ? "pending"
                    : "draft"
                }`}
              >
                {inquiry.status || "New"}
              </span>
            </div>
            <h2>{inquiry.name}</h2>
            <p className="modal-subtitle">
              Received on {formatDate(inquiry.created_at || inquiry.createdAt)}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Details 2x2 Grid */}
        <div className="detail-grid" style={{ margin: "16px 0" }}>
          <div className="detail-item">
            <div className="stat-icon-wrap blue">
              <Building2 size={16} />
            </div>
            <span>Company</span>
            <strong>{inquiry.company || "Direct Individual"}</strong>
          </div>

          <div className="detail-item">
            <div className="stat-icon-wrap indigo">
              <Mail size={16} />
            </div>
            <span>Email</span>
            <strong>{inquiry.email || "No email"}</strong>
          </div>

          <div className="detail-item">
            <div className="stat-icon-wrap amber">
              <Phone size={16} />
            </div>
            <span>Phone</span>
            <strong>{inquiry.phone || "—"}</strong>
          </div>

          <div className="detail-item">
            <div className="stat-icon-wrap green">
              <User size={16} />
            </div>
            <span>Interest</span>
            <strong>{inquiry.interest || "General Inquiry"}</strong>
          </div>
        </div>

        {/* Message Box */}
        <div className="message-box">
          <span className="message-box-title">Requirement Message / Notes</span>
          <p className="message-box-body">
            {inquiry.message || "No specific requirement message was entered."}
          </p>
        </div>

        {/* Direct CTAs */}
        <div className="modal-actions" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {isAdmin && (
              <button
                type="button"
                className="delete-action-btn"
                style={{ padding: "8px 14px", gap: 6, fontSize: 13 }}
                onClick={onDelete}
              >
                <Trash2 size={15} /> Delete Lead
              </button>
            )}
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            {inquiry.email && (
              <a
                className="secondary-btn"
                href={`mailto:${inquiry.email}`}
                target="_blank"
                rel="noreferrer"
              >
                <Mail size={15} /> Email
              </a>
            )}
            {phone && (
              <>
                <a className="secondary-btn" href={`tel:${cleanPhone}`}>
                  <Phone size={15} /> Call
                </a>
                <a
                  className="primary-btn"
                  style={{ background: "#16a34a", borderColor: "#16a34a" }}
                  href={`https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
                    inquiry.name || ""
                  )}%2C%20thank%20you%20for%20contacting%20Techflex%20Plasto.`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

