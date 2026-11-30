import { toPng } from 'html-to-image';

const fontDataUrlCache = new Map<string, string>();
let cachedFontCss: string | null = null;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert font blob to data URL'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

async function fetchAsDataUrlCached(url: string): Promise<string | null> {
  if (url.startsWith('data:')) return url;
  const cached = fontDataUrlCache.get(url);
  if (cached) return cached;

  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await blobToDataUrl(blob);
    fontDataUrlCache.set(url, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}

async function inlineCssUrls(cssText: string, baseUrl: string | null): Promise<string> {
  const urlMatches = Array.from(cssText.matchAll(/url\((['"]?)([^)'"]+)\1\)/g));
  if (urlMatches.length === 0) return cssText;

  let updated = cssText;
  for (const match of urlMatches) {
    const fullMatch = match[0];
    const rawUrl = match[2];
    if (!rawUrl || rawUrl.startsWith('data:')) continue;

    let resolvedUrl = rawUrl;
    try {
      resolvedUrl = baseUrl ? new URL(rawUrl, baseUrl).href : new URL(rawUrl, window.location.href).href;
    } catch {
      continue;
    }

    const dataUrl = await fetchAsDataUrlCached(resolvedUrl);
    if (dataUrl) {
      updated = updated.split(fullMatch).join(`url("${dataUrl}")`);
    }
  }
  return updated;
}

async function buildSafeFontEmbedCss(): Promise<string> {
  if (cachedFontCss !== null) return cachedFontCss;

  const chunks: string[] = [];

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null;
    try {
      rules = sheet.cssRules;
    } catch {
      rules = null;
    }

    if (rules) {
      for (const rule of Array.from(rules)) {
        if (rule.type === CSSRule.FONT_FACE_RULE) {
          const inlined = await inlineCssUrls(rule.cssText, sheet.href);
          chunks.push(inlined);
        }
      }
    } else if (sheet.href && sheet.href.startsWith('https://fonts.googleapis.com/')) {
      try {
        const res = await fetch(sheet.href, { mode: 'cors' });
        if (res.ok) {
          const cssText = await res.text();
          const inlined = await inlineCssUrls(cssText, sheet.href);
          chunks.push(inlined);
        }
      } catch {
        // Ignore font fetch failures silently and fall back to system fonts
      }
    }
  }

  cachedFontCss = chunks.join('\n');
  return cachedFontCss;
}

export async function exportElementToPng(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const scrollContainers = Array.from(
    element.querySelectorAll<HTMLElement>('[data-export-scroll="true"]')
  );

  const prevRootStyle = {
    height: element.style.height,
    maxHeight: element.style.maxHeight,
    overflow: element.style.overflow,
  };

  const prevScrollStyles = scrollContainers.map((el) => ({
    el,
    height: el.style.height,
    maxHeight: el.style.maxHeight,
    overflow: el.style.overflow,
  }));

  try {
    element.style.height = 'auto';
    element.style.maxHeight = 'none';
    element.style.overflow = 'visible';

    for (const item of scrollContainers) {
      item.style.height = 'auto';
      item.style.maxHeight = 'none';
      item.style.overflow = 'visible';
    }

    const fullWidth = Math.max(element.scrollWidth, element.clientWidth);
    const fullHeight = Math.max(
      element.scrollHeight,
      element.clientHeight,
      ...scrollContainers.map((el) => el.scrollHeight)
    );

    const fontEmbedCSS = await buildSafeFontEmbedCss();

    const baseOptions = {
      pixelRatio: 2,
      backgroundColor: '#F3F2EE',
      width: fullWidth,
      height: fullHeight,
      cacheBust: true,
      filter: (node: Node) =>
        !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
    };

    let dataUrl: string;
    try {
      dataUrl = await toPng(element, { ...baseOptions, fontEmbedCSS });
    } catch {
      dataUrl = await toPng(element, { ...baseOptions, skipFonts: true, fontEmbedCSS: '' });
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    element.style.height = prevRootStyle.height;
    element.style.maxHeight = prevRootStyle.maxHeight;
    element.style.overflow = prevRootStyle.overflow;

    for (const { el, height, maxHeight, overflow } of prevScrollStyles) {
      el.style.height = height;
      el.style.maxHeight = maxHeight;
      el.style.overflow = overflow;
    }
  }
}
