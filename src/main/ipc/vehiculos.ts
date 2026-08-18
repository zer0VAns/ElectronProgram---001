import { ipcMain } from 'electron'
import { prisma } from '../db'

async function generarCodigoInterno(tx: typeof prisma): Promise<string> {
  const total = await tx.vehiculo.count()
  const siguiente = total + 1
  return `V-${String(siguiente).padStart(6, '0')}`
}

export function registrarHandlersVehiculos(): void {
  ipcMain.handle('vehiculos:list', async () => {
    return prisma.vehiculo.findMany({
      where: { activo: true },
      include: { cliente: { select: { id: true, nombre: true, apellido: true } } },
      orderBy: { createdAt: 'desc' }
    })
  })

  ipcMain.handle('vehiculos:create', async (_event, datos) => {
    return prisma.$transaction(async (tx) => {
      const codigoInterno = await generarCodigoInterno(tx as typeof prisma)

      return tx.vehiculo.create({
        data: {
          clienteId: datos.clienteId,
          codigoInterno,
          patente: datos.sinPatente ? null : datos.patente || null,
          sinPatente: datos.sinPatente,
          vin: datos.vin || null,
          marca: datos.marca,
          modelo: datos.modelo,
          anio: datos.anio ? Number(datos.anio) : null,
          motor: datos.motor || null,
          combustible: datos.combustible || null,
          color: datos.color || null,
          kilometraje: datos.kilometraje ? Number(datos.kilometraje) : 0
        }
      })
    })
  })

  ipcMain.handle('vehiculos:getById', async (_event, id: number) => {
    return prisma.vehiculo.findUnique({
      where: { id },
      include: {
        cliente: { select: { id: true, nombre: true, apellido: true } }
      }
    })
  })

  ipcMain.handle('vehiculos:update', async (_event, id: number, datos) => {
    return prisma.vehiculo.update({
      where: { id },
      data: {
        patente: datos.sinPatente ? null : datos.patente || null,
        sinPatente: datos.sinPatente,
        vin: datos.vin || null,
        marca: datos.marca,
        modelo: datos.modelo,
        anio: datos.anio ? Number(datos.anio) : null,
        motor: datos.motor || null,
        combustible: datos.combustible || null,
        color: datos.color || null,
        kilometraje: datos.kilometraje ? Number(datos.kilometraje) : 0
      }
    })
  })

  ipcMain.handle('vehiculos:delete', async (_event, id: number) => {
    return prisma.vehiculo.update({
      where: { id },
      data: { activo: false }
    })
  })
}