import express from 'express';

const app = express();
const POD = process.env.HOSTNAME || 'local';

const productos = [
  { id: 1, nombre: 'Teclado mecánico', precio: 45000 },
  { id: 2, nombre: 'Mouse inalámbrico', precio: 18000 },
  { id: 3, nombre: 'Monitor 27"', precio: 210000 },
  { id: 4, nombre: 'Auriculares', precio: 32000 }
];

app.get('/productos', (req, res) => {
  res.set('X-Pod-Name', POD);
  console.log(`[productos-service] GET /productos (pod: ${POD})`);
  res.json(productos);
});

app.get('/productos/:id', (req, res) => {
  const producto = productos.find((p) => p.id === Number(req.params.id));
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.set('X-Pod-Name', POD);
  res.json(producto);
});

const PORT = 3002;
app.listen(PORT, () => console.log(`productos-service escuchando en :${PORT} (pod: ${POD})`));
