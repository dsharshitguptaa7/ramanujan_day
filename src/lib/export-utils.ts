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
  participationType: "INDIVIDUAL" | "TEAM";
  teamName: string | null;
  mobileNumber: string;
  email: string;
  createdAt: Date;
}

export interface TeamGroupedExportRow {
  teamName: string;
  competition: string;
  memberCount: number;
  status: string;
  members: Array<{
    registrationId: string;
    name: string;
    enrollmentNumber: string;
    course: string;
    year: string;
    mobileNumber: string;
    email: string;
    createdAt: Date;
  }>;
}

const HEADERS = [
  "Registration ID",
  "Participant Name",
  "Enrollment Number",
  "Course",
  "Year",
  "Competition",
  "Participation Type",
  "Team Name",
  "Mobile Number",
  "Email Address",
  "Registration Date (IST)",
];

const TEAM_GROUPED_HEADERS = [
  "Team Name",
  "Competition",
  "Members",
  "Team Status",
  "Member 1 Reg. ID",
  "Member 1 Name",
  "Member 1 Enrollment",
  "Member 1 Course & Year",
  "Member 1 Registered (IST)",
  "Member 2 Reg. ID",
  "Member 2 Name",
  "Member 2 Enrollment",
  "Member 2 Course & Year",
  "Member 2 Registered (IST)",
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
      row.participationType,
      row.teamName ?? "",
      row.mobileNumber,
      row.email,
      formatIstDate(row.createdAt),
    ];
    lines.push(cells.map(escapeCsvField).join(","));
  }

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
    { header: HEADERS[6], key: "participationType", width: 18 },
    { header: HEADERS[7], key: "teamName", width: 24 },
    { header: HEADERS[8], key: "mobileNumber", width: 18 },
    { header: HEADERS[9], key: "email", width: 28 },
    { header: HEADERS[10], key: "createdAt", width: 24 },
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
      participationType: sanitizeSpreadsheetCell(row.participationType),
      teamName: sanitizeSpreadsheetCell(row.teamName ?? ""),
      mobileNumber: sanitizeSpreadsheetCell(row.mobileNumber),
      email: sanitizeSpreadsheetCell(row.email),
      createdAt: sanitizeSpreadsheetCell(formatIstDate(row.createdAt)),
    });
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export function buildTeamGroupedCsvBuffer(
  teams: TeamGroupedExportRow[]
): Buffer {
  const lines = [TEAM_GROUPED_HEADERS.map(escapeCsvField).join(",")];

  for (const t of teams) {
    const m1 = t.members[0];
    const m2 = t.members[1];
    const cells = [
      t.teamName,
      t.competition,
      `${t.memberCount}/2`,
      t.status,
      m1?.registrationId ?? "",
      m1?.name ?? "",
      m1?.enrollmentNumber ?? "",
      m1 ? `${m1.course} (${m1.year})` : "",
      m1 ? formatIstDate(m1.createdAt) : "",
      m2?.registrationId ?? "",
      m2?.name ?? "",
      m2?.enrollmentNumber ?? "",
      m2 ? `${m2.course} (${m2.year})` : "",
      m2 ? formatIstDate(m2.createdAt) : "",
    ];
    lines.push(cells.map(escapeCsvField).join(","));
  }

  return Buffer.from("\uFEFF" + lines.join("\r\n"), "utf8");
}

export async function buildTeamGroupedExcelBuffer(
  teams: TeamGroupedExportRow[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ramanujan Day 2026 Admin";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Teams");
  sheet.columns = TEAM_GROUPED_HEADERS.map((h) => ({
    header: h,
    width: 22,
  }));

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFF5F3ED" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF080D1B" },
  };

  for (const t of teams) {
    const m1 = t.members[0];
    const m2 = t.members[1];
    sheet.addRow([
      sanitizeSpreadsheetCell(t.teamName),
      sanitizeSpreadsheetCell(t.competition),
      sanitizeSpreadsheetCell(`${t.memberCount}/2`),
      sanitizeSpreadsheetCell(t.status),
      sanitizeSpreadsheetCell(m1?.registrationId ?? ""),
      sanitizeSpreadsheetCell(m1?.name ?? ""),
      sanitizeSpreadsheetCell(m1?.enrollmentNumber ?? ""),
      sanitizeSpreadsheetCell(m1 ? `${m1.course} (${m1.year})` : ""),
      sanitizeSpreadsheetCell(m1 ? formatIstDate(m1.createdAt) : ""),
      sanitizeSpreadsheetCell(m2?.registrationId ?? ""),
      sanitizeSpreadsheetCell(m2?.name ?? ""),
      sanitizeSpreadsheetCell(m2?.enrollmentNumber ?? ""),
      sanitizeSpreadsheetCell(m2 ? `${m2.course} (${m2.year})` : ""),
      sanitizeSpreadsheetCell(m2 ? formatIstDate(m2.createdAt) : ""),
    ]);
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
