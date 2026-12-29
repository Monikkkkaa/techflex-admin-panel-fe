import React, { useState } from "react";
import {
  Database,
  Building2,
  Boxes,
  Palette,
  Scale,
  Plus,
  Trash2,
  Edit3,
  Search,
  Download,
  X,
  Check,
  Phone,
  MapPin,
  Clock3,
  ShieldAlert,
  Eye,
  RotateCw,
  Sun,
  Moon,
  Copy,
  Hash,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { AuditTrail } from "./audit/AuditTrail";

export function MasterData({
  parties = [],
  materials = [],
  colours = [],
  bagSizes = [],
  shifts = [],
  auditLogs = [],
  onAddParty,
  onUpdateParty,
  onDeleteParty,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onAddColour,
  onUpdateColour,
  onDeleteColour,
  onAddBagSize,
  onUpdateBagSize,
  onDeleteBagSize,
  onAddShift,
  onUpdateShift,
  onDeleteShift,
  onRefreshMasterData,
  isRefreshing = false,
  isAdmin,
}) {
  const [activeSubTab, setActiveSubTab] = useState("parties");
  const [search, setSearch] = useState("");

  // Modals state
  const [modalType, setModalType] = useState(null); // 'parties' | 'materials' | 'colours' | 'bagSizes' | 'shifts'
  const [editingItem, setEditingItem] = useState(null);

  // Filtered lists based on search (handling both snake_case from DB and camelCase)
  const filteredParties = parties.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const type = p.party_type || p.type || "";
    return (
      p.name?.toLowerCase().includes(q) ||
      type.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.gstin?.toLowerCase().includes(q) ||
      p.address?.toLowerCase().includes(q)
    );
  });

  const filteredMaterials = materials.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const uom = m.default_uom || m.defaultUnit || "";
    return (
      m.name?.toLowerCase().includes(q) ||
      m.category?.toLowerCase().includes(q) ||
      uom.toLowerCase().includes(q)
    );
  });

  const filteredColours = colours.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.hex?.toLowerCase().includes(q) ||
      c.shade?.toLowerCase().includes(q)
    );
  });

  const filteredBagSizes = bagSizes.filter((b) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const wt = String(b.weight_kg ?? b.weightKg ?? "");
    return b.name?.toLowerCase().includes(q) || wt.includes(q);
  });

  const filteredShifts = shifts.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const start = s.start_time || s.startTime || "";
    const end = s.end_time || s.endTime || "";
    return (
      s.name?.toLowerCase().includes(q) ||
      start.toLowerCase().includes(q) ||
      end.toLowerCase().includes(q)
    );
  });

  // Exports
  const handleExport = () => {
    if (activeSubTab === "parties") {
      exportToCSV(
        "Techflex_Master_Parties",
        [
          { header: "Party Name", key: "name" },
          { header: "Type", accessor: (p) => p.party_type || p.type || "Client" },
          { header: "Phone", key: "phone" },
          { header: "GSTIN", key: "gstin" },
          { header: "Address", key: "address" },
        ],
        filteredParties
      );
    } else if (activeSubTab === "materials") {
      exportToCSV(
        "Techflex_Master_Materials",
        [
          { header: "Material Name", key: "name" },
          { header: "Category / Grade", key: "category" },
          { header: "Default Unit", accessor: (m) => m.default_uom || m.defaultUnit || "Kg" },
        ],
        filteredMaterials
      );
    } else if (activeSubTab === "colours") {
      exportToCSV(
        "Techflex_Master_Colours",
        [
          { header: "Colour Name", key: "name" },
          { header: "Hex Code", key: "hex" },
          { header: "Shade Description", key: "shade" },
        ],
        filteredColours
      );
    } else if (activeSubTab === "bagSizes") {
      exportToCSV(
        "Techflex_Master_Bag_Sizes",
        [
          { header: "Bag Type", key: "name" },
          { header: "Configured Weight (Kg)", accessor: (b) => b.weight_kg ?? b.weightKg },
        ],
        filteredBagSizes
      );
    } else if (activeSubTab === "shifts") {
      exportToCSV(
        "Techflex_Master_Shifts",
        [
          { header: "Shift Name", key: "name" },
          { header: "Start Time", accessor: (s) => s.start_time || s.startTime },
          { header: "End Time", accessor: (s) => s.end_time || s.endTime },
          {
            header: "Crosses Midnight",
            accessor: (s) => (s.crosses_midnight ?? s.crossesMidnight ? "Yes" : "No"),
          },
        ],
        filteredShifts
      );
    } else if (activeSubTab === "audit") {
      exportToCSV(
        "Techflex_System_Audit_Trail",
        [
          { header: "Timestamp", accessor: (l) => new Date(l.createdAt || l.created_at).toLocaleString("en-IN") },
          { header: "Action", key: "action" },
          { header: "Entity", accessor: (l) => l.entityName || l.entity_name },
          { header: "User", accessor: (l) => l.userEmail || l.user_email },
          { header: "Details", key: "details" },
        ],
        auditLogs
      );
    }
  };

  const openAdd = (type) => {
    setEditingItem(null);
    setModalType(type);
  };

  const openEdit = (type, item) => {
    setEditingItem(item);
    setModalType(type);
  };

  const closeModal = () => {
    setModalType(null);
    setEditingItem(null);
  };

  return (
    <div className="module-container">
      {/* Header */}
      <div className="section-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="eyebrow">System Configuration</span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "#f0fdf4",
                color: "#16a34a",
                border: "1px solid #bbf7d0",
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 999,
              }}
            >
              <Database size={12} /> Supabase PostgreSQL Connected
            </span>
          </div>
          <h2>Master Data Management</h2>
          <p>
            Configure clients, suppliers, materials, colours, bag sizes, factory shifts, and review live audit trail.
          </p>
        </div>

        <div className="header-actions">
          {onRefreshMasterData && (
            <button
              className="secondary-btn"
              onClick={onRefreshMasterData}
              disabled={isRefreshing}
              title="Sync live records from Supabase PostgreSQL"
            >
              <RotateCw size={15} className={isRefreshing ? "spin-animate" : ""} />
              {isRefreshing ? "Syncing..." : "Sync DB"}
            </button>
          )}

          <button className="secondary-btn" onClick={handleExport} title="Download CSV report of current tab">
            <Download size={15} />
            Export CSV
          </button>

          {activeSubTab !== "audit" && (
            <button className="primary-btn" onClick={() => openAdd(activeSubTab)}>
              <Plus size={16} />
              Add New{" "}
              {activeSubTab === "parties"
                ? "Party"
                : activeSubTab === "materials"
                ? "Material"
                : activeSubTab === "colours"
                ? "Colour"
                : activeSubTab === "bagSizes"
                ? "Bag Size"
                : "Shift"}
            </button>
          )}
        </div>
      </div>

      {/* Sub Tabs Bar with Badge Counts (Responsive horizontal touch-scroll) */}
      <div className="subtabs-bar">
        <button
          className={`subtab-btn ${activeSubTab === "parties" ? "active" : ""}`}
          onClick={() => {
            setActiveSubTab("parties");
            setSearch("");
          }}
        >
          <Building2 size={16} />
          Parties & Clients ({parties.length})
        </button>

        <button
          className={`subtab-btn ${activeSubTab === "materials" ? "active" : ""}`}
          onClick={() => {
            setActiveSubTab("materials");
            setSearch("");
          }}
        >
          <Boxes size={16} />
          Materials ({materials.length})
        </button>

        <button
          className={`subtab-btn ${activeSubTab === "colours" ? "active" : ""}`}
          onClick={() => {
            setActiveSubTab("colours");
            setSearch("");
          }}
        >
          <Palette size={16} />
          Colours ({colours.length})
        </button>

        <button
          className={`subtab-btn ${activeSubTab === "bagSizes" ? "active" : ""}`}
          onClick={() => {
            setActiveSubTab("bagSizes");
            setSearch("");
          }}
        >
          <Scale size={16} />
          Bag Sizes ({bagSizes.length})
        </button>

        <button
          className={`subtab-btn ${activeSubTab === "shifts" ? "active" : ""}`}
          onClick={() => {
            setActiveSubTab("shifts");
            setSearch("");
          }}
        >
          <Clock3 size={16} />
          Factory Shifts ({shifts.length})
        </button>

        {isAdmin && (
          <button
            className={`subtab-btn ${activeSubTab === "audit" ? "active" : ""}`}
            onClick={() => {
              setActiveSubTab("audit");
              setSearch("");
            }}
          >
            <ShieldAlert size={16} />
            Audit Trail ({auditLogs.length})
          </button>
        )}
      </div>

      {/* Main Content Card */}
      <div className="content-card">
        {/* Search Toolbar */}
        {activeSubTab !== "audit" && (
          <div className="toolbar master-toolbar" style={{ marginBottom: 18 }}>
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder={`Search in ${activeSubTab}... (name, phone, details)`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="clear-icon-btn"
                  onClick={() => setSearch("")}
                  title="Clear Search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <span className="master-record-count">
              Showing{" "}
              {activeSubTab === "parties"
                ? filteredParties.length
                : activeSubTab === "materials"
                ? filteredMaterials.length
                : activeSubTab === "colours"
                ? filteredColours.length
                : activeSubTab === "bagSizes"
                ? filteredBagSizes.length
                : filteredShifts.length}{" "}
              records
            </span>
          </div>
        )}

        {/* Tab 1: Parties */}
        {activeSubTab === "parties" && (
          filteredParties.length === 0 ? (
            <div className="empty-state">
              <Building2 size={44} className="empty-icon" />
              <h3>No Parties Found</h3>
              <p>Add clients, suppliers, and job-workers to start tracking production and dispatches.</p>
            </div>
          ) : (
            <>
              <div className="table-wrap desktop-only-table">
                <table>
                  <thead>
                    <tr>
                      <th>Party / Company Name</th>
                      <th>Type</th>
                      <th>Phone</th>
                      <th>GSTIN</th>
                      <th>Address</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParties.map((p) => {
                      const pType = p.party_type || p.type || "Client";
                      const badgeClass =
                        pType === "Supplier" ? "supplier" : pType === "Job-worker" ? "job-worker" : "client";

                      return (
                        <tr key={p.id}>
                          <td>
                            <div className="customer-cell">
                              <div className="avatar mini-avatar">{(p.name || "P").charAt(0).toUpperCase()}</div>
                              <div>
                                <strong>{p.name}</strong>
                                {p.is_active === false && (
                                  <span style={{ marginLeft: 6, fontSize: 10, color: "#dc2626" }}>(Inactive)</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`party-type-badge ${badgeClass}`}>{pType}</span>
                          </td>
                          <td>
                            {p.phone ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13 }}>
                                <Phone size={13} color="#64748b" /> {p.phone}
                              </span>
                            ) : (
                              <span className="cell-sub">—</span>
                            )}
                          </td>
                          <td>
                            {p.gstin ? (
                              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.5, color: "#0f172a" }}>
                                {p.gstin}
                              </span>
                            ) : (
                              <span className="cell-sub">—</span>
                            )}
                          </td>
                          <td>
                            {p.address ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13 }}>
                                <MapPin size={13} color="#64748b" /> {p.address}
                              </span>
                            ) : (
                              <span className="cell-sub">—</span>
                            )}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="action-row" style={{ justifyContent: "flex-end" }}>
                              <button className="icon-btn" onClick={() => openEdit("parties", p)} title="Edit Party">
                                <Edit3 size={15} />
                              </button>
                              {isAdmin && (
                                <button
                                  className="icon-btn text-danger"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete ${p.name}?`)) {
                                      onDeleteParty(p.id);
                                    }
                                  }}
                                  title="Delete Party"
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

              <div className="mobile-cards-list mobile-only-cards">
                {filteredParties.map((p) => {
                  const pType = p.party_type || p.type || "Client";
                  const badgeClass =
                    pType === "Supplier" ? "supplier" : pType === "Job-worker" ? "job-worker" : "client";

                  return (
                    <div key={p.id} className="production-mobile-card">
                      <div className="card-top-bar">
                        <div className="customer-cell">
                          <div className="avatar mini-avatar">{(p.name || "P").charAt(0).toUpperCase()}</div>
                          <strong>{p.name}</strong>
                        </div>
                        <span className={`party-type-badge ${badgeClass}`}>{pType}</span>
                      </div>
                      <div className="card-tags-row">
                        {p.phone && (
                          <span className="party-name-sub">
                            <Phone size={12} /> {p.phone}
                          </span>
                        )}
                        {p.gstin && <span className="batch-pill">{p.gstin}</span>}
                      </div>
                      {p.address && (
                        <p className="card-remarks-line">
                          <MapPin size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                          {p.address}
                        </p>
                      )}
                      <div className="card-actions-row">
                        <button type="button" className="mobile-btn edit" onClick={() => openEdit("parties", p)}>
                          <Edit3 size={14} /> Edit
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="mobile-btn delete"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete ${p.name}?`)) {
                                onDeleteParty(p.id);
                              }
                            }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )
        )}

        {/* Tab 2: Materials */}
        {activeSubTab === "materials" && (
          filteredMaterials.length === 0 ? (
            <div className="empty-state">
              <Boxes size={44} className="empty-icon" />
              <h3>No Materials Found</h3>
              <p>Add polymer granules, reprocessed plastics, and virgin materials to master data.</p>
            </div>
          ) : (
            <>
              <div className="table-wrap desktop-only-table">
                <table>
                  <thead>
                    <tr>
                      <th>Material Name</th>
                      <th>Category / Grade</th>
                      <th>Base Measurement Unit</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMaterials.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong>
                        </td>
                        <td>
                          <span className="material-tag">{m.category || "General"}</span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: 13, color: "#00588f" }}>
                            {m.default_uom || m.defaultUnit || "Kg"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className="action-row" style={{ justifyContent: "flex-end" }}>
                            <button className="icon-btn" onClick={() => openEdit("materials", m)} title="Edit Material">
                              <Edit3 size={15} />
                            </button>
                            {isAdmin && (
                              <button
                                className="icon-btn text-danger"
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete ${m.name}?`)) {
                                    onDeleteMaterial(m.id);
                                  }
                                }}
                                title="Delete Material"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mobile-cards-list mobile-only-cards">
                {filteredMaterials.map((m) => (
                  <div key={m.id} className="production-mobile-card">
                    <div className="card-top-bar">
                      <strong className="card-party-title" style={{ margin: 0 }}>{m.name}</strong>
                      <span className="weight-highlight-pill">{m.default_uom || m.defaultUnit || "Kg"}</span>
                    </div>
                    <div className="card-tags-row" style={{ marginTop: 8 }}>
                      <span className="material-tag">{m.category || "General"}</span>
                    </div>
                    <div className="card-actions-row">
                      <button type="button" className="mobile-btn edit" onClick={() => openEdit("materials", m)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="mobile-btn delete"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete ${m.name}?`)) {
                              onDeleteMaterial(m.id);
                            }
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        )}

        {/* Tab 3: Colours */}
        {activeSubTab === "colours" && (
          filteredColours.length === 0 ? (
            <div className="empty-state">
              <Palette size={44} className="empty-icon" />
              <h3>No Colours Found</h3>
              <p>Add colour masterbatch shades and granules palettes.</p>
            </div>
          ) : (
            <>
              <div className="table-wrap desktop-only-table">
                <table>
                  <thead>
                    <tr>
                      <th>Colour Swatch</th>
                      <th>Colour Name</th>
                      <th>Shade Description</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredColours.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className="color-swatch-box">
                            <span
                              className="swatch-circle"
                              style={{ backgroundColor: c.hex || "#ccc", border: "1px solid #94a3b8" }}
                            />
                            <code>{c.hex || "#-"}</code>
                          </div>
                        </td>
                        <td>
                          <strong className="colour-tag">{c.name}</strong>
                        </td>
                        <td>{c.shade || "—"}</td>
                        <td style={{ textAlign: "right" }}>
                          <div className="action-row" style={{ justifyContent: "flex-end" }}>
                            <button className="icon-btn" onClick={() => openEdit("colours", c)} title="Edit Colour">
                              <Edit3 size={15} />
                            </button>
                            {isAdmin && (
                              <button
                                className="icon-btn text-danger"
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete ${c.name}?`)) {
                                    onDeleteColour(c.id);
                                  }
                                }}
                                title="Delete Colour"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mobile-cards-list mobile-only-cards">
                {filteredColours.map((c) => (
                  <div key={c.id} className="production-mobile-card">
                    <div className="card-top-bar">
                      <div className="color-swatch-box">
                        <span
                          className="swatch-circle"
                          style={{ backgroundColor: c.hex || "#ccc", border: "1px solid #94a3b8" }}
                        />
                        <strong>{c.name}</strong>
                      </div>
                      <code>{c.hex || "#-"}</code>
                    </div>
                    {c.shade && <p className="card-remarks-line">{c.shade}</p>}
                    <div className="card-actions-row">
                      <button type="button" className="mobile-btn edit" onClick={() => openEdit("colours", c)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="mobile-btn delete"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete ${c.name}?`)) {
                              onDeleteColour(c.id);
                            }
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        )}

        {/* Tab 4: Bag Sizes */}
        {activeSubTab === "bagSizes" && (
          filteredBagSizes.length === 0 ? (
            <div className="empty-state">
              <Scale size={44} className="empty-icon" />
              <h3>No Bag Sizes Found</h3>
              <p>Configure packaging weights (e.g. 25 Kg standard, 50 Kg jumbo).</p>
            </div>
          ) : (
            <>
              <div className="table-wrap desktop-only-table">
                <table>
                  <thead>
                    <tr>
                      <th>Packaging / Bag Name</th>
                      <th>Standard Weight (Kg)</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBagSizes.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.name}</strong>
                        </td>
                        <td>
                          <span className="weight-highlight-pill">{b.weight_kg ?? b.weightKg} Kg</span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className="action-row" style={{ justifyContent: "flex-end" }}>
                            <button className="icon-btn" onClick={() => openEdit("bagSizes", b)} title="Edit Bag Size">
                              <Edit3 size={15} />
                            </button>
                            {isAdmin && (
                              <button
                                className="icon-btn text-danger"
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete ${b.name}?`)) {
                                    onDeleteBagSize(b.id);
                                  }
                                }}
                                title="Delete Bag Size"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mobile-cards-list mobile-only-cards">
                {filteredBagSizes.map((b) => (
                  <div key={b.id} className="production-mobile-card">
                    <div className="card-top-bar">
                      <strong>{b.name}</strong>
                      <span className="weight-highlight-pill">{b.weight_kg ?? b.weightKg} Kg</span>
                    </div>
                    <div className="card-actions-row">
                      <button type="button" className="mobile-btn edit" onClick={() => openEdit("bagSizes", b)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="mobile-btn delete"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete ${b.name}?`)) {
                              onDeleteBagSize(b.id);
                            }
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        )}

        {/* Tab 5: Shifts */}
        {activeSubTab === "shifts" && (
          filteredShifts.length === 0 ? (
            <div className="empty-state">
              <Clock3 size={44} className="empty-icon" />
              <h3>No Shifts Configured</h3>
              <p>Set up factory production shifts (Day Shift, Night Shift).</p>
            </div>
          ) : (
            <>
              <div className="table-wrap desktop-only-table">
                <table>
                  <thead>
                    <tr>
                      <th>Shift Name</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Overnight Cross-Midnight</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredShifts.map((s) => {
                      const crosses = s.crosses_midnight ?? s.crossesMidnight ?? false;
                      return (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.name}</strong>
                          </td>
                          <td>{s.start_time || s.startTime}</td>
                          <td>{s.end_time || s.endTime}</td>
                          <td>
                            {crosses ? (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  background: "#fef3c7",
                                  color: "#92400e",
                                  padding: "3px 9px",
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}
                              >
                                <Moon size={12} /> Crosses Midnight (Overnight)
                              </span>
                            ) : (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  background: "#e0f2fe",
                                  color: "#0369a1",
                                  padding: "3px 9px",
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}
                              >
                                <Sun size={12} /> Standard Day Shift
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="action-row" style={{ justifyContent: "flex-end" }}>
                              <button className="icon-btn" onClick={() => openEdit("shifts", s)} title="Edit Shift">
                                <Edit3 size={15} />
                              </button>
                              {isAdmin && (
                                <button
                                  className="icon-btn text-danger"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete ${s.name}?`)) {
                                      onDeleteShift(s.id);
                                    }
                                  }}
                                  title="Delete Shift"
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

              <div className="mobile-cards-list mobile-only-cards">
                {filteredShifts.map((s) => {
                  const crosses = s.crosses_midnight ?? s.crossesMidnight ?? false;
                  return (
                    <div key={s.id} className="production-mobile-card">
                      <div className="card-top-bar">
                        <strong>{s.name}</strong>
                        {crosses ? (
                          <span className="batch-pill">Overnight</span>
                        ) : (
                          <span className="material-tag">Day Shift</span>
                        )}
                      </div>
                      <div className="card-tags-row" style={{ marginTop: 6 }}>
                        <span className="date-sub">
                          <Clock3 size={12} /> {s.start_time || s.startTime} — {s.end_time || s.endTime}
                        </span>
                      </div>
                      <div className="card-actions-row">
                        <button type="button" className="mobile-btn edit" onClick={() => openEdit("shifts", s)}>
                          <Edit3 size={14} /> Edit
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="mobile-btn delete"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete ${s.name}?`)) {
                                onDeleteShift(s.id);
                              }
                            }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )
        )}

        {/* Tab 6: Security & Audit Trail */}
        {activeSubTab === "audit" && (
          <AuditTrail
            logs={auditLogs}
            onRefresh={onRefreshMasterData}
            isRefreshing={isRefreshing}
            isAdmin={isAdmin}
          />
        )}
      </div>

      {/* Generic Master Item Modal */}
      {modalType && (
        <MasterItemModal
          type={modalType}
          initialData={editingItem}
          onClose={closeModal}
          onSave={(data) => {
            if (modalType === "parties") {
              editingItem ? onUpdateParty(editingItem.id, data) : onAddParty(data);
            } else if (modalType === "materials") {
              editingItem ? onUpdateMaterial(editingItem.id, data) : onAddMaterial(data);
            } else if (modalType === "colours") {
              editingItem ? onUpdateColour(editingItem.id, data) : onAddColour(data);
            } else if (modalType === "bagSizes") {
              editingItem ? onUpdateBagSize(editingItem.id, data) : onAddBagSize(data);
            } else if (modalType === "shifts") {
              editingItem ? onUpdateShift(editingItem.id, data) : onAddShift(data);
            }
            closeModal();
          }}
        />
      )}
    </div>
  );
}

// Master Data Modal Form
function MasterItemModal({ type, initialData, onClose, onSave }) {
  const [formData, setFormData] = useState(() => {
    if (type === "parties") {
      return {
        name: initialData?.name || "",
        type: initialData?.party_type || initialData?.type || "Client",
        phone: initialData?.phone || "",
        address: initialData?.address || "",
        gstin: initialData?.gstin || "",
      };
    } else if (type === "materials") {
      return {
        name: initialData?.name || "",
        category: initialData?.category || "",
        defaultUnit: initialData?.default_uom || initialData?.defaultUnit || "Kg",
      };
    } else if (type === "colours") {
      return {
        name: initialData?.name || "",
        hex: initialData?.hex || "#00588f",
        shade: initialData?.shade || "",
      };
    } else if (type === "shifts") {
      return {
        name: initialData?.name || "",
        start_time: initialData?.start_time || initialData?.startTime || "08:00:00",
        end_time: initialData?.end_time || initialData?.endTime || "20:00:00",
        crosses_midnight: initialData?.crosses_midnight ?? initialData?.crossesMidnight ?? false,
      };
    } else {
      return {
        name: initialData?.name || "",
        weightKg: initialData?.weight_kg ?? initialData?.weightKg ?? 25,
      };
    }
  });

  const [err, setErr] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErr("Name is required.");
      return;
    }
    if (type === "bagSizes" && (!formData.weightKg || Number(formData.weightKg) <= 0)) {
      setErr("Weight in Kg must be greater than 0.");
      return;
    }

    if (type === "parties") {
      onSave({
        ...formData,
        party_type: formData.type,
      });
    } else if (type === "materials") {
      onSave({
        ...formData,
        default_uom: formData.defaultUnit,
      });
    } else if (type === "bagSizes") {
      onSave({
        ...formData,
        weight_kg: Number(formData.weightKg),
      });
    } else {
      onSave(formData);
    }
  };

  const titleMap = {
    parties: "Company / Party",
    materials: "Material",
    colours: "Colour Shade",
    bagSizes: "Bag Size & Weight",
    shifts: "Factory Shift",
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="eyebrow">Master Configuration</span>
            <h2>{initialData ? `Edit ${titleMap[type]}` : `Add New ${titleMap[type]}`}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            <span>Name *</span>
            <input
              type="text"
              placeholder={`Enter ${titleMap[type]} name`}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </label>

          {type === "parties" && (
            <>
              <label>
                <span>Party Category Type</span>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Client">Client / Customer</option>
                  <option value="Supplier">Supplier / Raw Material Vendor</option>
                  <option value="Job-worker">Job-worker Partner</option>
                </select>
              </label>

              <div className="form-grid-2">
                <label>
                  <span>Phone Number</span>
                  <input
                    type="text"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </label>

                <label>
                  <span>GSTIN Number</span>
                  <input
                    type="text"
                    placeholder="e.g. 24AAAAA0000A1Z5"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                  />
                </label>
              </div>

              <label>
                <span>Factory / Delivery Address</span>
                <input
                  type="text"
                  placeholder="e.g. Plot 12, GIDC, Ahmedabad"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </label>
            </>
          )}

          {type === "materials" && (
            <>
              <label>
                <span>Category / Process Grade</span>
                <input
                  type="text"
                  placeholder="e.g. Polypropylene, Reprocessed Granules, Blow Moulding"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </label>

              <label>
                <span>Default Measurement Unit</span>
                <select
                  value={formData.defaultUnit}
                  onChange={(e) => setFormData({ ...formData, defaultUnit: e.target.value })}
                >
                  <option value="Kg">Kg (Kilograms)</option>
                  <option value="Bags">Bags</option>
                  <option value="MT">MT (Metric Ton)</option>
                </select>
              </label>
            </>
          )}

          {type === "colours" && (
            <>
              <label>
                <span>Colour Hex Code</span>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <input
                    type="color"
                    value={formData.hex}
                    onChange={(e) => setFormData({ ...formData, hex: e.target.value })}
                    style={{ width: "50px", height: "42px", padding: "2px", cursor: "pointer", borderRadius: 8 }}
                  />
                  <input
                    type="text"
                    value={formData.hex}
                    onChange={(e) => setFormData({ ...formData, hex: e.target.value })}
                    style={{ flex: 1 }}
                  />
                </div>
              </label>

              <label>
                <span>Shade Description</span>
                <input
                  type="text"
                  placeholder="e.g. Milky White Translucent, Jet Black Dispersion"
                  value={formData.shade}
                  onChange={(e) => setFormData({ ...formData, shade: e.target.value })}
                />
              </label>
            </>
          )}

          {type === "bagSizes" && (
            <label>
              <span>Configured Weight in Kg *</span>
              <input
                type="number"
                step="0.5"
                min="0.5"
                placeholder="e.g. 25"
                value={formData.weightKg}
                onChange={(e) => setFormData({ ...formData, weightKg: Number(e.target.value) })}
                required
              />
            </label>
          )}

          {type === "shifts" && (
            <>
              <div className="form-grid-2">
                <label>
                  <span>Shift Start Time *</span>
                  <input
                    type="time"
                    step="1"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    required
                  />
                </label>
                <label>
                  <span>Shift End Time *</span>
                  <input
                    type="time"
                    step="1"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    required
                  />
                </label>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginTop: "12px",
                  cursor: "pointer",
                  padding: "10px 14px",
                  background: "#f8fafc",
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                }}
              >
                <input
                  type="checkbox"
                  checked={formData.crosses_midnight}
                  onChange={(e) => setFormData({ ...formData, crosses_midnight: e.target.checked })}
                  style={{ width: "18px", height: "18px" }}
                />
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  🌙 Crosses Midnight (Overnight Shift, e.g. 8:00 PM to 8:00 AM)
                </span>
              </label>
            </>
          )}

          {err && <div className="error-box">{err}</div>}

          <div className="modal-actions" style={{ justifyContent: "flex-end", marginTop: 14 }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              Save Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MasterData;
