import { ipcMain } from 'electron'
import { prisma } from '../db'

async function obtenerOCrearConfiguracion() {
  const existente = await prisma.configuracion.findUnique({ where: { id: 1 } })
  if (existente) return existente
  return prisma.configuracion.create({ data: { id: 1 } })
}

export function registrarHandlersConfiguracion(): void {
  ipcMain.handle('configuracion:get', async () => {
    return obtenerOCrearConfiguracion()
  })

  ipcMain.handle('configuracion:update', async (_event, datos) => {
    await obtenerOCrearConfiguracion()
    return prisma.configuracion.update({
      where: { id: 1 },
      data: {
        nombreTaller: datos.nombreTaller,
        direccion: datos.direccion || null,
        telefono: datos.telefono || null,
        email: datos.email || null,
        porcentajeImpuesto: Number(datos.porcentajeImpuesto) || 0,
        valorManoObraHora: Number(datos.valorManoObraHora) || 0
      }
    })
  })
}