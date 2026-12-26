import { useState } from 'react';

export default function ServicioPanel({ titulo, onConsultar, renderItem, usarKeyValida }) {
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function consultar() {
    setCargando(true);
    const r = await onConsultar(usarKeyValida);
    setResultado(r);
    setCargando(false);
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>{titulo}</h2>
        {resultado && (
          <span className={`status status-${resultado.ok ? 'ok' : 'error'}`}>{resultado.status}</span>
        )}
      </div>
      <button onClick={consultar} disabled={cargando}>
        {cargando ? 'Consultando…' : `Pedir ${titulo.toLowerCase()}`}
      </button>
      {resultado?.pod && <div className="pod-tag">pod: {resultado.pod}</div>}
      {resultado?.ok && <ul className="lista">{resultado.body.map(renderItem)}</ul>}
      {resultado && !resultado.ok && (
        <div className="banner-error">{resultado.body?.error || 'Error'}</div>
      )}
    </div>
  );
}
