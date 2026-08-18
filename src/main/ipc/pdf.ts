import { ipcMain, BrowserWindow, app, shell } from 'electron'
import { join } from 'path'
import { mkdir, writeFile, readFile } from 'fs/promises'
import { prisma } from '../db'
import { construirHtmlOrden } from '../pdf/ordenHtml'

function rutaLogo(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'logo-taller.png')
    : join(app.getAppPath(), 'resources', 'logo-taller.png')
}

function carpetaExports(): string {
  return join(app.getPath('userData'), 'exports')
}

async function obtenerLogoBase64(): Promise<string | null> {
  try {
    const buffer = await readFile(rutaLogo())
    return buffer.toString('base64')
  } catch {
    return null
  }
}

export function registrarHandlersPdf(): void {
  ipcMain.handle('ordenes:imprimir', async (_event, id: number) => {
    const orden = await prisma.orden.findUnique({
      where: { id },
      include: {
        vehiculo: { include: { cliente: true } },
        items: true,
        puntosChequeo: true
      }
    })

    if (!orden) throw new Error('Orden no encontrada')

    const logoBase64 = await obtenerLogoBase64()
    const html = construirHtmlOrden(orden, logoBase64, {
      telefono: '2645633262 / 2644819244',
      direccion: ''
    })

    const ventanaPdf = new BrowserWindow({ show: false })
    await ventanaPdf.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html))

    const bufferPdf = await ventanaPdf.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 }
    })

    ventanaPdf.close()

    const carpeta = carpetaExports()
    await mkdir(carpeta, { recursive: true })

    const rutaArchivo = join(carpeta, `${orden.numero}.pdf`)
    await writeFile(rutaArchivo, bufferPdf)

    await shell.openPath(rutaArchivo)

    return rutaArchivo
  })
}