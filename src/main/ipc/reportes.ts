import { ipcMain } from 'electron'
import { prisma } from '../db'

interface EntradaTopCliente {
  cliente: { id: number; nombre: string; apellido: string | null }
  total: number
  cantidad: number
}

export function registrarHandlersReportes(): void {
  ipcMain.handle('reportes:ingresosPorMes', async () => {
    const ordenes = await prisma.orden.findMany({
      where: { estado: { not: 'CANCELADO' } },
      select: { fecha: true, costoTotal: true }
    })

    const mapa = new Map<string, number>()
    for (const o of ordenes) {
      const d = new Date(o.fecha)
      const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      mapa.set(clave, (mapa.get(clave) ?? 0) + o.costoTotal)
    }

    const resultado: { mes: string; total: number }[] = []
    const ahora = new Date()
    for (let i = 11; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
      const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      resultado.push({ mes: clave, total: mapa.get(clave) ?? 0 })
    }
    return resultado
  })

  ipcMain.handle('reportes:topClientes', async () => {
    const ordenes = await prisma.orden.findMany({
      where: { estado: { not: 'CANCELADO' } },
      include: {
        vehiculo: {
          include: { cliente: { select: { id: true, nombre: true, apellido: true } } }
        }
      }
    })

    const mapa = new Map<number, EntradaTopCliente>()

    for (const o of ordenes) {
      const c = o.vehiculo.cliente
      const entrada = mapa.get(c.id) ?? { cliente: c, total: 0, cantidad: 0 }
      entrada.total += o.costoTotal
      entrada.cantidad += 1
      mapa.set(c.id, entrada)
    }

    return Array.from(mapa.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
  })
}