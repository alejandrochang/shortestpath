type Cell = string | number | null | undefined;

function escapeCell(cell: Cell) {
  let text = String(cell ?? "");
  // Visitors write some of these values. Without the quote mark, a spreadsheet
  // would run text that starts like this as a formula.
  if (typeof cell === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(header: string[], rows: Cell[][]) {
  return [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n") + "\r\n";
}
