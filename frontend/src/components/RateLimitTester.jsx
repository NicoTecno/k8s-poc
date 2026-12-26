import { useState } from 'react';
import { probarRateLimit } from '../api.js';

const CANTIDAD = 20;

export default function RateLimitTester({ usarKeyValida }) {
  const [resultados, setResultados] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function disparar() {
    setCargando(true);
    setResultados(null);
    const respuestas = await probarRateLimit(CANTIDAD, usarKeyValida);
    const exitosas = respuestas.filter((r) => r.status === 200).length;
    const bloqueadas = respuestas.filter((r) => r.status === 429).length;
    const otras = respuestas.length - exitosas - bloqueadas;
    setResultados({ exitosas, bloqueadas, otras });
    setCargando(false);
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Rate limiting</h2>
      </div>
      <p className="panel-nota">Dispara {CANTIDAD} pedidos casi en simultáneo contra /usuarios. Sigue siendo el mismo nginx.conf.</p>
      <button onClick={disparar} disabled={cargando}>
        {cargando ? 'Disparando…' : `Disparar ${CANTIDAD} pedidos`}
      </button>
      {resultados && (
        <div className="rate-resultado">
          <span className="rate-ok">{resultados.exitosas} con 200</span>
          <span className="rate-blocked">{resultados.bloqueadas} con 429</span>
          {resultados.otras > 0 && <span className="rate-otras">{resultados.otras} otras</span>}
        </div>
      )}
    </div>
  );
}
