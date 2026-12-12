import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([75, 130, 195, 255]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export class MaterialFactory {
  public readonly toonGradient: THREE.DataTexture;
  public readonly maxAnisotropy: number;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(renderer: THREE.WebGLRenderer) {
    this.toonGradient = createToonGradient();
    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
    this.disposables.push(this.toonGradient);
  }

  public toon(params: THREE.MeshToonMaterialParameters): THREE.MeshToonMaterial {
    const mat = new THREE.MeshToonMaterial({
      gradientMap: this.toonGradient,
      ...params,
    });
    this.disposables.push(mat);
    return mat;
  }

  public standard(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial(params);
    this.disposables.push(mat);
    return mat;
  }

  public basic(params: THREE.MeshBasicMaterialParameters): THREE.MeshBasicMaterial {
    const mat = new THREE.MeshBasicMaterial(params);
    this.disposables.push(mat);
    return mat;
  }

  public addAnimeOutline(
    mesh: THREE.Mesh,
    thickness = 1.045,
    outlineColor = 0x07090e
  ): THREE.Mesh {
    const outlineMat = this.basic({
      color: outlineColor,
      side: THREE.BackSide,
    });
    const outline = new THREE.Mesh(mesh.geometry, outlineMat);
    outline.scale.setScalar(thickness);
    mesh.add(outline);
    return outline;
  }

  public makeBlueprintGroundTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#151923';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 510);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    tex.anisotropy = this.maxAnisotropy;
    this.disposables.push(tex);
    return tex;
  }

  public makeSignTexture(
    title: string,
    subtitle: string,
    accent = '#f59e0b',
    badge = ''
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 176;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#090b12';
    ctx.fillRect(0, 0, 512, 176);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    ctx.strokeRect(7, 7, 498, 162);

    ctx.fillStyle = accent;
    ctx.font = 'bold 40px "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), 256, 66);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 108);

    if (badge) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText(badge.toUpperCase(), 256, 146);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    this.disposables.push(tex);
    return tex;
  }

  public makeWindowTexture(
    baseHex: string,
    litHex: string,
    cols = 6,
    rows = 10
  ): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 512);

    const padX = 14;
    const padY = 16;
    const w = (256 - padX * (cols + 1)) / cols;
    const h = (512 - padY * (rows + 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const lit = Math.random() > 0.34;
        ctx.fillStyle = lit ? litHex : '#10141f';
        ctx.fillRect(padX + col * (w + padX), padY + r * (h + padY), w, h);
        if (lit) {
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(padX + col * (w + padX), padY + r * (h + padY), w, h * 0.22);
        }
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    this.disposables.push(tex);
    return tex;
  }

  public makeHillsideTexture(text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.font = '800 104px "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 24;
    ctx.fillText(text, 512, 165);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    this.disposables.push(tex);
    return tex;
  }

  public disposeAll(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables.length = 0;
  }
}
