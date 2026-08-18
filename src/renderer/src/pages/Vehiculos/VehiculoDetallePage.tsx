import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import NuevaOrdenDialog from '../Ordenes/NuevaOrdenDialog'
import { ESTADO_LABEL, ESTADO_COLOR } from '@/lib/estadosOrden'

type Vehiculo = Awaited<ReturnType<typeof window.api.vehiculos.getById>>
type Orden = Awaited<ReturnType<typeof window.api.ordenes.listByVehiculo>>[number]

function VehiculoDetallePage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [vehiculo, setVehiculo] = useState<Vehiculo>(null)
  const [ordenes, setOrdenes] = useState<Orden[]>([])

  const cargarVehiculo = async (): Promise<void> => {
    if (!id) return
    const resultado = await window.api.vehiculos.getById(Number(id))
    setVehiculo(resultado)
  }

  const cargarOrdenes = async (): Promise<void> => {
    if (!id) return
    const resultado = await window.api.ordenes.listByVehiculo(Number(id))
    setOrdenes(resultado)
  }

  useEffect(() => {
    cargarVehiculo()
    cargarOrdenes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleBaja = async (): Promise<void> => {
    if (!id) return
    const confirmar = window.confirm('¿Dar de baja este vehículo? No se eliminará su historial.')
    if (!confirmar) return
    await window.api.vehiculos.delete(Number(id))
    navigate('/vehiculos')
  }

  if (!vehiculo) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/vehiculos"
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Volver a Vehículos
      </Link>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {vehiculo.marca} {vehiculo.modelo} {vehiculo.anio ? `(${vehiculo.anio})` : ''}
          </h1>
          <p className="font-mono text-muted-foreground">
            {vehiculo.patente ?? `${vehiculo.codigoInterno} · sin patente`}
          </p>
        </div>
        <Button variant="destructive" onClick={handleBaja}>
          Dar de baja
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-muted-foreground">Cliente: </span>
          <Link to={`/clientes/${vehiculo.cliente.id}`} className="underline">
            {vehiculo.cliente.nombre} {vehiculo.cliente.apellido ?? ''}
          </Link>
        </div>
        <div>
          <span className="text-muted-foreground">Kilometraje: </span>
          {vehiculo.kilometraje.toLocaleString()} km
        </div>
        <div>
          <span className="text-muted-foreground">VIN: </span>
          {vehiculo.vin ?? '-'}
        </div>
        <div>
          <span className="text-muted-foreground">Motor: </span>
          {vehiculo.motor ?? '-'}
        </div>
        <div>
          <span className="text-muted-foreground">Combustible: </span>
          {vehiculo.combustible ?? '-'}
        </div>
        <div>
          <span className="text-muted-foreground">Color: </span>
          {vehiculo.color ?? '-'}
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Órdenes ({ordenes.length})</h2>
          <NuevaOrdenDialog onOrdenCreada={cargarOrdenes} vehiculoIdFijo={vehiculo.id} />
        </div>

        {ordenes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin órdenes cargadas todavía.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {ordenes.map((o) => (
              <li key={o.id}>
                <Link
                  to={`/ordenes/${o.id}`}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm hover:bg-accent"
                >
                  <span className="font-mono">{o.numero}</span>
                  <span className="text-muted-foreground">
                    {new Date(o.fecha).toLocaleDateString()}
                  </span>
                  <Badge className={ESTADO_COLOR[o.estado]}>{ESTADO_LABEL[o.estado]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
        Fotos y Documentos se van a mostrar acá cuando esos módulos estén listos.
      </div>
    </div>
  )
}

export default VehiculoDetallePage