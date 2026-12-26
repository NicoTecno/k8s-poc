import { useState } from 'react';
import { obtenerResumen } from '../api.js';

export default function ResumenPanel({ usarKeyValida }) {
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function consultar() {
    setCargando(true);
    const r = await obtenerResumen(usarKeyValida);
    setResultado(r);
    setCargando(false);
  }

  return (
    <div className="panel panel-bff">
      <div className="panel-header">
        <h2>Resumen (BFF)</h2>
        {resultado && (
          <span className={`status status-${resultado.ok ? 'ok' : 'error'}`}>{resultado.status}</span>
        )}
      </div>
      <p className="panel-nota">Una sola llamada — bff-service ya combinó usuarios y productos por vos.</p>
      <button onClick={consultar} disabled={cargando}>
        {cargando ? 'Consultando…' : 'Pedir resumen'}
      </button>
      {resultado?.pod && <div className="pod-tag">pod bff: {resultado.pod}</div>}
      {resultado?.ok && (
        <>
          <div className="resumen-grid">
            <div className="resumen-stat">
              <span className="resumen-valor">{resultado.body.totalUsuarios}</span>
              <span className="resumen-label">usuarios</span>
            </div>
            <div className="resumen-stat">
              <span className="resumen-valor">{resultado.body.totalProductos}</span>
              <span className="resumen-label">productos</span>
            </div>
            <div className="resumen-stat">
              <span className="resumen-valor">${resultado.body.valorInventario.toLocaleString('es-AR')}</span>
              <span className="resumen-label">valor inventario</span>
            </div>
          </div>
          <div className="pod-tag pod-tag-secundario">
            fuentes: usuarios-service ({resultado.body.podUsuarios}) · productos-service ({resultado.body.podProductos})
          </div>
        </>
      )}
      {resultado && !resultado.ok && (
        <div className="banner-error">{resultado.body?.error || 'Error'}</div>
      )}
    </div>
  );
}
