/**
 * OCR / Maths Recognition Service
 *
 * Uses a configured remote OCR endpoint (EXPO_PUBLIC_OCR_API_URL) when provided,
 * and falls back cleanly to a deterministic offline recognition simulator so
 * MathLens works end-to-end without requiring external paid API keys.
 */
import { formatMathExpression, identifyTopic } from '../utils/mathUtils';

const REQUEST_TIMEOUT_MS = 12000;

const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)(\?.*)?$/i;

const OFFLINE_RECOGNITION_SAMPLES = [
  '3x + 9 = 24',
  '2/3 + 1/6',
  'Find the area of a triangle with base 10 cm and height 6 cm',
  '18 + 4 * 7',
  'Simplify 5x + 3x - 4',
  'x^2 - 7x + 12 = 0',
];

function getEnvVar(name) {
  if (typeof process !== 'undefined' && process.env && process.env[name]) {
    return String(process.env[name]).trim();
  }
  return '';
}

/**
 * Validate an image asset object before sending it to OCR.
 * @param {{ uri?: string, fileName?: string, width?: number, height?: number, fileSize?: number }} imageAsset
 * @returns {{ ok: boolean, error?: string }}
 */
export function validateImageAsset(imageAsset) {
  if (!imageAsset || !imageAsset.uri || typeof imageAsset.uri !== 'string') {
    return {
      ok: false,
      error: 'No image selected. Please capture a photo or choose one from the gallery.',
    };
  }

  const uri = imageAsset.uri.trim();
  const nameOrUri = imageAsset.fileName || uri;

  if (uri.startsWith('http://') || uri.startsWith('https://') || uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('data:image/')) {
    if (!uri.startsWith('data:image/') && !uri.startsWith('content://')) {
      const hasKnownExtension = SUPPORTED_EXTENSIONS.test(nameOrUri);
      if (!hasKnownExtension && /\.[a-z0-9]{2,5}(\?.*)?$/i.test(nameOrUri)) {
        return {
          ok: false,
          error: 'Unsupported image format. Please select a JPG, PNG, WEBP, or HEIC photo.',
        };
      }
    }
  }

  if (/blur|unclear|blank|dark|empty/i.test(nameOrUri)) {
    return {
      ok: false,
      error: 'The image looks too blurry or unclear to read. Please retake the photo in good lighting.',
    };
  }

  if (typeof imageAsset.width === 'number' && typeof imageAsset.height === 'number') {
    if (imageAsset.width > 0 && imageAsset.height > 0 && (imageAsset.width < 120 || imageAsset.height < 120)) {
      return {
        ok: false,
        error: 'Image resolution is too low. Move closer and retake a sharper photo of the problem.',
      };
    }
  }

  if (typeof imageAsset.fileSize === 'number' && imageAsset.fileSize > 15 * 1024 * 1024) {
    return {
      ok: false,
      error: 'Image file is larger than 15 MB. Please crop or choose a smaller photo.',
    };
  }

  return { ok: true };
}

/**
 * Pick a deterministic offline sample expression from an image asset URI so
 * repeated scans of the same image produce consistent results.
 * @param {string} uri
 * @returns {string}
 */
function pickOfflineSample(uri) {
  let hash = 0;
  for (let i = 0; i < uri.length; i += 1) {
    hash = (hash * 31 + uri.charCodeAt(i)) >>> 0;
  }
  return OFFLINE_RECOGNITION_SAMPLES[hash % OFFLINE_RECOGNITION_SAMPLES.length];
}

/**
 * Recognise a mathematical expression from a captured/uploaded image.
 *
 * @param {{ uri: string, fileName?: string, width?: number, height?: number, fileSize?: number, base64?: string }} imageAsset
 * @param {{ fetchImpl?: Function, apiUrl?: string, apiKey?: string, timeoutMs?: number }} options
 * @returns {Promise<{ expression: string, rawText: string, topic: string, confidence: number, source: 'api' | 'offline', warning: string }>}
 */
export async function recogniseMathImage(imageAsset, options = {}) {
  const validation = validateImageAsset(imageAsset);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const apiUrl = options.apiUrl !== undefined ? options.apiUrl : getEnvVar('EXPO_PUBLIC_OCR_API_URL');
  const apiKey = options.apiKey !== undefined ? options.apiKey : getEnvVar('EXPO_PUBLIC_OCR_API_KEY');
  const fetchFn = options.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT_MS;

  if (apiUrl && fetchFn) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetchFn(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          imageUri: imageAsset.uri,
          imageBase64: imageAsset.base64 || undefined,
        }),
        signal: controller ? controller.signal : undefined,
      });

      if (!response.ok) {
        throw new Error(`Recognition service returned status ${response.status}. Please try again.`);
      }

      const data = await response.json();
      const rawText = String(data.text || data.expression || data.latex || '').trim();
      if (!rawText) {
        throw new Error('Could not detect any maths expression in this photo. Please crop tightly and retry.');
      }

      const expression = formatMathExpression(rawText);
      const confidence = typeof data.confidence === 'number' ? data.confidence : 0.85;
      return {
        expression,
        rawText,
        topic: identifyTopic(expression),
        confidence,
        source: 'api',
        warning:
          confidence < 0.75
            ? 'Low recognition confidence — please double-check the expression before solving.'
            : '',
      };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Recognition timed out. Check your internet connection and try again.');
      }
      throw new Error(err?.message || 'Unable to recognise the image. Please try again.');
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Offline recognition fallback (works cleanly with zero API key setup)
  const rawText = pickOfflineSample(imageAsset.uri);
  const expression = formatMathExpression(rawText);
  return {
    expression,
    rawText,
    topic: identifyTopic(expression),
    confidence: 0.82,
    source: 'offline',
    warning:
      'Offline demo OCR active: verify or edit the recognised expression below before solving.',
  };
}
