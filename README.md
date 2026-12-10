# TacosFranComanda

Aplicación web fullstack para la gestión de comandas en una taquería. Permite administrar mesas, menú y empleados, registrar pedidos con varios platillos, calcular totales automáticamente y llevar el seguimiento de cada orden desde que se levanta hasta que se paga (`pendiente → preparando → entregado → pagado`).

## Integrantes

- Cisneros Guerrero Christian Israel | RS23110297
- Franco Gutiérrez Bryan Guadalupe | RS23110308
- Irving Raúl López Apolinar | RS23110290

## Requisitos previos

- Node.js (v20 o superior)
- MongoDB Atlas o una instancia local de MongoDB con replica set habilitado (requerido para transacciones)

## Instalación y ejecución

1. Clonar el repositorio e instalar dependencias:

```bash
git clone [https://github.com/Viviano-irl/TacosFranComanda.git](https://github.com/Viviano-irl/TacosFranComanda.git)
cd TacosFranComanda
npm --prefix backend ci
npm --prefix frontend ci
