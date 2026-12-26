# PoC Kubernetes — el Gateway, pero orquestado

Mismo Gateway + BFF del proyecto anterior, preparado para un cluster de
Kubernetes local (`kind`) en vez de Docker Compose. La app casi no cambia:
cambia quién la administra.

> **Estado:** los manifiestos todavía no se ejecutaron en un cluster. Los
> comportamientos que se describen abajo son los esperados, sin verificar.

Requiere Docker, Node 18+, [kind](https://kind.sigs.k8s.io/) y `kubectl`
instalados.

## 1. Crear el cluster local

```bash
kind create cluster --name k8s-poc
```

## 2. Construir las 3 imágenes y cargarlas al cluster

`kind` corre Kubernetes dentro de contenedores Docker propios, así que
no ve las imágenes de tu Docker normal — hay que cargárselas a mano.

```bash
docker build -t usuarios-service:local ./usuarios-service
docker build -t productos-service:local ./productos-service
docker build -t bff-service:local ./bff-service

kind load docker-image usuarios-service:local --name k8s-poc
kind load docker-image productos-service:local --name k8s-poc
kind load docker-image bff-service:local --name k8s-poc
```

## 3. Aplicar los manifiestos

```bash
kubectl apply -f k8s/00-namespace.yaml
kubectl apply -f k8s/
```

Revisá que todo esté corriendo (puede tardar unos segundos):

```bash
kubectl get pods -n k8s-poc
```

Deberías ver 2 pods de `usuarios-service`, 2 de `productos-service`, 2
de `bff-service` y 1 de `gateway`, todos en estado `Running`.

## 4. Exponer el gateway en tu máquina

```bash
kubectl port-forward -n k8s-poc service/gateway 8080:80
```

Dejalo corriendo en su propia terminal — mientras esté abierta,
`localhost:8080` apunta al gateway dentro del cluster.

## 5. Arrancar el frontend (igual que siempre)

```bash
cd frontend
npm install
npm run dev
```

Abrí http://localhost:5173. El frontend le habla a `localhost:8080`
exactamente igual que en el proyecto anterior — la API key y el rate
limiting siguen funcionando porque es el mismo `nginx.conf`, ahora
guardado como ConfigMap.

## Lo nuevo: mirá qué pod te contesta

Cada tarjeta muestra qué pod respondió. Hacé click varias veces
seguidas en "Pedir usuarios" y mirá el nombre del pod alternar entre
las 2 réplicas — Kubernetes está repartiendo la carga solo, sin que
programemos ningún balanceador.

## Las dos demos que de verdad importan

**Escalar en caliente, sin tocar código ni reiniciar nada:**

```bash
kubectl scale deployment usuarios-service -n k8s-poc --replicas=5
kubectl get pods -n k8s-poc -l app=usuarios-service
```

Volvé al frontend y seguí pidiendo usuarios — ahora vas a ver 5 pods
distintos turnándose.

**Auto-recuperación — matá un pod a mano y mirá qué pasa:**

```bash
kubectl get pods -n k8s-poc -l app=usuarios-service
kubectl delete pod <nombre-de-un-pod-de-la-lista> -n k8s-poc
kubectl get pods -n k8s-poc -l app=usuarios-service
```

Un pod nuevo va a aparecer solo, con otro nombre, para reemplazar al
que borraste. El Deployment declaró "quiero 5 de estos corriendo
siempre" y Kubernetes lo cumple pase lo que pase — mientras tanto, el
frontend ni se entera: los otros pods siguieron respondiendo.

## Para limpiar todo

```bash
kind delete cluster --name k8s-poc
```
