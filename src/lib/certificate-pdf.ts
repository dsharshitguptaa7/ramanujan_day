import fs from "fs/promises";
import path from "path";
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import {
  CERTIFICATE_CONFIG,
  type CertificateFontFamily,
  type TextFieldConfig,
} from "@/lib/certificate-config";

export type TemplateAssetType = "png" | "jpg" | "pdf";

export interface ResolvedTemplateAsset {
  filePath: string;
  relativePath: string;
  type: TemplateAssetType;
}

const SUPPORTED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".pdf"]);

function getExtensionType(filePath: string): TemplateAssetType | null {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "png";
  if (ext === ".jpg" || ext === ".jpeg") return "jpg";
  if (ext === ".pdf") return "pdf";
  return null;
}

export async function resolveCertificateTemplate(): Promise<ResolvedTemplateAsset> {
  // Statically scoped primary path so Turbopack/Vercel traces only public/assets
  const primaryPath = path.join(
    process.cwd(),
    "public",
    "assets",
    CERTIFICATE_CONFIG.defaultTemplateFilename
  );
  try {
    const stat = await fs.stat(primaryPath);
    if (stat.isFile()) {
      const type = getExtensionType(primaryPath);
      if (type) {
        return {
          filePath: primaryPath,
          relativePath: `public/assets/${CERTIFICATE_CONFIG.defaultTemplateFilename}`,
          type,
        };
      }
    }
  } catch {
    // Fall through to directory scan
  }

  const publicAssetsDir = path.join(process.cwd(), "public", "assets");
  const rootAssetsDir = path.join(process.cwd(), "assets");
  for (const [dirRel, dirAbs] of [
    ["public/assets", publicAssetsDir],
    ["assets", rootAssetsDir],
  ] as const) {
    try {
      const entries = await fs.readdir(
        /*turbopackIgnore: true*/ dirAbs,
        { withFileTypes: true }
      );
      const match = entries.find(
        (e) =>
          e.isFile() &&
          SUPPORTED_EXTENSIONS.has(path.extname(e.name).toLowerCase())
      );
      if (match) {
        const abs = path.join(/*turbopackIgnore: true*/ dirAbs, match.name);
        const type = getExtensionType(abs);
        if (type) {
          return {
            filePath: abs,
            relativePath: `${dirRel}/${match.name}`,
            type,
          };
        }
      }
    } catch {
      // Try next directory
    }
  }

  throw new Error(
    "Certificate template asset not found in public/assets/ or assets/."
  );
}

async function embedStandardFont(
  pdfDoc: PDFDocument,
  family: CertificateFontFamily
): Promise<PDFFont> {
  const map: Record<CertificateFontFamily, StandardFonts> = {
    TimesRomanBold: StandardFonts.TimesRomanBold,
    TimesRoman: StandardFonts.TimesRoman,
    HelveticaBold: StandardFonts.HelveticaBold,
    Helvetica: StandardFonts.Helvetica,
    CourierBold: StandardFonts.CourierBold,
    Courier: StandardFonts.Courier,
  };
  return pdfDoc.embedFont(map[family]);
}

function drawConfiguredText(
  page: PDFPage,
  font: PDFFont,
  rawText: string,
  field: TextFieldConfig,
  pageWidth: number,
  pageHeight: number
) {
  const text = `${field.prefix ?? ""}${rawText}`.trim();
  const maxWidth = pageWidth * field.maxWidthRatio;

  let fontSize = field.fontSize;
  let textWidth = font.widthOfTextAtSize(text, fontSize);
  while (textWidth > maxWidth && fontSize > field.minFontSize) {
    fontSize -= 0.5;
    textWidth = font.widthOfTextAtSize(text, fontSize);
  }

  const anchorX = pageWidth * field.xRatio;
  let x = anchorX;
  if (field.align === "center") {
    x = anchorX - textWidth / 2;
  } else if (field.align === "right") {
    x = anchorX - textWidth;
  }

  const y = pageHeight * (1 - field.yRatioFromTop);

  page.drawText(text, {
    x,
    y,
    size: fontSize,
    font,
    color: rgb(field.color.r, field.color.g, field.color.b),
  });
}

export interface GenerateCertificateInput {
  studentName: string;
  registrationId: string;
}

/**
 * Generates a high-resolution PDF certificate using the original Canva template
 * without modifying its design, overlaying only the student's database name
 * and official Registration ID.
 */
export async function generateCertificatePdf(
  input: GenerateCertificateInput
): Promise<Uint8Array> {
  const template = await resolveCertificateTemplate();
  const templateBytes = await fs.readFile(
    /*turbopackIgnore: true*/ template.filePath
  );

  let pdfDoc: PDFDocument;
  let page: PDFPage;
  let pageWidth: number = CERTIFICATE_CONFIG.page.width;
  let pageHeight: number = CERTIFICATE_CONFIG.page.height;

  if (template.type === "pdf") {
    pdfDoc = await PDFDocument.load(templateBytes);
    page = pdfDoc.getPages()[0];
    if (!page) {
      throw new Error("Certificate PDF template has no pages.");
    }
    const size = page.getSize();
    pageWidth = size.width;
    pageHeight = size.height;
  } else {
    pdfDoc = await PDFDocument.create();
    const embeddedImage =
      template.type === "png"
        ? await pdfDoc.embedPng(templateBytes)
        : await pdfDoc.embedJpg(templateBytes);

    page = pdfDoc.addPage([pageWidth, pageHeight]);

    // Preserve exact aspect ratio without stretching or cropping
    const scale = Math.min(
      pageWidth / embeddedImage.width,
      pageHeight / embeddedImage.height
    );
    const drawWidth = embeddedImage.width * scale;
    const drawHeight = embeddedImage.height * scale;
    const offsetX = (pageWidth - drawWidth) / 2;
    const offsetY = (pageHeight - drawHeight) / 2;

    page.drawImage(embeddedImage, {
      x: offsetX,
      y: offsetY,
      width: drawWidth,
      height: drawHeight,
    });
  }

  const [nameFont, idFont] = await Promise.all([
    embedStandardFont(pdfDoc, CERTIFICATE_CONFIG.nameField.fontFamily),
    embedStandardFont(
      pdfDoc,
      CERTIFICATE_CONFIG.registrationIdField.fontFamily
    ),
  ]);

  drawConfiguredText(
    page,
    nameFont,
    input.studentName,
    CERTIFICATE_CONFIG.nameField,
    pageWidth,
    pageHeight
  );

  drawConfiguredText(
    page,
    idFont,
    input.registrationId,
    CERTIFICATE_CONFIG.registrationIdField,
    pageWidth,
    pageHeight
  );

  pdfDoc.setTitle(
    `${CERTIFICATE_CONFIG.event.name} Participation Certificate - ${input.registrationId}`
  );
  pdfDoc.setSubject(
    `Official Certificate of Participation for ${input.studentName}`
  );
  pdfDoc.setAuthor(CERTIFICATE_CONFIG.event.issuingOrganization);
  pdfDoc.setCreator("Ramanujan Day 2026 Digital Certificate System");

  return pdfDoc.save();
}
