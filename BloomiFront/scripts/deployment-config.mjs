export function deploymentApiUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error('Configura VITE_API_URL con la URL HTTPS del backend terminada en /api.'); }
  const hostname = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash
      || !hostname.includes('.') || hostname === 'localhost' || hostname.endsWith('.localhost')
      || hostname.endsWith('.invalid') || hostname.endsWith('.test')
      || /^(127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)
      || !/^\/api\/?$/.test(url.pathname)) {
    throw new Error('VITE_API_URL debe ser la URL pública HTTPS del backend, sin credenciales ni parámetros, terminada en /api.');
  }
  return url.href.replace(/\/$/, '');
}
