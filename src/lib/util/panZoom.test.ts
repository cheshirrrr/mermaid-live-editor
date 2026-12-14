import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_RESET_ZOOM,
  PanZoomState,
  denormalizeViewportPan,
  formatZoomPercent,
  normalizeViewport
} from './panZoom';

describe('normalized pan and zoom', () => {
  it('maps the same diagram-space center between differently sized panes', () => {
    const viewport = normalizeViewport({ x: -100, y: 50 }, 2, {
      height: 400,
      realZoom: 2,
      width: 600
    });

    expect(viewport).toEqual({ center: { x: 200, y: 75 }, zoom: 2 });
    expect(denormalizeViewportPan(viewport, { height: 800, realZoom: 4, width: 1200 })).toEqual({
      x: -200,
      y: 100
    });
  });
});

describe('formatZoomPercent', () => {
  it('formats default reset zoom as 100%', () => {
    expect(formatZoomPercent(DEFAULT_RESET_ZOOM)).toBe('100%');
  });

  it('scales relative to the baseline zoom level', () => {
    expect(formatZoomPercent(DEFAULT_RESET_ZOOM * 2)).toBe('200%');
    expect(formatZoomPercent(DEFAULT_RESET_ZOOM * 0.5)).toBe('50%');
  });

  it('falls back to 100% for undefined, non-positive, or non-finite values', () => {
    expect(formatZoomPercent(undefined)).toBe('100%');
    expect(formatZoomPercent(0)).toBe('100%');
    expect(formatZoomPercent(-1)).toBe('100%');
    expect(formatZoomPercent(Number.NaN)).toBe('100%');
    expect(formatZoomPercent(1, 0)).toBe('100%');
  });

  it('clamps tiny positive zoom factors to at least 1%', () => {
    expect(formatZoomPercent(0.0001)).toBe('1%');
  });
});

describe('PanZoomState viewport subscription', () => {
  it('returns undefined zoom before initialization and cleanly unsubscribes listeners', () => {
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
    const state = new PanZoomState();
    expect(state.getZoom()).toBeUndefined();

    const listener = vi.fn();
    const unsubscribe = state.subscribeViewportChange(listener);
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });
});
