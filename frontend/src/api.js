const GATEWAY_URL = 'http://localhost:8080';
const KEY_VALIDA = 'demo-key-123';
const KEY_INVALIDA = 'key-incorrecta';

async function llamarGateway(path, usarKeyValida) {
  const res = await fetch(`${GATEWAY_URL}${path}`, {
    headers: { 'X-API-Key': usarKeyValida ? KEY_VALIDA : KEY_INVALIDA }
  });
  const body = await res.json().catch(() => null);
  const pod = res.headers.get('x-pod-name');
  return { ok: res.ok, status: res.status, body, pod };
}

export function obtenerUsuarios(usarKeyValida) {
  return llamarGateway('/usuarios', usarKeyValida);
}

export function obtenerProductos(usarKeyValida) {
  return llamarGateway('/productos', usarKeyValida);
}

export function obtenerResumen(usarKeyValida) {
  return llamarGateway('/bff/resumen', usarKeyValida);
}

export function probarRateLimit(cantidad, usarKeyValida) {
  const pedidos = Array.from({ length: cantidad }, () => llamarGateway('/usuarios', usarKeyValida));
  return Promise.all(pedidos);
}
