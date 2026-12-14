export type ImageSizeMode = 'auto' | 'width' | 'height';

export interface ImageSize {
  mode: ImageSizeMode;
  size: number;
}

export interface ExportDimensions {
  height: number;
  width: number;
}

export const MIN_IMAGE_SIZE = 3;
export const MAX_IMAGE_SIZE = 10_000;
export const DEFAULT_IMAGE_SIZE = 1080;
export const AUTO_SCALE_MULTIPLIER = 2;

export const IMAGE_SIZE_PRESETS = [
  { label: '720px', value: 720 },
  { label: '1080px', value: 1080 },
  { label: '4K', value: 2160 }
] as const;

/** Clamp a user-supplied PNG dimension to the supported range. */
export const clampImageSize = (size: number): number => {
  if (!Number.isFinite(size)) {
    return DEFAULT_IMAGE_SIZE;
  }
  return Math.min(MAX_IMAGE_SIZE, Math.max(MIN_IMAGE_SIZE, Math.round(size)));
};

/** Compute target canvas dimensions for PNG export while preserving aspect ratio. */
export const computeExportDimensions = (
  contentWidth: number,
  contentHeight: number,
  { mode, size }: ImageSize
): ExportDimensions => {
  const safeWidth = Number.isFinite(contentWidth) && contentWidth > 0 ? contentWidth : 1;
  const safeHeight = Number.isFinite(contentHeight) && contentHeight > 0 ? contentHeight : 1;

  if (mode === 'width') {
    const clamped = clampImageSize(size);
    return {
      height: Math.round(clamped * (safeHeight / safeWidth)),
      width: clamped
    };
  }

  if (mode === 'height') {
    const clamped = clampImageSize(size);
    return {
      height: clamped,
      width: Math.round(clamped * (safeWidth / safeHeight))
    };
  }

  return {
    height: safeHeight * AUTO_SCALE_MULTIPLIER,
    width: safeWidth * AUTO_SCALE_MULTIPLIER
  };
};
