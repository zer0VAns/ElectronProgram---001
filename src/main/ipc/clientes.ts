import { ipcMain } from 'electron'
import { prisma } from '../db'

export function registrarHandlersClientes(): void {
  ipcMain.handle('clientes:list', async () => {
    return prisma.cliente.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' }
    })
  })

  ipcMain.handle('clientes:create', async (_event, datos) => {
    return prisma.cliente.create({
      data: {
        nombre: datos.nombre,
        apellido: datos.apellido || null,
        telefono: datos.telefono || null,
        email: datos.email || null,
        dniCuit: datos.dniCuit || null
      }
    })
  })

  ipcMain.handle('clientes:getById', async (_event, id: number) => {
    return prisma.cliente.findUnique({
      where: { id },
      include: { vehiculos: true }
    })
  })

  ipcMain.handle('clientes:update', async (_event, id: number, datos) => {
    return prisma.cliente.update({
      where: { id },
      data: {
        nombre: datos.nombre,
        apellido: datos.apellido || null,
        telefono: datos.telefono || null,
        email: datos.email || null,
        dniCuit: datos.dniCuit || null,
        observaciones: datos.observaciones || null
      }
    })
  })

  ipcMain.handle('clientes:delete', async (_event, id: number) => {
    return prisma.cliente.update({
      where: { id },
      data: { activo: false }
    })
  })
}