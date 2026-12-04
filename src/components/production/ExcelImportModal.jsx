import React, { useState, useEffect } from "react";
import {
  X,
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  ArrowRight,
  Database,
} from "lucide-react";
import { parseCSVToObjects } from "../../utils/csvParser";
import { ImportApi } from "../../api/importApi";

export function ExcelImportModal({ isOpen, onClose, onImportComplete }) {
  const [fileText, setFileText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isStaging, setIsStaging] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const [stagingResult, setStagingResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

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

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setErrorMsg("");

    const reader = new FileReader();
    reader.onload = (event) => {
      setFileText(event.target?.result || "");
    };
    reader.onerror = () => {
      setErrorMsg("Failed to read file contents.");
    };
    reader.readAsText(file);
  };

  const handleStageAndValidate = async () => {
    try {
      setErrorMsg("");
      if (!fileText.trim()) {
        setErrorMsg("Please select a CSV file or paste CSV text first.");
        return;
      }

      setIsStaging(true);
      const parsedRows = parseCSVToObjects(fileText);
      if (parsedRows.length === 0) {
        setErrorMsg(
          "No readable data rows found. Ensure file has header line (e.g. Date, Party, Material, Bags)."
        );
        return;
      }

      const result = await ImportApi.stageAndValidate("production", parsedRows);
      setStagingResult(result);
    } catch (err) {
      setErrorMsg(err.message || "Staging validation failed.");
    } finally {
      setIsStaging(false);
    }
  };

  const handleCommit = async () => {
    try {
      if (!stagingResult || !stagingResult.batchId) return;
      setIsCommitting(true);
      await ImportApi.commitBatch(stagingResult.batchId);
      alert(
        `Success! Imported ${stagingResult.validCount} production records into Database.`
      );
      onImportComplete();
    } catch (err) {
      setErrorMsg(err.message || "Failed to commit batch.");
    } finally {
      setIsCommitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-lg excel-import-modal">
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <span className="eyebrow">Data Pipeline</span>
            <h3>Excel / CSV Import (3-Step Validation Pipeline)</h3>
            <p className="modal-subtitle">
              Staging worker validates parties and calculations before
              committing to database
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

        {/* STEP 1: Upload or Paste */}
        {!stagingResult ? (
          <div className="form-stack" style={{ margin: "14px 0" }}>
            <div className="import-dropzone">
              <FileSpreadsheet
                size={44}
                style={{ color: "#00588f", marginBottom: 8 }}
              />
              <h4>Select CSV or Excel Export File</h4>
              <p className="dropzone-hint">
                Accepted columns:{" "}
                <code>
                  Date, Party, Material, Colour, Bags, KgPerBag, Lumps, Wastage
                </code>
              </p>
              <input
                type="file"
                accept=".csv, .txt"
                onChange={handleFileUpload}
                style={{ fontSize: 13, marginTop: 10 }}
              />
              {fileName && (
                <p className="selected-filename">
                  <CheckCircle2 size={14} /> Selected: {fileName}
                </p>
              )}
            </div>

            <div className="or-divider">— OR PASTE CSV TEXT DIRECTLY —</div>

            <textarea
              rows={4}
              placeholder="Date,Party,Material,Colour,Bags,KgPerBag&#10;2026-11-14,Apex Polymers Ltd.,PP Raffia,Natural / Milky,160,25&#10;2026-11-15,Shree Ram Packaging,RP Granules,Jet Black,200,25"
              value={fileText}
              onChange={(e) => setFileText(e.target.value)}
              className="csv-textarea"
            />

            {errorMsg && (
              <div className="error-box">
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="secondary-btn" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn"
                disabled={isStaging}
                onClick={handleStageAndValidate}
              >
                {isStaging ? (
                  <>
                    <RotateCw size={15} className="spin-animate" /> Validating
                    Rows...
                  </>
                ) : (
                  <>
                    <ArrowRight size={15} /> Run Validation Worker
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* STEP 2 & 3: Staging Review & Batch Commit */
          <div className="form-stack" style={{ margin: "14px 0" }}>
            {/* Summary KPI Banner */}
            <div className="stats-grid mini-stats staging-summary-grid">
              <div className="stat-card compact">
                <span className="compact-label">Total Staged</span>
                <h4 className="compact-val">{stagingResult.totalRows}</h4>
                <span className="sub-unit">rows in file</span>
              </div>
              <div className="stat-card compact highlight-success">
                <span className="compact-label">Ready to Commit</span>
                <h4 className="compact-val text-success">
                  {stagingResult.validCount}
                </h4>
                <span className="sub-unit">passed validation</span>
              </div>
              <div className="stat-card compact">
                <span className="compact-label">Errors Detected</span>
                <h4 className="compact-val text-danger">
                  {stagingResult.invalidCount}
                </h4>
                <span className="sub-unit">blocked rows</span>
              </div>
            </div>

            {/* Preview Staging Rows Table */}
            <div
              className="table-wrap staging-table-wrap"
              style={{ maxHeight: 280, overflowY: "auto" }}
            >
              <table>
                <thead>
                  <tr>
                    <th>Row #</th>
                    <th>Validation Status</th>
                    <th>Date</th>
                    <th>Party</th>
                    <th>Material</th>
                    <th>Bags</th>
                    <th>Issues / Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {stagingResult.rows?.map((r) => {
                    const isValid = r.status === "VALID";
                    return (
                      <tr
                        key={r.rowNumber}
                        style={{
                          background: isValid ? "transparent" : "#fff1f2",
                        }}
                      >
                        <td>
                          <strong>#{r.rowNumber}</strong>
                        </td>
                        <td>
                          {isValid ? (
                            <span
                              className="party-type-badge client"
                              style={{ fontSize: 11 }}
                            >
                              <CheckCircle2 size={12} /> VALID
                            </span>
                          ) : (
                            <span
                              className="party-type-badge supplier"
                              style={{
                                fontSize: 11,
                                background: "#fee2e2",
                                color: "#b91c1c",
                              }}
                            >
                              <AlertCircle size={12} /> INVALID
                            </span>
                          )}
                        </td>
                        <td>{r.data?.date || "—"}</td>
                        <td>
                          <strong>{r.data?.party || "—"}</strong>
                        </td>
                        <td>{r.data?.material || "—"}</td>
                        <td>{r.data?.bagCount || "—"}</td>
                        <td>
                          {isValid ? (
                            <span style={{ color: "#16a34a", fontSize: 12 }}>
                              Ready for import
                            </span>
                          ) : (
                            <span
                              style={{
                                color: "#b91c1c",
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              {r.errors?.join("; ") || "Validation error"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {errorMsg && (
              <div className="error-box">
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            {/* Commit Footer */}
            <div
              className="modal-actions"
              style={{ justifyContent: "space-between" }}
            >
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setStagingResult(null)}
              >
                Back to File Selection
              </button>
              <button
                type="button"
                className="primary-btn"
                disabled={isCommitting || stagingResult.validCount === 0}
                onClick={handleCommit}
              >
                {isCommitting ? (
                  <>
                    <RotateCw size={15} className="spin-animate" /> Committing
                    to DB...
                  </>
                ) : (
                  <>
                    <Database size={15} /> Commit {stagingResult.validCount} Valid
                    Records
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

