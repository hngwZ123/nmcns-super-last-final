import type { ConclusionCard, ZineProfile, ZineProject } from '../../types/zine';

export interface Folio3DCallbacks {
  onProgress?: (progress: number) => void;
  onReady?: () => void;
  onStarted?: () => void;
  onZoneChange?: (zone: 'intro' | 'crossroads' | 'projects' | 'information' | 'playground') => void;
  onSelectProject?: (projectId: string) => void;
  onOpenAbout?: () => void;
  onOpenConclusion?: () => void;
  onOpenEmail?: () => void;
  onExit?: () => void;
}

export interface Folio3DData {
  profile: ZineProfile;
  projects: ZineProject[];
  conclusionCards: ConclusionCard[];
  viewedIds: string[];
  email: string;
}

/**
 * Extracts up to 3 real natural-color evidence screenshot URLs from a ZineProject
 * to display on the 3D wooden boards along the project lane.
 */
export function getProjectBoardImages(project: ZineProject): string[] {
  const urls: string[] = [];
  for (const page of project.evidencePages ?? []) {
    for (const item of page.items ?? []) {
      for (const img of item.images ?? []) {
        if (img.src && !urls.includes(img.src)) {
          urls.push(img.src);
          if (urls.length >= 3) return urls;
        }
      }
    }
  }
  if (urls.length === 0) {
    urls.push('/assets/aistudio/image_b7a0bdcf.png');
  }
  return urls;
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}
