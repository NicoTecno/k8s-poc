import express from 'express';

const app = express();
// Kubernetes le pone al contenedor el nombre del pod como hostname —
// por eso esta variable, sin configurar nada, nos dice en qué pod
// estamos corriendo.
const POD = process.env.HOSTNAME || 'local';

const usuarios = [
  { id: 1, nombre: 'Juana Pérez', email: 'juana@ejemplo.com' },
  { id: 2, nombre: 'Martín Gómez', email: 'martin@ejemplo.com' },
  { id: 3, nombre: 'Sofía Ruiz', email: 'sofia@ejemplo.com' }
];

app.get('/usuarios', (req, res) => {
  res.set('X-Pod-Name', POD);
  console.log(`[usuarios-service] GET /usuarios (pod: ${POD})`);
  res.json(usuarios);
});

app.get('/usuarios/:id', (req, res) => {
  const usuario = usuarios.find((u) => u.id === Number(req.params.id));
  if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.set('X-Pod-Name', POD);
  res.json(usuario);
});

const PORT = 3001;
app.listen(PORT, () => console.log(`usuarios-service escuchando en :${PORT} (pod: ${POD})`));
