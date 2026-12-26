import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/static/images/*.{png,jpg,jpeg,webp}', {
  eager: true,
});

/** Build-time metadata for a local raster image, or undefined for SVGs and remote images. */
export function localImage(path: string): ImageMetadata | undefined {
  return files[`/static/${path.replace(/^\//, '')}`]?.default;
}
