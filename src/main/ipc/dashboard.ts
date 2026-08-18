import { ipcMain } from 'electron'
import { prisma } from '../db'

const DIAS_PARA_ATRASO = 5

export function registrarHandlersDashboard(): void {
  ipcMain.handle('dashboard:resumen', async () => {
    const inicioHoy = new Date()
    inicioHoy.setHours(0, 0, 0, 0)

    const inicioMes = new Date()
    inicioMes.setDate(1)
    inicioMes.setHours(0, 0, 0, 0)

    const limiteAtraso = new Date()
    limiteAtraso.setDate(limiteAtraso.getDate() - DIAS_PARA_ATRASO)

    const estadosAbiertos = {
      not: { in: ['ENTREGADO', 'CANCELADO'] as Array<'ENTREGADO' | 'CANCELADO'> }
    }

    const [vehiculosHoy, ordenesAbiertas, listosParaEntregar, atrasados, ordenesMes, trabajosActivos] =
      await Promise.all([
        prisma.orden.count({ where: { fecha: { gte: inicioHoy } } }),
        prisma.orden.count({ where: { estado: estadosAbiertos } }),
        prisma.orden.count({ where: { estado: 'LISTO_PARA_ENTREGAR' } }),
        prisma.orden.count({
          where: { estado: estadosAbiertos, fecha: { lt: limiteAtraso } }
        }),
        prisma.orden.findMany({
          where: { estado: { not: 'CANCELADO' }, fecha: { gte: inicioMes } },
          select: { costoTotal: true }
        }),
        prisma.orden.findMany({
          where: { estado: estadosAbiertos },
          include: {
            vehiculo: {
              select: { marca: true, modelo: true, patente: true, codigoInterno: true }
            }
          },
          orderBy: { fecha: 'asc' },
          take: 6
        })
      ])

    const ingresosMes = ordenesMes.reduce((acc, o) => acc + o.costoTotal, 0)

    return {
      vehiculosHoy,
      ordenesAbiertas,
      listosParaEntregar,
      atrasados,
      ingresosMes,
      trabajosActivos
    }
  })
}