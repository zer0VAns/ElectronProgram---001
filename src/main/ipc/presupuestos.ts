import { ipcMain } from 'electron'
import { prisma } from '../db'
import { ITEMS_CHEQUEO } from './puntosChequeo'

async function generarNumeroPresupuesto(tx: typeof prisma): Promise<string> {
  const total = await tx.presupuesto.count()
  const siguiente = total + 1
  return `P-${String(siguiente).padStart(6, '0')}`
}

async function generarNumeroOrdenDesdePresupuesto(tx: typeof prisma): Promise<string> {
  const total = await tx.orden.count()
  const siguiente = total + 1
  return `OT-${String(siguiente).padStart(6, '0')}`
}

interface ItemInput {
  descripcion: string
  cantidad: number
  precioUnitario: number
}

export function registrarHandlersPresupuestos(): void {
  ipcMain.handle('presupuestos:list', async () => {
    return prisma.presupuesto.findMany({
      include: {
        vehiculo: { include: { cliente: { select: { id: true, nombre: true, apellido: true } } } },
        items: true
      },
      orderBy: { fecha: 'desc' }
    })
  })

  ipcMain.handle('presupuestos:listByVehiculo', async (_event, vehiculoId: number) => {
    return prisma.presupuesto.findMany({
      where: { vehiculoId },
      include: { items: true },
      orderBy: { fecha: 'desc' }
    })
  })

  ipcMain.handle(
    'presupuestos:create',
    async (_event, datos: { vehiculoId: number; vigenciaHasta?: string; items: ItemInput[] }) => {
      return prisma.$transaction(async (tx) => {
        const numero = await generarNumeroPresupuesto(tx as typeof prisma)

        return tx.presupuesto.create({
          data: {
            numero,
            vehiculoId: datos.vehiculoId,
            vigenciaHasta: datos.vigenciaHasta ? new Date(datos.vigenciaHasta) : null,
            items: {
              create: datos.items.map((it) => ({
                descripcion: it.descripcion,
                cantidad: it.cantidad,
                precioUnitario: it.precioUnitario,
                subtotal: it.cantidad * it.precioUnitario
              }))
            }
          },
          include: { items: true }
        })
      })
    }
  )

  ipcMain.handle('presupuestos:getById', async (_event, id: number) => {
    return prisma.presupuesto.findUnique({
      where: { id },
      include: {
        vehiculo: { include: { cliente: { select: { id: true, nombre: true, apellido: true } } } },
        items: true,
        ordenGenerada: { select: { id: true, numero: true } }
      }
    })
  })

  ipcMain.handle('presupuestos:rechazar', async (_event, id: number) => {
    return prisma.presupuesto.update({
      where: { id },
      data: { estado: 'RECHAZADO' }
    })
  })

  ipcMain.handle(
    'presupuestos:aprobar',
    async (_event, id: number, itemIdsAprobados: number[]) => {
      return prisma.$transaction(async (tx) => {
        const presupuesto = await tx.presupuesto.findUniqueOrThrow({
          where: { id },
          include: { items: true }
        })

        const itemsAprobados = presupuesto.items.filter((it) => itemIdsAprobados.includes(it.id))
        const esAprobacionTotal = itemsAprobados.length === presupuesto.items.length

        await Promise.all(
          presupuesto.items.map((it) =>
            tx.presupuestoItem.update({
              where: { id: it.id },
              data: { aprobado: itemIdsAprobados.includes(it.id) }
            })
          )
        )

        const costoRepuestos = itemsAprobados.reduce((acc, it) => acc + it.subtotal, 0)
        const numeroOrden = await generarNumeroOrdenDesdePresupuesto(tx as typeof prisma)

        const orden = await tx.orden.create({
          data: {
            numero: numeroOrden,
            vehiculoId: presupuesto.vehiculoId,
            costoManoObra: 0,
            costoRepuestos,
            costoTotal: costoRepuestos,
            items: {
              create: itemsAprobados.map((it) => ({
                descripcion: it.descripcion,
                cantidad: it.cantidad,
                precioUnitario: it.precioUnitario,
                subtotal: it.subtotal
              }))
            }
          }
        })

        await tx.puntoChequeo.createMany({
          data: ITEMS_CHEQUEO.map((item) => ({ ordenId: orden.id, item }))
        })

        await tx.presupuesto.update({
          where: { id },
          data: {
            estado: esAprobacionTotal ? 'APROBADO' : 'APROBADO_PARCIAL',
            ordenGeneradaId: orden.id
          }
        })

        return orden
      })
    }
  )
}