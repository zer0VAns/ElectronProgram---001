import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { ESTADO_LABEL, ESTADO_COLOR } from '@/lib/estadosOrden'

type Resumen = Awaited<ReturnType<typeof window.api.dashboard.resumen>>

function Tarjeta({ titulo, valor }: { titulo: string; valor: string | number }): React.JSX.Element {
  return (
    <div className="rounded-md border border-border p-4">
      <p className="text-sm text-muted-foreground">{titulo}</p>
      <p className="mt-1 text-2xl font-bold">{valor}</p>
    </div>
  )
}

function DashboardPage(): React.JSX.Element {
  const [resumen, setResumen] = useState<Resumen | null>(null)

  useEffect(() => {
    window.api.dashboard.resumen().then(setResumen)
  }, [])

  if (!resumen) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Tarjeta titulo="Vehículos hoy" valor={resumen.vehiculosHoy} />
        <Tarjeta titulo="Órdenes abiertas" valor={resumen.ordenesAbiertas} />
        <Tarjeta titulo="Listos para entregar" valor={resumen.listosParaEntregar} />
        <Tarjeta titulo="Atrasados" valor={resumen.atrasados} />
        <Tarjeta titulo="Ingresos del mes" valor={`$${resumen.ingresosMes.toLocaleString()}`} />
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold">Trabajos activos</h2>
        {resumen.trabajosActivos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay trabajos en curso.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {resumen.trabajosActivos.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/ordenes/${t.id}`}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm hover:bg-accent"
                >
                  <span className="font-mono">{t.numero}</span>
                  <span>
                    {t.vehiculo.marca} {t.vehiculo.modelo} —{' '}
                    {t.vehiculo.patente ?? t.vehiculo.codigoInterno}
                  </span>
                  <Badge className={ESTADO_COLOR[t.estado]}>{ESTADO_LABEL[t.estado]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default DashboardPage