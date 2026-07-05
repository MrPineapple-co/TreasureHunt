import { jsPDF } from 'jspdf';

export interface ScrapbookPdfEntry {
  name: string;
  caption: string;
  photo: Blob;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Builds a themed cover + one page per photo, and triggers a browser download. Runs entirely client-side. */
export async function exportScrapbookPdf(teamName: string, sealColor: string, entries: ScrapbookPdfEntry[]): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 56;

  // Cover page, tinted to the team's seal color.
  const [r, g, b] = hexToRgb(sealColor);
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  doc.setTextColor(248, 241, 226);
  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.text('The Burning Truth', pageWidth / 2, pageHeight / 2 - 40, { align: 'center' });
  doc.setFontSize(18);
  doc.text(teamName, pageWidth / 2, pageHeight / 2, { align: 'center' });
  doc.setFont('times', 'italic');
  doc.setFontSize(13);
  doc.text('A Scrapbook', pageWidth / 2, pageHeight / 2 + 26, { align: 'center' });

  for (const entry of entries) {
    doc.addPage();
    doc.setFillColor(253, 251, 246);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    const dataUrl = await blobToDataUrl(entry.photo);
    const format = entry.photo.type.includes('png') ? 'PNG' : 'JPEG';
    const img = await loadImage(dataUrl);

    const maxWidth = pageWidth - margin * 2;
    const maxHeight = pageHeight - margin * 2 - 90;
    const scale = Math.min(maxWidth / img.naturalWidth, maxHeight / img.naturalHeight, 1);
    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;
    const x = (pageWidth - drawWidth) / 2;
    const y = margin;

    doc.addImage(dataUrl, format, x, y, drawWidth, drawHeight);

    doc.setTextColor(43, 29, 18);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.text(entry.name, pageWidth / 2, y + drawHeight + 30, { align: 'center' });
    doc.setFont('times', 'italic');
    doc.setFontSize(11);
    doc.text(entry.caption, pageWidth / 2, y + drawHeight + 50, { align: 'center', maxWidth });
  }

  doc.save(`${teamName.replace(/[^a-z0-9]+/gi, '-')}-scrapbook.pdf`);
}
