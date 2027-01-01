import { describe, expect, it } from 'vitest';
import { dimensionesAjustadas } from '../../src/utils/imageCompressor';

describe('dimensionesAjustadas', () => {
  it.each([
    [3000, 4000, 1200, 1600],
    [4000, 3000, 1600, 1200],
    [3000, 3000, 1600, 1600],
    [800, 600, 800, 600]
  ])('%sx%s -> %sx%s', (w, h, width, height) => {
    expect(dimensionesAjustadas(w, h, 1600, 1600)).toEqual({ width, height });
  });
});
