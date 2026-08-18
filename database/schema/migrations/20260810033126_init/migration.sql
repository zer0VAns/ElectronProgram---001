-- CreateTable
CREATE TABLE "Cliente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT,
    "razonSocial" TEXT,
    "tipoCliente" TEXT NOT NULL DEFAULT 'PERSONA',
    "dniCuit" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "direccion" TEXT,
    "ciudad" TEXT,
    "provincia" TEXT,
    "observaciones" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Vehiculo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clienteId" INTEGER NOT NULL,
    "codigoInterno" TEXT NOT NULL,
    "patente" TEXT,
    "sinPatente" BOOLEAN NOT NULL DEFAULT false,
    "vin" TEXT,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "anio" INTEGER,
    "motor" TEXT,
    "combustible" TEXT,
    "color" TEXT,
    "kilometraje" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Vehiculo_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HistorialPatente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vehiculoId" INTEGER NOT NULL,
    "patente" TEXT NOT NULL,
    "desde" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hasta" DATETIME,
    CONSTRAINT "HistorialPatente_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Orden" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "vehiculoId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "kmIngreso" INTEGER,
    "kmSalida" INTEGER,
    "problemaInformado" TEXT,
    "diagnostico" TEXT,
    "trabajoRealizado" TEXT,
    "observaciones" TEXT,
    "mecanicoAsignado" TEXT,
    "horasTrabajadas" REAL,
    "costoManoObra" REAL NOT NULL DEFAULT 0,
    "costoRepuestos" REAL NOT NULL DEFAULT 0,
    "costoTotal" REAL NOT NULL DEFAULT 0,
    "fechaEntrega" DATETIME,
    "firmaCliente" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Orden_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OrdenItemRepuesto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ordenId" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cantidad" REAL NOT NULL DEFAULT 1,
    "precioUnitario" REAL NOT NULL,
    "subtotal" REAL NOT NULL,
    CONSTRAINT "OrdenItemRepuesto_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Presupuesto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "vehiculoId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vigenciaHasta" DATETIME,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "ordenGeneradaId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Presupuesto_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Presupuesto_ordenGeneradaId_fkey" FOREIGN KEY ("ordenGeneradaId") REFERENCES "Orden" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PresupuestoItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "presupuestoId" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cantidad" REAL NOT NULL DEFAULT 1,
    "precioUnitario" REAL NOT NULL,
    "subtotal" REAL NOT NULL,
    "aprobado" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "PresupuestoItem_presupuestoId_fkey" FOREIGN KEY ("presupuestoId") REFERENCES "Presupuesto" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Foto" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vehiculoId" INTEGER NOT NULL,
    "ordenId" INTEGER,
    "rutaRelativa" TEXT NOT NULL,
    "descripcion" TEXT,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "orden_visual" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Foto_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Foto_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Documento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vehiculoId" INTEGER NOT NULL,
    "ordenId" INTEGER,
    "rutaRelativa" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "tipo" TEXT,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Documento_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Documento_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChecklistIngreso" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ordenId" INTEGER NOT NULL,
    "luces" BOOLEAN NOT NULL DEFAULT false,
    "cubiertas" BOOLEAN NOT NULL DEFAULT false,
    "parabrisas" BOOLEAN NOT NULL DEFAULT false,
    "espejos" BOOLEAN NOT NULL DEFAULT false,
    "combustible" BOOLEAN NOT NULL DEFAULT false,
    "accesorios" BOOLEAN NOT NULL DEFAULT false,
    "documentacion" BOOLEAN NOT NULL DEFAULT false,
    "rayones" BOOLEAN NOT NULL DEFAULT false,
    "golpes" BOOLEAN NOT NULL DEFAULT false,
    "ruedaAuxilio" BOOLEAN NOT NULL DEFAULT false,
    "matafuego" BOOLEAN NOT NULL DEFAULT false,
    "estereo" BOOLEAN NOT NULL DEFAULT false,
    "herramientas" BOOLEAN NOT NULL DEFAULT false,
    "observaciones" TEXT,
    CONSTRAINT "ChecklistIngreso_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DanoVehiculo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ordenId" INTEGER NOT NULL,
    "x" REAL NOT NULL,
    "y" REAL NOT NULL,
    "tipo" TEXT NOT NULL,
    "comentario" TEXT,
    CONSTRAINT "DanoVehiculo_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Configuracion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "nombreTaller" TEXT NOT NULL DEFAULT 'Mi Taller',
    "logoPath" TEXT,
    "direccion" TEXT,
    "telefono" TEXT,
    "email" TEXT,
    "porcentajeImpuesto" REAL NOT NULL DEFAULT 0,
    "valorManoObraHora" REAL NOT NULL DEFAULT 0,
    "colorTema" TEXT NOT NULL DEFAULT 'default'
);

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_dniCuit_key" ON "Cliente"("dniCuit");

-- CreateIndex
CREATE INDEX "Cliente_dniCuit_idx" ON "Cliente"("dniCuit");

-- CreateIndex
CREATE INDEX "Cliente_nombre_apellido_idx" ON "Cliente"("nombre", "apellido");

-- CreateIndex
CREATE UNIQUE INDEX "Vehiculo_codigoInterno_key" ON "Vehiculo"("codigoInterno");

-- CreateIndex
CREATE UNIQUE INDEX "Vehiculo_patente_key" ON "Vehiculo"("patente");

-- CreateIndex
CREATE INDEX "Vehiculo_patente_idx" ON "Vehiculo"("patente");

-- CreateIndex
CREATE INDEX "Vehiculo_codigoInterno_idx" ON "Vehiculo"("codigoInterno");

-- CreateIndex
CREATE INDEX "Vehiculo_marca_modelo_idx" ON "Vehiculo"("marca", "modelo");

-- CreateIndex
CREATE UNIQUE INDEX "Orden_numero_key" ON "Orden"("numero");

-- CreateIndex
CREATE INDEX "Orden_vehiculoId_idx" ON "Orden"("vehiculoId");

-- CreateIndex
CREATE INDEX "Orden_estado_idx" ON "Orden"("estado");

-- CreateIndex
CREATE INDEX "Orden_numero_idx" ON "Orden"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "Presupuesto_numero_key" ON "Presupuesto"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "Presupuesto_ordenGeneradaId_key" ON "Presupuesto"("ordenGeneradaId");

-- CreateIndex
CREATE INDEX "Presupuesto_vehiculoId_idx" ON "Presupuesto"("vehiculoId");

-- CreateIndex
CREATE INDEX "Presupuesto_estado_idx" ON "Presupuesto"("estado");

-- CreateIndex
CREATE INDEX "Foto_vehiculoId_idx" ON "Foto"("vehiculoId");

-- CreateIndex
CREATE INDEX "Foto_ordenId_idx" ON "Foto"("ordenId");

-- CreateIndex
CREATE INDEX "Documento_vehiculoId_idx" ON "Documento"("vehiculoId");

-- CreateIndex
CREATE INDEX "Documento_ordenId_idx" ON "Documento"("ordenId");

-- CreateIndex
CREATE UNIQUE INDEX "ChecklistIngreso_ordenId_key" ON "ChecklistIngreso"("ordenId");
