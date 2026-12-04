import React from "react";
import {
  Mail,
  Phone,
  MessageCircle,
  Eye,
  Trash2,
  Building2,
  Calendar,
  Plus,
  RotateCw,
} from "lucide-react";

export function InquiriesTable({
  contacts = [],
  loading = false,
  onView,
  onUpdateStatus,
  onDelete,
  isAdmin,
  onAddNew,
}) {
  const formatDate = (val) => {
    if (!val) return "—";
    try {
      return new Date(val).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return val;
    }
  };

  if (loading) {
    return (
      <div className="empty-state inquiries-loading-state">
        <RotateCw size={32} className="spin-animate" style={{ color: "#00588f" }} />
        <p style={{ marginTop: 12, fontWeight: 600 }}>
          Syncing leads from Supabase Database...
        </p>
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <div className="empty-state inquiries-empty-state">
        <div className="empty-icon-circle">
          <Mail size={36} />
        </div>
        <h3>No Customer Inquiries Found</h3>
        <p>No leads match your current search query or status filter.</p>
        <button
          className="primary-btn"
          onClick={onAddNew}
          style={{ marginTop: "14px" }}
        >
          <Plus size={16} />
          Log New Customer Lead
        </button>
      </div>
    );
  }

  return (
    <div className="inquiries-table-container">
      {/* 1. Desktop & Tablet View (hidden on sm < 768px) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Customer Lead</th>
              <th>Company / Firm</th>
              <th>Product Interest</th>
              <th>Phone Number</th>
              <th>Lead Status</th>
              <th>Date Received</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((item) => {
              const id = item.id || item._id;
              const name = item.name || "Unnamed";
              const company = item.company || "—";
              const email = item.email || "";
              const phone = item.phone || "";
              const cleanPhone = phone.replace(/\D/g, "");
              const interest = item.interest || "General Inquiry";
              const status = item.status || "New";
              const dateStr = formatDate(item.created_at || item.createdAt);

              return (
                <tr key={id} className="inquiry-row">
                  {/* Customer Avatar & Name */}
                  <td>
                    <div className="customer-cell">
                      <div className="avatar">{name.charAt(0).toUpperCase()}</div>
                      <div className="customer-info-col">
                        <strong>{name}</strong>
                        <span className="customer-email">
                          {email || "No email provided"}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Company */}
                  <td>
                    <strong>{company}</strong>
                  </td>

                  {/* Interest Tag */}
                  <td>
                    <span className="material-tag">{interest}</span>
                  </td>

                  {/* Phone */}
                  <td className="nowrap-cell">
                    {phone ? (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="phone-link"
                        title="Click to dial"
                      >
                        <Phone size={12} /> {phone}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* Interactive Status Select */}
                  <td className="nowrap-cell">
                    <select
                      className={`status-select ${status.toLowerCase()}`}
                      value={status}
                      onChange={(e) => onUpdateStatus(id, e.target.value)}
                      aria-label="Change Lead Status"
                    >
                      <option value="New">New (Unattended)</option>
                      <option value="Contacted">Contacted / In Progress</option>
                      <option value="Closed">Closed / Converted</option>
                    </select>
                  </td>

                  {/* Date */}
                  <td className="nowrap-cell">
                    <span className="cell-sub">{dateStr}</span>
                  </td>

                  {/* Action Icons */}
                  <td>
                    <div
                      className="action-row"
                      style={{ justifyContent: "flex-end" }}
                    >
                      <button
                        type="button"
                        className="edit-action-btn"
                        onClick={() => onView(item)}
                        title="View Full Lead Details"
                      >
                        <Eye size={15} />
                      </button>

                      {phone && (
                        <>
                          <a
                            className="edit-action-btn"
                            href={`tel:${cleanPhone}`}
                            title="Direct Phone Call"
                          >
                            <Phone size={15} />
                          </a>
                          <a
                            className="approve-action-btn"
                            href={`https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
                              name
                            )}%2C%20thank%20you%20for%20contacting%20Techflex%20Plasto.`}
                            target="_blank"
                            rel="noreferrer"
                            title="Direct WhatsApp Chat"
                          >
                            <MessageCircle size={15} />
                          </a>
                        </>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-action-btn"
                          onClick={() => onDelete(id)}
                          title="Delete Lead (Admin only)"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 2. Mobile Responsive Card View (visible on sm < 768px) */}
      <div className="mobile-cards-list mobile-only-cards">
        {contacts.map((item) => {
          const id = item.id || item._id;
          const name = item.name || "Unnamed";
          const company = item.company || "—";
          const email = item.email || "";
          const phone = item.phone || "";
          const cleanPhone = phone.replace(/\D/g, "");
          const interest = item.interest || "General Inquiry";
          const status = item.status || "New";
          const message = item.message || "";
          const dateStr = formatDate(item.created_at || item.createdAt);

          return (
            <div key={id} className="inquiry-mobile-card">
              {/* Top Bar: Avatar + Name + Status */}
              <div className="card-top-bar">
                <div className="customer-cell">
                  <div className="avatar">{name.charAt(0).toUpperCase()}</div>
                  <div className="customer-info-col">
                    <strong style={{ fontSize: 14 }}>{name}</strong>
                    {company !== "—" && (
                      <span className="party-name-sub">
                        <Building2 size={11} /> {company}
                      </span>
                    )}
                  </div>
                </div>

                <select
                  className={`status-select ${status.toLowerCase()}`}
                  value={status}
                  onChange={(e) => onUpdateStatus(id, e.target.value)}
                  style={{ width: "auto", fontSize: 11.5 }}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Tags & Meta Row */}
              <div className="card-tags-row">
                <span className="material-tag">{interest}</span>
                <span className="date-sub">
                  <Calendar size={11} /> {dateStr}
                </span>
              </div>

              {/* Message Snippet */}
              {message && (
                <p className="card-remarks-line">
                  <strong>Requirement:</strong> {message}
                </p>
              )}

              {/* Action Buttons Row */}
              <div className="card-actions-row">
                {phone && (
                  <>
                    <a
                      className="mobile-btn edit"
                      href={`tel:${cleanPhone}`}
                    >
                      <Phone size={13} /> Call
                    </a>
                    <a
                      className="mobile-btn approve"
                      href={`https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
                        name
                      )}%2C%20thank%20you%20for%20contacting%20Techflex%20Plasto.`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                  </>
                )}
                <button
                  type="button"
                  className="mobile-btn edit"
                  onClick={() => onView(item)}
                >
                  <Eye size={13} /> View
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="mobile-btn delete"
                    onClick={() => onDelete(id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

