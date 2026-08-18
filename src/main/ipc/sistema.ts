import { ipcMain } from 'electron'
import { prisma } from '../db'

export function registrarHandlersSistema(): void {
  ipcMain.handle('sistema:wipe', async () => {
    return prisma.$transaction([
      prisma.danoVehiculo.deleteMany(),
      prisma.puntoChequeo.deleteMany(),
      prisma.ordenItemRepuesto.deleteMany(),
      prisma.presupuestoItem.deleteMany(),
      prisma.foto.deleteMany(),
      prisma.documento.deleteMany(),
      prisma.orden.deleteMany(),
      prisma.presupuesto.deleteMany(),
      prisma.historialPatente.deleteMany(),
      prisma.vehiculo.deleteMany(),
      prisma.cliente.deleteMany()
    ])
  })
}