import { useState } from 'react';
import ServicioPanel from './components/ServicioPanel.jsx';
import ResumenPanel from './components/ResumenPanel.jsx';
import RateLimitTester from './components/RateLimitTester.jsx';
import { obtenerUsuarios, obtenerProductos } from './api.js';

export default function App() {
  const [usarKeyValida, setUsarKeyValida] = useState(true);

  return (
    <div className="page">
      <header className="header">
        <h1>Gateway en Kubernetes</h1>
        <span className="tag">demo Kubernetes</span>
      </header>

      <p className="intro">
        Mismo gateway, misma API key, mismo rate limiting — ahora corren
        arriba de un cluster de Kubernetes local en vez de Docker Compose.
        Cada tarjeta muestra qué pod respondió: hacé click varias veces
        seguidas y mirá cómo Kubernetes reparte la carga entre réplicas.
      </p>

      <label className="key-toggle">
        <input
          type="checkbox"
          checked={usarKeyValida}
          onChange={(e) => setUsarKeyValida(e.target.checked)}
        />
        Usar API key válida
      </label>

      <div className="grid">
        <ServicioPanel
          titulo="Usuarios"
          usarKeyValida={usarKeyValida}
          onConsultar={obtenerUsuarios}
          renderItem={(u) => <li key={u.id}>{u.nombre} — {u.email}</li>}
        />
        <ServicioPanel
          titulo="Productos"
          usarKeyValida={usarKeyValida}
          onConsultar={obtenerProductos}
          renderItem={(p) => <li key={p.id}>{p.nombre} — ${p.precio.toLocaleString('es-AR')}</li>}
        />
      </div>

      <ResumenPanel usarKeyValida={usarKeyValida} />
      <RateLimitTester usarKeyValida={usarKeyValida} />
    </div>
  );
}
