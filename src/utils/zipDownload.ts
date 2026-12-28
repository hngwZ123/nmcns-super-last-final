import JSZip from 'jszip';
import type { ZineProject } from '../types/zine';

export const BUNDLE_ZIP_NAME = '26042489_NguyenTuanHung_7_BaiTap_NMCNS.zip';

/**
 * Verifies raw bytes begin with the PDF magic header (%PDF-).
 * Guards against SPA rewrites (e.g., Vercel returning index.html 200 OK for missing files).
 */
export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

/**
 * Safely encodes relative/public asset paths containing spaces or Vietnamese characters
 * without double-encoding already encoded URL segments.
 */
export function safeAssetUrl(rawUrl: string): string {
  try {
    return encodeURI(decodeURI(rawUrl));
  } catch {
    return encodeURI(rawUrl);
  }
}

export interface ZipDownloadResult {
  fetchedCount: number;
  failedFiles: string[];
}

/**
 * Fetches selected (or all) original PDF files from public/assets, verifies HTTP status,
 * Content-Type, and %PDF- magic header, and bundles valid PDFs into one .zip archive
 * with live progress callback (0..100).
 */
export async function downloadSelectedPdfsZip(
  projects: ZineProject[],
  options?: {
    customZipName?: string;
    onProgress?: (percent: number) => void;
  },
): Promise<ZipDownloadResult> {
  const pdfProjects = projects.filter((p) => Boolean(p.evidencePdfUrl));
  if (pdfProjects.length === 0) {
    throw new Error('No PDF files available.');
  }

  const zip = new JSZip();
  let fetchedCount = 0;
  const failedFiles: string[] = [];
  const total = pdfProjects.length;
  options?.onProgress?.(4);

  await Promise.all(
    pdfProjects.map(async (project) => {
      if (!project.evidencePdfUrl) return;
      const fileName =
        project.evidencePdfName || `Bài tập tuần ${Number(project.index)} - Nguyễn Tuấn Hưng.pdf`;
      const encodedUrl = safeAssetUrl(project.evidencePdfUrl);

      try {
        const res = await fetch(encodedUrl);
        if (!res.ok) {
          console.warn(`[PDF ZIP Audit] HTTP ${res.status} for ${encodedUrl}`);
          failedFiles.push(`${fileName} (HTTP ${res.status})`);
          return;
        }

        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('text/html')) {
          console.warn(`[PDF ZIP Audit] Server returned HTML instead of PDF for ${encodedUrl}`);
          failedFiles.push(`${fileName} (HTML fallback instead of PDF)`);
          return;
        }

        const arrayBuffer = await res.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        const headerLooksPdf = contentType.includes('pdf');
        const magicOk = hasPdfMagicBytes(bytes);

        if (!magicOk || (!headerLooksPdf && contentType && !contentType.includes('octet-stream'))) {
          console.warn(
            `[PDF ZIP Audit] Invalid PDF payload for ${encodedUrl} (content-type: "${contentType}", magic: ${magicOk})`,
          );
          failedFiles.push(`${fileName} (invalid PDF content)`);
          return;
        }

        zip.file(fileName, arrayBuffer);
        fetchedCount += 1;
        options?.onProgress?.(Math.min(72, Math.round((fetchedCount / total) * 70)));
      } catch (err) {
        console.warn(`[PDF ZIP Audit] Fetch error for ${encodedUrl}:`, err);
        failedFiles.push(fileName);
      }
    }),
  );

  if (fetchedCount === 0) {
    throw new Error(
      `No valid PDF files could be verified. Failed: ${failedFiles.join(', ')}`,
    );
  }

  const archiveBlob = await zip.generateAsync({ type: 'blob' }, (metadata) => {
    options?.onProgress?.(72 + Math.round(metadata.percent * 0.28));
  });

  const blobUrl = URL.createObjectURL(archiveBlob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = options?.customZipName || BUNDLE_ZIP_NAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  options?.onProgress?.(100);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);

  return { fetchedCount, failedFiles };
}

export async function downloadAllPdfsZip(
  projects: ZineProject[],
  onProgress?: (percent: number) => void,
): Promise<ZipDownloadResult> {
  return downloadSelectedPdfsZip(projects, { onProgress });
}
