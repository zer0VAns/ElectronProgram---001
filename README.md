# Taller Mecánico

Sistema de gestión de escritorio para talleres mecánicos. Administra clientes, vehículos, órdenes de trabajo, presupuestos y reportes — 100% offline, sin depender de internet ni de servicios en la nube.

El centro del sistema es el **vehículo**: cada auto que pasa por el taller acumula un historial completo y permanente de clientes, órdenes, presupuestos y chequeos, sin importar cuántas veces vuelva.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Plataforma | [Electron](https://www.electronjs.org/) + [electron-vite](https://electron-vite.org/) |
| UI | React 19 + TypeScript |
| Estilos | Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com/) |
| Base de datos | SQLite (archivo único, local) |
| ORM | [Prisma 7](https://www.prisma.io/) (con adapter `better-sqlite3`) |
| Gráficos | Recharts |
| Estado global | Zustand |
| Ruteo | React Router (`HashRouter`) |

No hay servidor, API REST, ni backend remoto. Toda la lógica corre dentro del proceso de Electron y persiste en un archivo `.db` local en la carpeta de datos del usuario.

## Funcionalidades

- **Clientes** — alta, edición, baja lógica, búsqueda, ficha con vehículos y órdenes asociadas.
- **Vehículos** — alta con identificador interno automático (`V-000001`) para autos sin patente todavía, ficha completa por vehículo.
- **Órdenes de trabajo** — estados con colores, checklist de puntos chequeados (OK / Reparar / Urgente), líneas de repuestos, cálculo de costos.
- **Presupuestos** — ítems dinámicos, aprobación total o parcial, conversión automática a orden de trabajo.
- **Impresión / PDF** — genera un comprobante de orden de trabajo con el logo y datos del taller, listo para imprimir o enviar al cliente.
- **Dashboard** — métricas del día: vehículos ingresados, órdenes abiertas, atrasos, ingresos del mes.
- **Reportes** — ingresos por mes (gráfico) y ranking de clientes por actividad.
- **Configuración** — datos del taller (usados en el PDF) y opción de reseteo completo de datos.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior
- npm

## Instalación

```bash
git clone <url-del-repositorio>
cd TallerMecanico
npm install
```

## Base de datos

El proyecto usa Prisma con SQLite. El schema vive en `database/schema/schema.prisma`.

Para generar el cliente de Prisma y aplicar las migraciones en desarrollo:

```bash
npx prisma generate
npx prisma migrate dev
```

Esto crea `database/database.db`. En producción (app empaquetada), la base de datos se crea automáticamente en la carpeta de datos del usuario (`%APPDATA%/tallermecanico/data` en Windows) la primera vez que se abre la app, ejecutando las migraciones ya generadas.

## Desarrollo

```bash
npm run dev
```

Levanta Electron con hot-reload en el proceso `renderer` (React). Cambios en `main` o `preload` requieren reiniciar el proceso (`Ctrl+C` y `npm run dev` de nuevo).

## Build

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

El instalador queda en `dist/`. En Windows genera `tallermecanico-<version>-setup.exe` (instalador NSIS) además de una versión descomprimida en `dist/win-unpacked/`.

## Estructura del proyecto

```
TallerMecanico/
│
├── src/
│   ├── main/               # Proceso principal de Electron
│   │   ├── ipc/             # Handlers IPC, uno por dominio (clientes, vehiculos, ordenes...)
│   │   ├── pdf/              # Generación de HTML para los comprobantes en PDF
│   │   ├── db.ts             # Instancia única de Prisma Client
│   │   └── index.ts          # Entry point del proceso main
│   │
│   ├── preload/             # Puente seguro entre main y renderer (contextBridge)
│   │
│   └── renderer/src/        # Aplicación React
│       ├── pages/            # Una carpeta por módulo (Clientes, Vehiculos, Ordenes...)
│       ├── layouts/          # Layout principal (Sidebar + contenido)
│       ├── components/ui/    # Componentes de shadcn/ui
│       ├── lib/               # Helpers compartidos (estados, utils)
│       └── store/             # Estado global (Zustand)
│
├── database/
│   ├── schema/
│   │   ├── schema.prisma     # Modelo de datos
│   │   └── migrations/       # Migraciones SQL generadas por Prisma
│   └── database.db           # Base de datos local (desarrollo, no versionada)
│
├── resources/                # Logo del taller e ícono de la app
│
└── prisma.config.ts          # Configuración de conexión para la CLI de Prisma
```

## Modelo de datos

El esquema completo está en `database/schema/schema.prisma`. Entidades principales:

- `Cliente` → `Vehiculo` (1 a N)
- `Vehiculo` → `Orden`, `Presupuesto`, `Foto`, `Documento` (1 a N)
- `Orden` → `OrdenItemRepuesto`, `PuntoChequeo`, `DanoVehiculo` (1 a N)
- `Presupuesto` → `PresupuestoItem` (1 a N), y opcionalmente genera una `Orden` al aprobarse

## Notas de diseño

- Las rutas de imágenes y documentos se guardan **relativas**, nunca absolutas, para que los backups sean portables entre computadoras.
- Los vehículos sin patente reciben un código interno único (`V-000001`) generado automáticamente, que persiste como referencia aunque más adelante se cargue la patente real.
- Las líneas de repuestos dentro de una orden son de texto libre (sin catálogo ni control de stock) — decisión de alcance para mantener el sistema simple.

## Licencia

Uso privado / interno.
