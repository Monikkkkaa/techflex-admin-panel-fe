import React, { useState, useEffect } from "react";
import { X, Check, UserPlus } from "lucide-react";

export function CreateLeadModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    interest: "PP Raffia Granules",
    message: "",
  });
  const [errors, setErrors] = useState({});

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.name.trim()) errs.name = "Customer name is required.";
    if (!formData.phone.trim()) {
      errs.phone = "Phone number is required.";
    } else if (formData.phone.replace(/\D/g, "").length < 10) {
      errs.phone = "Please enter a valid 10-digit phone number.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onSave({
      ...formData,
      name: formData.name.trim(),
      company: formData.company.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
      status: "New",
    });
  };

  if (!isOpen) return null;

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
            <span className="eyebrow">CRM Lead Capture</span>
            <h2>Log Customer Lead / Walk-In</h2>
            <p className="modal-subtitle">
              Record telephone inquiry, client visit, or sample request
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="entry-form">
          <div className="form-grid-2">
            <label>
              <span>Contact Name *</span>
              <input
                type="text"
                placeholder="e.g. Vikram Patel"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                required
              />
              {errors.name && <span className="field-err">{errors.name}</span>}
            </label>

            <label>
              <span>Company / Firm Name</span>
              <input
                type="text"
                placeholder="e.g. Patel Woven Sacks"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Phone / WhatsApp *</span>
              <input
                type="tel"
                placeholder="e.g. 9825012345"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({ ...formData, phone: e.target.value });
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
                required
              />
              {errors.phone && <span className="field-err">{errors.phone}</span>}
            </label>

            <label>
              <span>Email Address</span>
              <input
                type="email"
                placeholder="e.g. vikram@patelsacks.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </label>
          </div>

          <label>
            <span>Product / Service of Interest</span>
            <select
              value={formData.interest}
              onChange={(e) =>
                setFormData({ ...formData, interest: e.target.value })
              }
            >
              <option value="PP Raffia Granules">
                PP Raffia Granules (Natural / White)
              </option>
              <option value="RP Granules">RP Granules (Jet Black)</option>
              <option value="HDPE Blow Granules">
                HDPE Blow Granules (Royal Blue)
              </option>
              <option value="Job-work Extrusion">
                Job-work Extrusion &amp; Granulation
              </option>
              <option value="Colour Compounding">
                Masterbatch &amp; Colour Compounding
              </option>
              <option value="Bulk Purchase">
                Bulk Purchase (20+ MT Supply Contract)
              </option>
            </select>
          </label>

          <label>
            <span>Message / Requirement Details</span>
            <textarea
              rows={3}
              placeholder="e.g. Customer requires 10 MT sample delivery in Kalol GIDC next Monday."
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
            />
          </label>

          {/* Footer Actions */}
          <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              Save Customer Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

