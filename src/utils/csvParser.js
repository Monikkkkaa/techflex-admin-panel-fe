// Lightweight CSV to JSON parser for historical factory data import
export function parseCSVToObjects(text) {
  if (!text || !text.trim()) return [];

  // Remove BOM if present
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  // Parse header line
  const parseLine = (line) => {
    const entries = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        entries.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    entries.push(current.trim());
    return entries;
  };

  const headers = parseLine(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]/g, "")
  );

  const objects = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const row = {};

    headers.forEach((header, index) => {
      const val = values[index] !== undefined ? values[index] : "";

      // Match common column headers
      if (header.includes("date")) row.date = val;
      else if (header.includes("party") || header.includes("client") || header.includes("customer")) row.party = val;
      else if (header.includes("material")) row.material = val;
      else if (header.includes("colour") || header.includes("color") || header.includes("shade")) row.colour = val;
      else if (header.includes("bagcount") || header === "bags" || header === "bag") row.bagCount = val;
      else if (header.includes("kgperbag") || header.includes("bagweight") || header.includes("kgbag")) row.kgPerBag = val;
      else if (header.includes("lump")) row.lumps = val;
      else if (header.includes("waste")) row.wastage = val;
      else if (header.includes("gross")) row.grossWeight = val;
      else if (header.includes("net")) row.netProduction = val;
      else if (header.includes("type")) row.type = val;
      else if (header.includes("qty") || header.includes("quantity")) row.quantityKg = val;
      else if (header.includes("challan")) row.challanNo = val;
      else if (header.includes("vehicle")) row.vehicleNo = val;
      else if (header.includes("remark") || header.includes("note")) row.remarks = val;
      else row[header] = val;
    });

    objects.push(row);
  }

  return objects;
}

