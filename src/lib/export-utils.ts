import ExcelJS from "exceljs";

/**
 * Neutralizes spreadsheet formula injection (CSV / Excel) by prefixing
 * leading formula trigger characters (=, +, -, @, tab, carriage return)
 * with a single quote.
 */
export function sanitizeSpreadsheetCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function escapeCsvField(value: string): string {
  const safe = sanitizeSpreadsheetCell(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface ExportRow {
  registrationId: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
  competition: string;
  mobileNumber: string;
  email: string;
  createdAt: Date;
}

const HEADERS = [
  "Registration ID",
  "Participant Name",
  "Enrollment Number",
  "Course",
  "Year",
  "Competition",
  "Mobile Number",
  "Email Address",
  "Registration Date (IST)",
];

function formatIstDate(date: Date): string {
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export function buildCsvBuffer(rows: ExportRow[]): Buffer {
  const lines = [HEADERS.map(escapeCsvField).join(",")];

  for (const row of rows) {
    const cells = [
      row.registrationId,
      row.name,
      row.enrollmentNumber,
      row.course,
      row.year,
      row.competition,
      row.mobileNumber,
      row.email,
      formatIstDate(row.createdAt),
    ];
    lines.push(cells.map(escapeCsvField).join(","));
  }

  // UTF-8 BOM for clean Excel opening
  return Buffer.from("\uFEFF" + lines.join("\r\n"), "utf8");
}

export async function buildExcelBuffer(rows: ExportRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ramanujan Day 2026 Admin";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Registrations");

  sheet.columns = [
    { header: HEADERS[0], key: "registrationId", width: 20 },
    { header: HEADERS[1], key: "name", width: 26 },
    { header: HEADERS[2], key: "enrollmentNumber", width: 20 },
    { header: HEADERS[3], key: "course", width: 24 },
    { header: HEADERS[4], key: "year", width: 15 },
    { header: HEADERS[5], key: "competition", width: 30 },
    { header: HEADERS[6], key: "mobileNumber", width: 18 },
    { header: HEADERS[7], key: "email", width: 28 },
    { header: HEADERS[8], key: "createdAt", width: 24 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFF5F3ED" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF080D1B" },
  };

  for (const row of rows) {
    sheet.addRow({
      registrationId: sanitizeSpreadsheetCell(row.registrationId),
      name: sanitizeSpreadsheetCell(row.name),
      enrollmentNumber: sanitizeSpreadsheetCell(row.enrollmentNumber),
      course: sanitizeSpreadsheetCell(row.course),
      year: sanitizeSpreadsheetCell(row.year),
      competition: sanitizeSpreadsheetCell(row.competition),
      mobileNumber: sanitizeSpreadsheetCell(row.mobileNumber),
      email: sanitizeSpreadsheetCell(row.email),
      createdAt: sanitizeSpreadsheetCell(formatIstDate(row.createdAt)),
    });
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
