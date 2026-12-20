const DEVTO_ORIGIN = 'https://dev.to';

const DEVTO_HTML_HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7',
  'Accept-Language': 'en-US,en;q=0.9',
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

// Block credential, login, and account settings paths so visitors never send credentials through the proxy
const BLOCKED_PATH_PREFIXES = [
  '/enter',
  '/users/sign_in',
  '/users/sign_up',
  '/users/auth',
  '/users/password',
  '/settings',
  '/signout',
  '/onboarding',
  '/oauth',
];

function buildBridgeScript(proxyOrigin: string): string {
  const safeOriginJson = JSON.stringify(proxyOrigin);
  return `
<style>
  body.hidden-shell #topbar,
  body.hidden-shell header.crayons-header {
    display: flex !important;
  }
</style>
<script>
(function () {
  var PROXY_ORIGIN = ${safeOriginJson};
  var origClassAdd = DOMTokenList.prototype.add;
  DOMTokenList.prototype.add = function () {
    var args = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i] !== 'hidden-shell') args.push(arguments[i]);
    }
    if (args.length > 0) return origClassAdd.apply(this, args);
  };

  function toProxyUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
    if (rawUrl.indexOf('/api/devto') !== -1) return rawUrl;
    try {
      if (rawUrl.charAt(0) === '/' && rawUrl.charAt(1) !== '/') {
        return PROXY_ORIGIN + '/api/devto?path=' + encodeURIComponent(rawUrl);
      }
      var parsed = new URL(rawUrl, '${DEVTO_ORIGIN}/');
      if (parsed.origin === '${DEVTO_ORIGIN}') {
        return PROXY_ORIGIN + '/api/devto?path=' + encodeURIComponent(parsed.pathname + parsed.search);
      }
    } catch (e) {}
    return rawUrl;
  }

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      var u = typeof input === 'string' ? input : (input && input.url) || '';
      if (
        u.indexOf('bb_tabulations') !== -1 ||
        u.indexOf('google-analytics.com') !== -1 ||
        u.indexOf('adsapi.daily.dev') !== -1 ||
        u.indexOf('honeybadger.io') !== -1
      ) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      var proxied = toProxyUrl(u);
      if (proxied !== u) {
        if (typeof input === 'string') {
          return origFetch.call(this, proxied, init);
        }
        return origFetch.call(this, new Request(proxied, input), init);
      }
      return origFetch.apply(this, arguments);
    };
  }

  var origXhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    if (typeof url === 'string') {
      arguments[1] = toProxyUrl(url);
    }
    return origXhrOpen.apply(this, arguments);
  };

  var origPush = history.pushState;
  var origReplace = history.replaceState;
  history.pushState = function (state, title, url) {
    try { return origPush.call(history, state, title, window.location.href); } catch (e) {}
  };
  history.replaceState = function (state, title, url) {
    try { return origReplace.call(history, state, title, window.location.href); } catch (e) {}
  };

  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el.tagName !== 'A') {
      el = el.parentElement;
    }
    if (!el) return;
    var rawHref = el.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;
    try {
      var resolved = new URL(rawHref, '${DEVTO_ORIGIN}/');
      if (resolved.origin === '${DEVTO_ORIGIN}') {
        e.preventDefault();
        e.stopImmediatePropagation();
        var nextUrl = PROXY_ORIGIN + '/api/devto?path=' + encodeURIComponent(resolved.pathname);
        if (resolved.search && resolved.search.length > 1) {
          nextUrl += '&' + resolved.search.slice(1);
        }
        window.location.assign(nextUrl);
      } else if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.open(resolved.href, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {}
  }, true);

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    try {
      var action = form.getAttribute('action') || '/search';
      var resolved = new URL(action, '${DEVTO_ORIGIN}/');
      if (resolved.origin === '${DEVTO_ORIGIN}' && (!form.method || form.method.toLowerCase() === 'get')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var fd = new FormData(form);
        var qs = new URLSearchParams();
        fd.forEach(function (val, key) {
          qs.append(key, String(val));
        });
        var nextUrl = PROXY_ORIGIN + '/api/devto?path=' + encodeURIComponent(resolved.pathname);
        var qStr = qs.toString();
        if (qStr) nextUrl += '&' + qStr;
        window.location.assign(nextUrl);
      }
    } catch (err) {}
  }, true);
})();
</script>
`;
}

function sanitizeSafePath(rawPath: string | null): string {
  if (!rawPath) return '/';
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    trimmed.includes('@') ||
    /[\r\n\0]/.test(trimmed)
  ) {
    return '/';
  }
  return trimmed;
}

function isBlockedCredentialPath(safePath: string): boolean {
  const lower = safePath.toLowerCase();
  return BLOCKED_PATH_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`) || lower.startsWith(`${prefix}?`)
  );
}

export async function handleDevtoProxy(
  requestUrl: string,
  proxyOriginOverride?: string
): Promise<{
  status: number;
  contentType: string;
  body: string;
}> {
  const url = new URL(requestUrl, 'https://forxmas-2026.pages.dev');
  const proxyOrigin = proxyOriginOverride || url.origin;
  const safePath = sanitizeSafePath(url.searchParams.get('path'));

  if (isBlockedCredentialPath(safePath)) {
    return {
      status: 403,
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><html><body style="background:#0d1117;color:#e6edf3;font-family:system-ui;padding:32px;line-height:1.5;">
        <h2 style="color:#ffb347;margin-top:0;">Login &amp; Account Pages Disabled in CRT Mode</h2>
        <p>For your security, sign-in, sign-up, and account settings paths are blocked inside the cabin CRT proxy so your credentials never pass through it.</p>
        <p><a href="${proxyOrigin}/api/devto?path=/" style="color:#58a6ff;">&larr; Return to DEV Community Feed</a> &nbsp;|&nbsp; <a href="https://dev.to${safePath}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;">Open directly on dev.to &nearr;</a></p>
      </body></html>`,
    };
  }

  // Preserve extra query params (like ?q=necoz on /search) so window.location.search works for dev.to JS
  const targetUrl = new URL(`${DEVTO_ORIGIN}${safePath}`);
  url.searchParams.forEach((val, key) => {
    if (key !== 'path') {
      targetUrl.searchParams.append(key, val);
    }
  });

  try {
    const res = await fetch(targetUrl.toString(), {
      headers: DEVTO_HTML_HEADERS,
      redirect: 'follow',
    });

    const contentType = res.headers.get('content-type') || 'text/html; charset=utf-8';
    let body = await res.text();

    if (contentType.includes('text/html')) {
      body = body.replace(/<meta[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');
      const injection = `<base href="${DEVTO_ORIGIN}/" target="_self">${buildBridgeScript(proxyOrigin)}`;
      if (/<head[^>]*>/i.test(body)) {
        body = body.replace(/<head([^>]*)>/i, `<head$1>${injection}`);
      } else {
        body = `${injection}${body}`;
      }
    }

    return {
      status: res.status,
      contentType,
      body,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach dev.to';
    return {
      status: 502,
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><html><body style="background:#0d1117;color:#f85149;font-family:system-ui;padding:24px;"><h3>Could not load dev.to</h3><p>${message}</p><a href="${proxyOrigin}/api/devto?path=/" style="color:#58a6ff;">Retry</a></body></html>`,
    };
  }
}
