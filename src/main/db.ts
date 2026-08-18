import { join } from 'path'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'fs'
import { app } from 'electron'
import Database from 'better-sqlite3'
import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

function obtenerRutaMigraciones(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'migrations')
    : join(__dirname, '../../database/schema/migrations')
}

function obtenerRutaBaseDeDatos(): string {
  const carpetaDatos = join(app.getPath('userData'), 'data')
  if (!existsSync(carpetaDatos)) {
    mkdirSync(carpetaDatos, { recursive: true })
  }
  return join(carpetaDatos, 'database.db')
}

function inicializarEsquemaSiHaceFalta(rutaDb: string): void {
  const esNueva = !existsSync(rutaDb)
  if (!esNueva) return

  const db = new Database(rutaDb)
  const rutaMigraciones = obtenerRutaMigraciones()
  const carpetas = readdirSync(rutaMigraciones, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

  for (const carpeta of carpetas) {
    const sql = readFileSync(join(rutaMigraciones, carpeta, 'migration.sql'), 'utf-8')
    db.exec(sql)
  }
  db.close()
}

const dbPath = obtenerRutaBaseDeDatos()
inicializarEsquemaSiHaceFalta(dbPath)

const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })

export const prisma = new PrismaClient({ adapter })