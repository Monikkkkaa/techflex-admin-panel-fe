import React, { useState, useMemo, useRef, useEffect } from "react";
import { ChevronDown, Plus, Check, X } from "lucide-react";

const PRESET_COLOURS = [
  { name: "Natural / Milky", hex: "#f1f5f9", shade: "Milky White Translucent" },
  { name: "Milky White", hex: "#ffffff", shade: "Bright Milky White" },
  { name: "Transparent / Clear", hex: "#e2e8f0", shade: "Crystal Clear Virgin" },
  { name: "Jet Black", hex: "#1e293b", shade: "Carbon Deep Black" },
  { name: "Royal Blue", hex: "#2563eb", shade: "Ocean Royal Blue" },
  { name: "Sky Blue", hex: "#0ea5e9", shade: "Light Sky Blue" },
  { name: "Navy Blue", hex: "#1e3a8a", shade: "Deep Navy Blue" },
  { name: "Bright Red", hex: "#dc2626", shade: "Traffic Red" },
  { name: "Crimson Red", hex: "#991b1b", shade: "Dark Maroon Red" },
  { name: "Emerald Green", hex: "#16a34a", shade: "Leaf Green" },
  { name: "Parrot Green", hex: "#84cc16", shade: "Bright Lime Green" },
  { name: "Golden Yellow", hex: "#eab308", shade: "Bright Lemon Yellow" },
  { name: "Orange", hex: "#f97316", shade: "Vibrant Orange" },
  { name: "Grey / Ash", hex: "#64748b", shade: "Industrial Slate Grey" },
  { name: "Silver Metallic", hex: "#94a3b8", shade: "Metallic Silver" },
  { name: "Violet / Purple", hex: "#9333ea", shade: "Masterbatch Purple" },
  { name: "Pink / Magenta", hex: "#ec4899", shade: "Bright Magenta" },
  { name: "Brown", hex: "#78350f", shade: "Chocolate Brown" },
  { name: "Ivory / Cream", hex: "#fef3c7", shade: "Warm Cream" },
];

export function ColourAutocomplete({
  value = "",
  onChange,
  colours = [],
  placeholder = "Type or select colour...",
  required = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  // Merge Master Data colours first, then unique presets
  const allOptions = useMemo(() => {
    const map = new Map();
    colours.forEach((c) => {
      if (!c?.name) return;
      map.set(c.name.trim().toLowerCase(), {
        name: c.name.trim(),
        hex: c.hex || "#94a3b8",
        shade: c.shade || "Saved Master Colour",
        isMaster: true,
      });
    });
    PRESET_COLOURS.forEach((p) => {
      const key = p.name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { ...p, isMaster: false });
      }
    });
    return Array.from(map.values());
  }, [colours]);

  // Filter suggestions as user types
  const filteredOptions = useMemo(() => {
    const q = (value || "").trim().toLowerCase();
    if (!q) return allOptions;
    return allOptions.filter(
      (opt) =>
        opt.name.toLowerCase().includes(q) ||
        (opt.shade && opt.shade.toLowerCase().includes(q))
    );
  }, [allOptions, value]);

  const trimmedValue = (value || "").trim();
  const hasExactMatch = allOptions.some(
    (opt) => opt.name.toLowerCase() === trimmedValue.toLowerCase()
  );

  // Total selectable items in dropdown (filtered + optional custom insert row)
  const showCustomInsert = trimmedValue.length > 0 && !hasExactMatch;

  // Find swatch for currently selected/typed colour
  const activeSwatch = useMemo(() => {
    if (!trimmedValue) return null;
    const exact = allOptions.find(
      (opt) => opt.name.toLowerCase() === trimmedValue.toLowerCase()
    );
    return exact?.hex || null;
  }, [allOptions, trimmedValue]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [value, isOpen]);

  const handleSelect = (colourName) => {
    onChange(colourName);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    const totalCount = filteredOptions.length + (showCustomInsert ? 1 : 0);
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (totalCount > 0) setActiveIndex((prev) => (prev + 1) % totalCount);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (totalCount > 0) setActiveIndex((prev) => (prev - 1 + totalCount) % totalCount);
    } else if (e.key === "Enter") {
      if (totalCount > 0) {
        e.preventDefault();
        if (activeIndex < filteredOptions.length) {
          handleSelect(filteredOptions[activeIndex].name);
        } else if (showCustomInsert) {
          handleSelect(trimmedValue);
        }
      } else {
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setIsOpen(false);
    }
  };

  return (
    <div className="colour-autocomplete" ref={containerRef}>
      <div className="colour-input-wrap">
        <span
          className="colour-input-swatch"
          style={{
            backgroundColor: activeSwatch || "transparent",
            borderColor: activeSwatch ? "#94a3b8" : "#cbd5e1",
            borderStyle: activeSwatch ? "solid" : "dashed",
          }}
          title={activeSwatch ? trimmedValue : "Type a colour name"}
        />
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          required={required}
          autoComplete="off"
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          aria-autocomplete="list"
          aria-expanded={isOpen}
        />
        {value && (
          <button
            type="button"
            className="colour-clear-btn"
            onClick={() => {
              onChange("");
              setIsOpen(true);
            }}
            title="Clear colour"
            aria-label="Clear colour"
          >
            <X size={13} />
          </button>
        )}
        <button
          type="button"
          className="colour-toggle-btn"
          onClick={() => setIsOpen((prev) => !prev)}
          title="Toggle colour suggestions"
          aria-label="Toggle colour suggestions"
        >
          <ChevronDown size={16} className={isOpen ? "rotated" : ""} />
        </button>
      </div>

      {isOpen && (
        <div className="colour-dropdown" role="listbox">
          {filteredOptions.map((opt, idx) => {
            const isSelected = opt.name.toLowerCase() === trimmedValue.toLowerCase();
            const isFocused = idx === activeIndex;
            return (
              <button
                key={opt.name}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`colour-option-btn ${isSelected ? "selected" : ""} ${
                  isFocused ? "focused" : ""
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(opt.name);
                }}
              >
                <span
                  className="colour-option-swatch"
                  style={{ backgroundColor: opt.hex }}
                />
                <span className="colour-option-text">
                  <strong>{opt.name}</strong>
                  {opt.shade && <small>{opt.shade}</small>}
                </span>
                {opt.isMaster && <span className="colour-master-tag">Master</span>}
                {isSelected && <Check size={14} className="colour-check-icon" />}
              </button>
            );
          })}

          {showCustomInsert && (
            <button
              type="button"
              className={`colour-option-btn custom-insert ${
                activeIndex === filteredOptions.length ? "focused" : ""
              }`}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(trimmedValue);
              }}
            >
              <Plus size={14} className="colour-plus-icon" />
              <span className="colour-option-text">
                <strong>Insert &ldquo;{trimmedValue}&rdquo;</strong>
                <small>Use this custom colour shade</small>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ColourAutocomplete;

