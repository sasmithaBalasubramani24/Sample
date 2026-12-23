import { recogniseMathImage, validateImageAsset } from '../src/services/ocrService';

describe('ocrService', () => {
  test('validates missing, unsupported, blurry, and low-res image assets', () => {
    expect(validateImageAsset(null).ok).toBe(false);
    expect(validateImageAsset({ uri: 'file:///doc/math.pdf' }).ok).toBe(false);
    expect(validateImageAsset({ uri: 'file:///photos/blurry_note.jpg' }).ok).toBe(false);
    expect(validateImageAsset({ uri: 'file:///photos/tiny.png', width: 50, height: 50 }).ok).toBe(false);
    expect(validateImageAsset({ uri: 'file:///photos/problem1.jpg', width: 1080, height: 720 }).ok).toBe(true);
  });

  test('returns clean offline expression with warning when no API URL is configured', async () => {
    const res = await recogniseMathImage(
      { uri: 'file:///photos/homework_01.jpg', width: 1200, height: 900 },
      { apiUrl: '' }
    );
    expect(res.source).toBe('offline');
    expect(res.expression.length).toBeGreaterThan(0);
    expect(res.warning).toMatch(/offline/i);
  });

  test('cleans Unicode OCR output returned from a remote API', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ text: '2×x ＋ 6 ＝ 14', confidence: 0.62 }),
    });

    const res = await recogniseMathImage(
      { uri: 'file:///photos/hw2.png' },
      { apiUrl: 'https://ocr.example.com/read', fetchImpl: mockFetch }
    );
    expect(res.source).toBe('api');
    expect(res.expression).toBe('2*x + 6 = 14');
    expect(res.warning).toMatch(/low recognition confidence/i);
  });

  test('throws a friendly error when remote OCR returns empty text or HTTP failure', async () => {
    const emptyFetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ text: '' }) });
    await expect(
      recogniseMathImage(
        { uri: 'file:///photos/hw3.png' },
        { apiUrl: 'https://ocr.example.com/read', fetchImpl: emptyFetch }
      )
    ).rejects.toThrow(/could not detect/i);

    const errFetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(
      recogniseMathImage(
        { uri: 'file:///photos/hw4.png' },
        { apiUrl: 'https://ocr.example.com/read', fetchImpl: errFetch }
      )
    ).rejects.toThrow(/500/);
  });
});
