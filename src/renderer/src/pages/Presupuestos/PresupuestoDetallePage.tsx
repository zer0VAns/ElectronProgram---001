import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ESTADO_PRESUPUESTO_LABEL, ESTADO_PRESUPUESTO_COLOR } from '@/lib/estadosPresupuesto'

type PresupuestoDetalle = Awaited<ReturnType<typeof window.api.presupuestos.getById>>

function PresupuestoDetallePage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [presupuesto, setPresupuesto] = useState<PresupuestoDetalle>(null)
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set())
  const [procesando, setProcesando] = useState(false)

  const cargarPresupuesto = async (): Promise<void> => {
    if (!id) return
    const resultado = await window.api.presupuestos.getById(Number(id))
    setPresupuesto(resultado)
    if (resultado) {
      setSeleccionados(new Set(resultado.items.map((it) => it.id)))
    }
  }

  useEffect(() => {
    cargarPresupuesto()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const toggleItem = (itemId: number): void => {
    setSeleccionados((prev) => {
      const copia = new Set(prev)
      if (copia.has(itemId)) copia.delete(itemId)
      else copia.add(itemId)
      return copia
    })
  }

  const handleAprobar = async (): Promise<void> => {
    if (!id || seleccionados.size === 0) return
    const confirmar = window.confirm(
      seleccionados.size === presupuesto?.items.length
        ? '¿Aprobar el presupuesto completo? Se creará una orden de trabajo.'
        : '¿Aprobar solo los ítems seleccionados? Se creará una orden de trabajo con esos ítems.'
    )
    if (!confirmar) return
    setProcesando(true)
    const orden = await window.api.presupuestos.aprobar(Number(id), Array.from(seleccionados))
    setProcesando(false)
    navigate(`/ordenes/${orden.id}`)
  }

  const handleRechazar = async (): Promise<void> => {
    if (!id) return
    const confirmar = window.confirm('¿Rechazar este presupuesto?')
    if (!confirmar) return
    setProcesando(true)
    await window.api.presupuestos.rechazar(Number(id))
    setProcesando(false)
    cargarPresupuesto()
  }

  if (!presupuesto) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  const total = presupuesto.items.reduce((acc, it) => acc + it.subtotal, 0)
  const totalSeleccionado = presupuesto.items
    .filter((it) => seleccionados.has(it.id))
    .reduce((acc, it) => acc + it.subtotal, 0)
  const esPendiente = presupuesto.estado === 'PENDIENTE'

  return (
    <div className="max-w-2xl">
      <Link
        to="/presupuestos"
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Volver a Presupuestos
      </Link>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{presupuesto.numero}</h1>
          <p className="text-sm text-muted-foreground">
            <Link to={`/vehiculos/${presupuesto.vehiculo.id}`} className="underline">
              {presupuesto.vehiculo.marca} {presupuesto.vehiculo.modelo} —{' '}
              {presupuesto.vehiculo.patente ?? presupuesto.vehiculo.codigoInterno}
            </Link>
            {' · '}
            <Link to={`/clientes/${presupuesto.vehiculo.cliente.id}`} className="underline">
              {presupuesto.vehiculo.cliente.nombre} {presupuesto.vehiculo.cliente.apellido ?? ''}
            </Link>
          </p>
        </div>
        <Badge className={ESTADO_PRESUPUESTO_COLOR[presupuesto.estado]}>
          {ESTADO_PRESUPUESTO_LABEL[presupuesto.estado]}
        </Badge>
      </div>

      {presupuesto.vigenciaHasta && (
        <p className="mb-2 text-sm text-muted-foreground">
          Vigente hasta: {new Date(presupuesto.vigenciaHasta).toLocaleDateString()}
        </p>
      )}

      {presupuesto.ordenGenerada && (
        <p className="mb-2 text-sm">
          Orden generada:{' '}
          <Link to={`/ordenes/${presupuesto.ordenGenerada.id}`} className="underline">
            {presupuesto.ordenGenerada.numero}
          </Link>
        </p>
      )}

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            {esPendiente && <th className="w-8 py-2"></th>}
            <th className="py-2">Descripción</th>
            <th className="py-2">Cant.</th>
            <th className="py-2">Precio</th>
            <th className="py-2">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {presupuesto.items.map((it) => (
            <tr key={it.id} className="border-b border-border">
              {esPendiente && (
                <td className="py-2">
                  <Checkbox
                    checked={seleccionados.has(it.id)}
                    onCheckedChange={() => toggleItem(it.id)}
                  />
                </td>
              )}
              <td className="py-2">{it.descripcion}</td>
              <td className="py-2">{it.cantidad}</td>
              <td className="py-2">${it.precioUnitario.toLocaleString()}</td>
              <td className="py-2">${it.subtotal.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-2 text-right text-sm font-medium">Total: ${total.toLocaleString()}</p>
      {esPendiente && seleccionados.size < presupuesto.items.length && (
        <p className="text-right text-sm text-muted-foreground">
          Total seleccionado: ${totalSeleccionado.toLocaleString()}
        </p>
      )}

      {esPendiente && (
        <div className="mt-4 flex gap-2">
          <Button onClick={handleAprobar} disabled={procesando || seleccionados.size === 0}>
            {procesando
              ? 'Procesando...'
              : seleccionados.size === presupuesto.items.length
                ? 'Aprobar todo'
                : `Aprobar seleccionados (${seleccionados.size})`}
          </Button>
          <Button variant="destructive" onClick={handleRechazar} disabled={procesando}>
            Rechazar
          </Button>
        </div>
      )}
    </div>
  )
}

export default PresupuestoDetallePage