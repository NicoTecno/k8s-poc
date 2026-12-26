import express from 'express';

const app = express();
const POD = process.env.HOSTNAME || 'local';

app.get('/resumen', async (req, res) => {
  console.log(`[bff-service] GET /resumen (pod: ${POD}) — agregando usuarios-service y productos-service`);
  try {
    const [resUsuarios, resProductos] = await Promise.all([
      fetch('http://usuarios-service:3001/usuarios'),
      fetch('http://productos-service:3002/productos')
    ]);

    if (!resUsuarios.ok || !resProductos.ok) {
      throw new Error('alguno de los servicios internos respondió con error');
    }

    const usuarios = await resUsuarios.json();
    const productos = await resProductos.json();

    res.set('X-Pod-Name', POD);
    res.json({
      totalUsuarios: usuarios.length,
      totalProductos: productos.length,
      productosDestacados: productos.slice(0, 3),
      valorInventario: productos.reduce((acc, p) => acc + p.precio, 0),
      // Qué pods de los otros dos servicios contestaron esta vez —
      // para ver el balanceo también "puertas adentro" del BFF.
      podUsuarios: resUsuarios.headers.get('x-pod-name'),
      podProductos: resProductos.headers.get('x-pod-name')
    });
  } catch (err) {
    console.error('Error agregando datos:', err.message);
    res.status(502).json({ error: 'No se pudo armar el resumen' });
  }
});

const PORT = 3003;
app.listen(PORT, () => console.log(`bff-service escuchando en :${PORT} (pod: ${POD})`));
