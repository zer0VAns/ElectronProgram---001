import { ipcMain } from 'electron'
import { prisma } from '../db'
import { ITEMS_CHEQUEO } from './puntosChequeo'

async function generarNumeroOrden(tx: typeof prisma): Promise<string> {
  const total = await tx.orden.count()
  const siguiente = total + 1
  return `OT-${String(siguiente).padStart(6, '0')}`
}

export function registrarHandlersOrdenes(): void {
  ipcMain.handle('ordenes:list', async () => {
    return prisma.orden.findMany({
      include: {
        vehiculo: {
          include: { cliente: { select: { id: true, nombre: true, apellido: true } } }
        }
      },
      orderBy: { fecha: 'desc' }
    })
  })

  ipcMain.handle('ordenes:listByVehiculo', async (_event, vehiculoId: number) => {
    return prisma.orden.findMany({
      where: { vehiculoId },
      orderBy: { fecha: 'desc' }
    })
  })

  ipcMain.handle('ordenes:listByCliente', async (_event, clienteId: number) => {
    return prisma.orden.findMany({
      where: { vehiculo: { clienteId } },
      include: {
        vehiculo: {
          select: { id: true, marca: true, modelo: true, patente: true, codigoInterno: true }
        }
      },
      orderBy: { fecha: 'desc' }
    })
  })

  ipcMain.handle('ordenes:create', async (_event, datos) => {
    return prisma.$transaction(async (tx) => {
      const numero = await generarNumeroOrden(tx as typeof prisma)
      const costoManoObra = Number(datos.costoManoObra) || 0
      const costoRepuestos = Number(datos.costoRepuestos) || 0

      const orden = await tx.orden.create({
        data: {
          numero,
          vehiculoId: datos.vehiculoId,
          kmIngreso: datos.kmIngreso ? Number(datos.kmIngreso) : null,
          problemaInformado: datos.problemaInformado || null,
          mecanicoAsignado: datos.mecanicoAsignado || null,
          costoManoObra,
          costoRepuestos,
          costoTotal: costoManoObra + costoRepuestos
        }
      })

      await tx.puntoChequeo.createMany({
        data: ITEMS_CHEQUEO.map((item) => ({ ordenId: orden.id, item }))
      })

      return orden
    })
  })

ipcMain.handle('ordenes:getById', async (_event, id: number) => {
    return prisma.orden.findUnique({
      where: { id },
      include: {
        vehiculo: {
          include: { cliente: { select: { id: true, nombre: true, apellido: true } } }
        },
        items: true,
        puntosChequeo: true,
        presupuesto: { select: { id: true, numero: true, estado: true } }
      }
    })
  })

  ipcMain.handle('ordenes:update', async (_event, id: number, datos) => {
    const costoManoObra = Number(datos.costoManoObra) || 0
    const costoRepuestos = Number(datos.costoRepuestos) || 0

    return prisma.orden.update({
      where: { id },
      data: {
        estado: datos.estado,
        kmIngreso: datos.kmIngreso ? Number(datos.kmIngreso) : null,
        kmSalida: datos.kmSalida ? Number(datos.kmSalida) : null,
        problemaInformado: datos.problemaInformado || null,
        diagnostico: datos.diagnostico || null,
        trabajoRealizado: datos.trabajoRealizado || null,
        observaciones: datos.observaciones || null,
        mecanicoAsignado: datos.mecanicoAsignado || null,
        costoManoObra,
        costoRepuestos,
        costoTotal: costoManoObra + costoRepuestos,
        fechaEntrega: datos.estado === 'ENTREGADO' ? new Date() : undefined
      }
    })
  })

  ipcMain.handle(
    'ordenes:actualizarPuntosChequeo',
    async (_event, puntos: { id: number; estado: string; detalle: string }[]) => {
      return prisma.$transaction(
        puntos.map((p) =>
          prisma.puntoChequeo.update({
            where: { id: p.id },
            data: { estado: p.estado as never, detalle: p.detalle || null }
          })
        )
      )
    }
  )
}