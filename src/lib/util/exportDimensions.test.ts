import { describe, expect, it } from 'vitest';
import {
  DEFAULT_IMAGE_SIZE,
  MAX_IMAGE_SIZE,
  MIN_IMAGE_SIZE,
  clampImageSize,
  computeExportDimensions
} from './exportDimensions';

describe('clampImageSize', () => {
  it('returns DEFAULT_IMAGE_SIZE for NaN and non-finite inputs', () => {
    expect(clampImageSize(Number.NaN)).toBe(DEFAULT_IMAGE_SIZE);
    expect(clampImageSize(Number.POSITIVE_INFINITY)).toBe(DEFAULT_IMAGE_SIZE);
    expect(clampImageSize(Number.NEGATIVE_INFINITY)).toBe(DEFAULT_IMAGE_SIZE);
  });

  it('clamps values below MIN_IMAGE_SIZE and above MAX_IMAGE_SIZE', () => {
    expect(clampImageSize(-50)).toBe(MIN_IMAGE_SIZE);
    expect(clampImageSize(0)).toBe(MIN_IMAGE_SIZE);
    expect(clampImageSize(2)).toBe(MIN_IMAGE_SIZE);
    expect(clampImageSize(50_000)).toBe(MAX_IMAGE_SIZE);
  });

  it('rounds fractional values within bounds', () => {
    expect(clampImageSize(1080.6)).toBe(1081);
    expect(clampImageSize(720.2)).toBe(720);
  });
});

describe('computeExportDimensions', () => {
  it('doubles content dimensions in auto mode', () => {
    expect(computeExportDimensions(400, 200, { mode: 'auto', size: 1080 })).toEqual({
      height: 400,
      width: 800
    });
  });

  it('scales height proportionally in width mode and clamps size', () => {
    expect(computeExportDimensions(400, 200, { mode: 'width', size: 1000 })).toEqual({
      height: 500,
      width: 1000
    });
    expect(computeExportDimensions(400, 200, { mode: 'width', size: 99_999 })).toEqual({
      height: 5000,
      width: MAX_IMAGE_SIZE
    });
  });

  it('scales width proportionally in height mode and clamps size', () => {
    expect(computeExportDimensions(400, 200, { mode: 'height', size: 600 })).toEqual({
      height: 600,
      width: 1200
    });
    expect(computeExportDimensions(400, 200, { mode: 'height', size: Number.NaN })).toEqual({
      height: DEFAULT_IMAGE_SIZE,
      width: DEFAULT_IMAGE_SIZE * 2
    });
  });

  it('guards against zero or non-finite content dimensions', () => {
    expect(computeExportDimensions(0, 0, { mode: 'width', size: 500 })).toEqual({
      height: 500,
      width: 500
    });
  });
});
