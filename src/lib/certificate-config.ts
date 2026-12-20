export type CertificateFontFamily =
  | "TimesRomanBold"
  | "TimesRoman"
  | "HelveticaBold"
  | "Helvetica"
  | "CourierBold"
  | "Courier";

export type CertificateTextAlign = "left" | "center" | "right";

export interface RgbColor {
  r: number; // 0..1
  g: number; // 0..1
  b: number; // 0..1
}

export interface TextFieldConfig {
  /** Horizontal anchor as a fraction of page width (0 = left, 0.5 = center, 1 = right). */
  xRatio: number;
  /** Vertical baseline position as a fraction from the TOP of the page (0 = top, 1 = bottom). */
  yRatioFromTop: number;
  /** Maximum width as a fraction of page width before font size scales down. */
  maxWidthRatio: number;
  /** Preferred font size in PDF points. */
  fontSize: number;
  /** Minimum font size in PDF points when auto-scaling long text. */
  minFontSize: number;
  fontFamily: CertificateFontFamily;
  align: CertificateTextAlign;
  color: RgbColor;
  prefix?: string;
}

/**
 * Centralized Certificate Configuration
 *
 * Adjust these coordinates, font sizes, or colors to fine-tune the placement
 * of the Student Name and Registration ID on the Canva certificate template
 * without modifying any PDF generation or business logic.
 *
 * Template detected: public/assets/Certificate (1).png (2000 x 1414 px, A4 landscape).
 * On the 2000x1414 template:
 * - The horizontal signature/name line sits at y = 797 px from top (56.36%).
 * - Setting yRatioFromTop = 0.548 places the student's name baseline cleanly above the line.
 * - Setting yRatioFromTop = 0.955 places the Registration ID cleanly in the bottom margin
 *   below the three signatory titles and above the inner border.
 */
export const CERTIFICATE_CONFIG = {
  /** Primary template filename inside public/assets/ (auto-detected). */
  defaultTemplateFilename: "Certificate (1).png",
  /** Candidate paths relative to project root; first existing file is used. */
  templatePaths: [
    "public/assets/Certificate (1).png",
    "assets/Certificate (1).png",
  ],
  /** Directory scanned as fallback if none of templatePaths exist. */
  templateSearchDirs: ["public/assets", "assets"],

  /** A4 Landscape in PDF points (72 pt/inch). Matches 2000x1414 (1.4144:1) aspect ratio. */
  page: {
    width: 841.89,
    height: 595.28,
  },

  /** Student Full Name placement (centered above the name line). */
  nameField: {
    xRatio: 0.5,
    yRatioFromTop: 0.548,
    maxWidthRatio: 0.6,
    fontSize: 28,
    minFontSize: 16,
    fontFamily: "TimesRomanBold",
    align: "center",
    // Matches the certificate's deep midnight navy (#1F2A5A)
    color: { r: 31 / 255, g: 42 / 255, b: 90 / 255 },
  } satisfies TextFieldConfig,

  /** Official Registration ID placement (centered in the bottom margin). */
  registrationIdField: {
    xRatio: 0.5,
    yRatioFromTop: 0.955,
    maxWidthRatio: 0.5,
    fontSize: 10.5,
    minFontSize: 8.5,
    fontFamily: "HelveticaBold",
    align: "center",
    prefix: "Registration ID: ",
    color: { r: 31 / 255, g: 42 / 255, b: 90 / 255 },
  } satisfies TextFieldConfig,

  /** Institutional metadata embedded in PDF properties & verification views. */
  event: {
    name: "RAMANUJAN DAY 2026",
    occasion: "National Mathematics Day",
    issuingOrganization:
      "Department of Mathematics, School of Basic Sciences, CSJMU, Kanpur",
    downloadFilenamePrefix: "Ramanujan-Day-2026",
  },
} as const;
