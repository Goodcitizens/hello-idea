/** Approximate geo from Vercel edge headers. Never store raw IPs. */

export function readGeo(request) {
  const country = clean(
    request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      '',
  );
  const city = clean(
    request.headers.get('x-vercel-ip-city') ||
      request.headers.get('x-vercel-ip-city-latlong')?.split(',')[0] ||
      '',
  );
  return {
    country: country && country !== 'XX' ? country.toUpperCase() : null,
    city: city || null,
  };
}

function clean(value) {
  try {
    return decodeURIComponent(String(value || ''))
      .replace(/\+/g, ' ')
      .trim()
      .slice(0, 80);
  } catch {
    return String(value || '')
      .trim()
      .slice(0, 80);
  }
}

export function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64);
  return (request.headers.get('x-real-ip') || 'unknown').slice(0, 64);
}
