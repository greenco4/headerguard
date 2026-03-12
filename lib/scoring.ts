export type RuleResult = {
  name: string;
  category: "security" | "disclosure" | "cookies";
  maxPoints: number;
  points: number;
  status: "pass" | "warn" | "fail";
  message: string;
  fix: string | null;
};

export type ScanResult = {
  score: number;
  grade: string;
  rules: RuleResult[];
  categories: {
    security: { score: number; max: number };
    disclosure: { score: number; max: number };
    cookies: { score: number; max: number };
  };
};

function getGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 50) return "D";
  return "F";
}

function parseHeaderValue(headers: Headers, name: string): string | null {
  return headers.get(name);
}

function checkHSTS(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "strict-transport-security");
  if (!value) {
    return {
      name: "Strict-Transport-Security",
      category: "security",
      maxPoints: 10,
      points: 0,
      status: "fail",
      message: "HSTS header is missing. Your site can be accessed over plain HTTP.",
      fix: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains',
    };
  }
  const maxAgeMatch = value.match(/max-age=(\d+)/i);
  const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 0;
  const hasSubDomains = /includeSubDomains/i.test(value);

  if (maxAge >= 31536000) {
    return {
      name: "Strict-Transport-Security",
      category: "security",
      maxPoints: 10,
      points: 10,
      status: "pass",
      message: `HSTS enabled with max-age=${maxAge}${hasSubDomains ? " and includeSubDomains" : ""}.`,
      fix: null,
    };
  }
  if (maxAge >= 15768000) {
    return {
      name: "Strict-Transport-Security",
      category: "security",
      maxPoints: 10,
      points: 7,
      status: "warn",
      message: `HSTS max-age is ${maxAge} (6+ months). Recommend at least 1 year (31536000).`,
      fix: "Increase max-age to 31536000 (1 year) for full protection.",
    };
  }
  return {
    name: "Strict-Transport-Security",
    category: "security",
    maxPoints: 10,
    points: 4,
    status: "warn",
    message: `HSTS max-age is only ${maxAge}. This is too short for effective protection.`,
    fix: "Set max-age to at least 31536000 (1 year).",
  };
}

function checkCSP(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "content-security-policy");
  if (!value) {
    return {
      name: "Content-Security-Policy",
      category: "security",
      maxPoints: 12,
      points: 0,
      status: "fail",
      message: "No Content-Security-Policy header. Your site has no XSS mitigation via CSP.",
      fix: "Add a Content-Security-Policy header. Start with: default-src 'self'; script-src 'self'",
    };
  }
  const hasUnsafeInline = /unsafe-inline/i.test(value);
  const hasUnsafeEval = /unsafe-eval/i.test(value);

  if (!hasUnsafeInline && !hasUnsafeEval) {
    return {
      name: "Content-Security-Policy",
      category: "security",
      maxPoints: 12,
      points: 12,
      status: "pass",
      message: "CSP is present and doesn't use unsafe-inline or unsafe-eval.",
      fix: null,
    };
  }
  if (hasUnsafeInline && hasUnsafeEval) {
    return {
      name: "Content-Security-Policy",
      category: "security",
      maxPoints: 12,
      points: 4,
      status: "warn",
      message: "CSP uses both 'unsafe-inline' and 'unsafe-eval', significantly reducing protection.",
      fix: "Remove 'unsafe-inline' and 'unsafe-eval'. Use nonces or hashes for inline scripts.",
    };
  }
  if (hasUnsafeInline) {
    return {
      name: "Content-Security-Policy",
      category: "security",
      maxPoints: 12,
      points: 6,
      status: "warn",
      message: "CSP uses 'unsafe-inline' which weakens XSS protection.",
      fix: "Replace 'unsafe-inline' with nonces or hashes for inline scripts.",
    };
  }
  return {
    name: "Content-Security-Policy",
    category: "security",
    maxPoints: 12,
    points: 4,
    status: "warn",
    message: "CSP uses 'unsafe-eval' which allows dynamic code execution.",
    fix: "Remove 'unsafe-eval' from your CSP. Refactor code to avoid eval().",
  };
}

function checkXContentTypeOptions(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "x-content-type-options");
  if (!value) {
    return {
      name: "X-Content-Type-Options",
      category: "security",
      maxPoints: 8,
      points: 0,
      status: "fail",
      message: "X-Content-Type-Options header missing. Browsers may MIME-sniff responses.",
      fix: "Add header: X-Content-Type-Options: nosniff",
    };
  }
  if (value.toLowerCase() === "nosniff") {
    return {
      name: "X-Content-Type-Options",
      category: "security",
      maxPoints: 8,
      points: 8,
      status: "pass",
      message: "X-Content-Type-Options is set to nosniff. MIME-sniffing is prevented.",
      fix: null,
    };
  }
  return {
    name: "X-Content-Type-Options",
    category: "security",
    maxPoints: 8,
    points: 2,
    status: "warn",
    message: `X-Content-Type-Options has unexpected value: "${value}".`,
    fix: 'Set value to "nosniff".',
  };
}

function checkXFrameOptions(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "x-frame-options");
  if (!value) {
    return {
      name: "X-Frame-Options",
      category: "security",
      maxPoints: 8,
      points: 0,
      status: "fail",
      message: "X-Frame-Options header missing. Your site can be embedded in iframes (clickjacking risk).",
      fix: "Add header: X-Frame-Options: DENY (or SAMEORIGIN if you need same-origin framing)",
    };
  }
  const upper = value.toUpperCase();
  if (upper === "DENY" || upper === "SAMEORIGIN") {
    return {
      name: "X-Frame-Options",
      category: "security",
      maxPoints: 8,
      points: 8,
      status: "pass",
      message: `X-Frame-Options is set to ${upper}. Clickjacking protection is active.`,
      fix: null,
    };
  }
  return {
    name: "X-Frame-Options",
    category: "security",
    maxPoints: 8,
    points: 4,
    status: "warn",
    message: `X-Frame-Options value "${value}" is deprecated or non-standard.`,
    fix: 'Use "DENY" or "SAMEORIGIN" instead.',
  };
}

function checkReferrerPolicy(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "referrer-policy");
  if (!value) {
    return {
      name: "Referrer-Policy",
      category: "security",
      maxPoints: 7,
      points: 0,
      status: "fail",
      message: "No Referrer-Policy header. Full URLs may leak to third parties via the Referer header.",
      fix: "Add header: Referrer-Policy: strict-origin-when-cross-origin",
    };
  }
  const strict = ["strict-origin-when-cross-origin", "no-referrer", "same-origin"];
  if (strict.includes(value.toLowerCase())) {
    return {
      name: "Referrer-Policy",
      category: "security",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: `Referrer-Policy is set to "${value}". Referrer information is properly restricted.`,
      fix: null,
    };
  }
  return {
    name: "Referrer-Policy",
    category: "security",
    maxPoints: 7,
    points: 5,
    status: "warn",
    message: `Referrer-Policy is "${value}". Consider a stricter policy.`,
    fix: 'Use "strict-origin-when-cross-origin" or "no-referrer" for better privacy.',
  };
}

function checkPermissionsPolicy(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "permissions-policy");
  if (!value) {
    return {
      name: "Permissions-Policy",
      category: "security",
      maxPoints: 8,
      points: 0,
      status: "fail",
      message: "No Permissions-Policy header. Browser features like camera, mic, and geolocation are unrestricted.",
      fix: 'Add header: Permissions-Policy: camera=(), microphone=(), geolocation=()',
    };
  }
  const restrictsCamera = /camera=\(\)/.test(value);
  const restrictsMic = /microphone=\(\)/.test(value);
  const restrictsGeo = /geolocation=\(\)/.test(value);

  if (restrictsCamera && restrictsMic && restrictsGeo) {
    return {
      name: "Permissions-Policy",
      category: "security",
      maxPoints: 8,
      points: 8,
      status: "pass",
      message: "Permissions-Policy restricts camera, microphone, and geolocation.",
      fix: null,
    };
  }
  return {
    name: "Permissions-Policy",
    category: "security",
    maxPoints: 8,
    points: 5,
    status: "warn",
    message: "Permissions-Policy is present but doesn't restrict all sensitive features.",
    fix: "Add restrictions for camera=(), microphone=(), geolocation=() at minimum.",
  };
}

function checkCOOP(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "cross-origin-opener-policy");
  if (!value) {
    return {
      name: "Cross-Origin-Opener-Policy",
      category: "security",
      maxPoints: 4,
      points: 0,
      status: "fail",
      message: "No Cross-Origin-Opener-Policy header.",
      fix: "Add header: Cross-Origin-Opener-Policy: same-origin",
    };
  }
  if (value.toLowerCase() === "same-origin") {
    return {
      name: "Cross-Origin-Opener-Policy",
      category: "security",
      maxPoints: 4,
      points: 4,
      status: "pass",
      message: "COOP is set to same-origin. Cross-origin window references are isolated.",
      fix: null,
    };
  }
  if (value.toLowerCase() === "same-origin-allow-popups") {
    return {
      name: "Cross-Origin-Opener-Policy",
      category: "security",
      maxPoints: 4,
      points: 3,
      status: "warn",
      message: "COOP allows popups. Consider same-origin for full isolation.",
      fix: 'Use "same-origin" unless you need popup window references.',
    };
  }
  return {
    name: "Cross-Origin-Opener-Policy",
    category: "security",
    maxPoints: 4,
    points: 1,
    status: "warn",
    message: `COOP value "${value}" is not standard.`,
    fix: 'Use "same-origin" for maximum isolation.',
  };
}

function checkCORP(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "cross-origin-resource-policy");
  if (!value) {
    return {
      name: "Cross-Origin-Resource-Policy",
      category: "security",
      maxPoints: 3,
      points: 0,
      status: "fail",
      message: "No Cross-Origin-Resource-Policy header.",
      fix: "Add header: Cross-Origin-Resource-Policy: same-origin",
    };
  }
  if (["same-origin", "same-site"].includes(value.toLowerCase())) {
    return {
      name: "Cross-Origin-Resource-Policy",
      category: "security",
      maxPoints: 3,
      points: 3,
      status: "pass",
      message: `CORP is set to ${value}. Resources are protected from cross-origin loading.`,
      fix: null,
    };
  }
  return {
    name: "Cross-Origin-Resource-Policy",
    category: "security",
    maxPoints: 3,
    points: 1,
    status: "warn",
    message: `CORP value "${value}" may not provide expected protection.`,
    fix: 'Use "same-origin" or "same-site".',
  };
}

function checkServerHeader(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "server");
  if (!value) {
    return {
      name: "Server Header",
      category: "disclosure",
      maxPoints: 8,
      points: 8,
      status: "pass",
      message: "Server header is not present. No server software disclosure.",
      fix: null,
    };
  }
  const hasVersion = /\d+\.\d+/.test(value);
  if (hasVersion) {
    return {
      name: "Server Header",
      category: "disclosure",
      maxPoints: 8,
      points: 0,
      status: "fail",
      message: `Server header discloses "${value}" including version number.`,
      fix: "Remove the Server header or strip the version number.",
    };
  }
  return {
    name: "Server Header",
    category: "disclosure",
    maxPoints: 8,
    points: 5,
    status: "warn",
    message: `Server header shows "${value}". No version, but software type is exposed.`,
    fix: "Consider removing the Server header entirely to minimize information leakage.",
  };
}

function checkXPoweredBy(headers: Headers): RuleResult {
  const value = parseHeaderValue(headers, "x-powered-by");
  if (!value) {
    return {
      name: "X-Powered-By",
      category: "disclosure",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: "X-Powered-By header is not present. No framework disclosure.",
      fix: null,
    };
  }
  return {
    name: "X-Powered-By",
    category: "disclosure",
    maxPoints: 7,
    points: 0,
    status: "fail",
    message: `X-Powered-By discloses "${value}". Attackers can target known vulnerabilities.`,
    fix: "Remove the X-Powered-By header from your server configuration.",
  };
}

function checkAspNetHeaders(headers: Headers): RuleResult {
  const aspnet = parseHeaderValue(headers, "x-aspnet-version");
  const aspnetmvc = parseHeaderValue(headers, "x-aspnetmvc-version");
  if (!aspnet && !aspnetmvc) {
    return {
      name: "ASP.NET Version Headers",
      category: "disclosure",
      maxPoints: 5,
      points: 5,
      status: "pass",
      message: "No ASP.NET version headers detected.",
      fix: null,
    };
  }
  const disclosed = [aspnet && `X-AspNet-Version: ${aspnet}`, aspnetmvc && `X-AspNetMvc-Version: ${aspnetmvc}`]
    .filter(Boolean)
    .join(", ");
  return {
    name: "ASP.NET Version Headers",
    category: "disclosure",
    maxPoints: 5,
    points: 0,
    status: "fail",
    message: `Framework version disclosed: ${disclosed}.`,
    fix: "Remove X-AspNet-Version and X-AspNetMvc-Version headers.",
  };
}

function parseCookies(headers: Headers): string[] {
  const cookies: string[] = [];
  // Headers.getSetCookie() returns all Set-Cookie headers
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }
  // Fallback: try to get raw header
  const raw = headers.get("set-cookie");
  if (raw) cookies.push(raw);
  return cookies;
}

function checkCookieSecure(headers: Headers): RuleResult {
  const cookies = parseCookies(headers);
  if (cookies.length === 0) {
    return {
      name: "Cookie: Secure Flag",
      category: "cookies",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: "No cookies set. (N/A)",
      fix: null,
    };
  }
  const allSecure = cookies.every((c) => /;\s*secure/i.test(c));
  if (allSecure) {
    return {
      name: "Cookie: Secure Flag",
      category: "cookies",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: "All cookies have the Secure flag.",
      fix: null,
    };
  }
  return {
    name: "Cookie: Secure Flag",
    category: "cookies",
    maxPoints: 7,
    points: 3,
    status: "warn",
    message: "Some cookies are missing the Secure flag and may be sent over HTTP.",
    fix: "Add the Secure flag to all cookies.",
  };
}

function checkCookieHttpOnly(headers: Headers): RuleResult {
  const cookies = parseCookies(headers);
  if (cookies.length === 0) {
    return {
      name: "Cookie: HttpOnly Flag",
      category: "cookies",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: "No cookies set. (N/A)",
      fix: null,
    };
  }
  const allHttpOnly = cookies.every((c) => /;\s*httponly/i.test(c));
  if (allHttpOnly) {
    return {
      name: "Cookie: HttpOnly Flag",
      category: "cookies",
      maxPoints: 7,
      points: 7,
      status: "pass",
      message: "All cookies have the HttpOnly flag.",
      fix: null,
    };
  }
  return {
    name: "Cookie: HttpOnly Flag",
    category: "cookies",
    maxPoints: 7,
    points: 3,
    status: "warn",
    message: "Some cookies are missing HttpOnly. They can be accessed by JavaScript (XSS risk).",
    fix: "Add the HttpOnly flag to session and authentication cookies.",
  };
}

function checkCookieSameSite(headers: Headers): RuleResult {
  const cookies = parseCookies(headers);
  if (cookies.length === 0) {
    return {
      name: "Cookie: SameSite Attribute",
      category: "cookies",
      maxPoints: 6,
      points: 6,
      status: "pass",
      message: "No cookies set. (N/A)",
      fix: null,
    };
  }
  const allSameSite = cookies.every((c) => /;\s*samesite=(strict|lax)/i.test(c));
  if (allSameSite) {
    return {
      name: "Cookie: SameSite Attribute",
      category: "cookies",
      maxPoints: 6,
      points: 6,
      status: "pass",
      message: "All cookies have SameSite set to Strict or Lax.",
      fix: null,
    };
  }
  return {
    name: "Cookie: SameSite Attribute",
    category: "cookies",
    maxPoints: 6,
    points: 3,
    status: "warn",
    message: "Some cookies are missing the SameSite attribute (CSRF risk).",
    fix: "Add SameSite=Lax (or Strict) to all cookies.",
  };
}

export function scoreHeaders(headers: Headers): ScanResult {
  const rules: RuleResult[] = [
    checkHSTS(headers),
    checkCSP(headers),
    checkXContentTypeOptions(headers),
    checkXFrameOptions(headers),
    checkReferrerPolicy(headers),
    checkPermissionsPolicy(headers),
    checkCOOP(headers),
    checkCORP(headers),
    checkServerHeader(headers),
    checkXPoweredBy(headers),
    checkAspNetHeaders(headers),
    checkCookieSecure(headers),
    checkCookieHttpOnly(headers),
    checkCookieSameSite(headers),
  ];

  const categories = {
    security: { score: 0, max: 0 },
    disclosure: { score: 0, max: 0 },
    cookies: { score: 0, max: 0 },
  };

  for (const rule of rules) {
    categories[rule.category].score += rule.points;
    categories[rule.category].max += rule.maxPoints;
  }

  const score = rules.reduce((sum, r) => sum + r.points, 0);
  const grade = getGrade(score);

  return { score, grade, rules, categories };
}
