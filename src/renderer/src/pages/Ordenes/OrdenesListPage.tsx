import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import NuevaOrdenDialog from './NuevaOrdenDialog'
import { ESTADO_LABEL, ESTADO_COLOR } from '@/lib/estadosOrden'

type Orden = Awaited<ReturnType<typeof window.api.ordenes.list>>[number]

function OrdenesListPage(): React.JSX.Element {
  const [ordenes, setOrdenes] = useState<Orden[]>([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  const cargarOrdenes = async (): Promise<void> => {
    setCargando(true)
    const resultado = await window.api.ordenes.list()
    setOrdenes(resultado)
    setCargando(false)
  }

  useEffect(() => {
    cargarOrdenes()
  }, [])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Órdenes de trabajo</h1>
        <NuevaOrdenDialog onOrdenCreada={cargarOrdenes} />
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : ordenes.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay órdenes cargadas.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2">N° OT</th>
              <th className="py-2">Vehículo</th>
              <th className="py-2">Cliente</th>
              <th className="py-2">Estado</th>
              <th className="py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map((o) => (
              <tr
                key={o.id}
                onClick={() => navigate(`/ordenes/${o.id}`)}
                className="cursor-pointer border-b border-border hover:bg-accent"
              >
                <td className="py-2 font-mono">{o.numero}</td>
                <td className="py-2">
                  {o.vehiculo.marca} {o.vehiculo.modelo} —{' '}
                  {o.vehiculo.patente ?? o.vehiculo.codigoInterno}
                </td>
                <td className="py-2">
                  {o.vehiculo.cliente.nombre} {o.vehiculo.cliente.apellido ?? ''}
                </td>
                <td className="py-2">
                  <Badge className={ESTADO_COLOR[o.estado]}>{ESTADO_LABEL[o.estado]}</Badge>
                </td>
                <td className="py-2">${o.costoTotal.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default OrdenesListPage