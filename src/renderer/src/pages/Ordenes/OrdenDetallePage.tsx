import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { ESTADOS_ORDEN, ESTADO_LABEL, ESTADO_COLOR } from '@/lib/estadosOrden'
import { cn } from '@/lib/utils'
import NuevoPresupuestoDialog from '../Presupuestos/NuevoPresupuestoDialog'
import { ESTADO_PRESUPUESTO_LABEL, ESTADO_PRESUPUESTO_COLOR } from '@/lib/estadosPresupuesto'


type OrdenDetalle = Awaited<ReturnType<typeof window.api.ordenes.getById>>
type PuntoChequeo = NonNullable<OrdenDetalle>['puntosChequeo'][number]

const ESTADO_PUNTO_STYLE: Record<string, string> = {
  SIN_MARCAR: 'bg-transparent',
  OK: 'bg-green-500 text-white border-green-500',
  REPARAR: 'bg-amber-500 text-white border-amber-500',
  URGENTE: 'bg-red-500 text-white border-red-500'
}

function OrdenDetallePage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>()
  const [orden, setOrden] = useState<OrdenDetalle>(null)
  const [guardando, setGuardando] = useState(false)
  const [imprimiendo, setImprimiendo] = useState(false)

  const [estado, setEstado] = useState('')
  const [kmIngreso, setKmIngreso] = useState('')
  const [kmSalida, setKmSalida] = useState('')
  const [problemaInformado, setProblemaInformado] = useState('')
  const [diagnostico, setDiagnostico] = useState('')
  const [trabajoRealizado, setTrabajoRealizado] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [mecanicoAsignado, setMecanicoAsignado] = useState('')
  const [costoManoObra, setCostoManoObra] = useState('')
  const [costoRepuestos, setCostoRepuestos] = useState('')

  const [puntos, setPuntos] = useState<PuntoChequeo[]>([])
  const [guardandoPuntos, setGuardandoPuntos] = useState(false)

  const cargarOrden = async (): Promise<void> => {
    if (!id) return
    const resultado = await window.api.ordenes.getById(Number(id))
    setOrden(resultado)
    if (resultado) {
      setEstado(resultado.estado)
      setKmIngreso(resultado.kmIngreso?.toString() ?? '')
      setKmSalida(resultado.kmSalida?.toString() ?? '')
      setProblemaInformado(resultado.problemaInformado ?? '')
      setDiagnostico(resultado.diagnostico ?? '')
      setTrabajoRealizado(resultado.trabajoRealizado ?? '')
      setObservaciones(resultado.observaciones ?? '')
      setMecanicoAsignado(resultado.mecanicoAsignado ?? '')
      setCostoManoObra(resultado.costoManoObra.toString())
      setCostoRepuestos(resultado.costoRepuestos.toString())
      setPuntos(resultado.puntosChequeo)
    }
  }

  useEffect(() => {
    cargarOrden()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleGuardar = async (): Promise<void> => {
    if (!id) return
    setGuardando(true)
    await window.api.ordenes.update(Number(id), {
      estado: estado as (typeof ESTADOS_ORDEN)[number],
      kmIngreso,
      kmSalida,
      problemaInformado,
      diagnostico,
      trabajoRealizado,
      observaciones,
      mecanicoAsignado,
      costoManoObra,
      costoRepuestos
    })
    setGuardando(false)
    cargarOrden()
  }

  const handleImprimir = async (): Promise<void> => {
    if (!id) return
    setImprimiendo(true)
    await window.api.ordenes.imprimir(Number(id))
    setImprimiendo(false)
  }

  const cambiarEstadoPunto = (puntoId: number, nuevoEstado: PuntoChequeo['estado']): void => {
    setPuntos((prev) =>
      prev.map((p) =>
        p.id === puntoId ? { ...p, estado: p.estado === nuevoEstado ? 'SIN_MARCAR' : nuevoEstado } : p
      )
    )
  }

  const cambiarDetallePunto = (puntoId: number, detalle: string): void => {
    setPuntos((prev) => prev.map((p) => (p.id === puntoId ? { ...p, detalle } : p)))
  }

  const handleGuardarPuntos = async (): Promise<void> => {
    setGuardandoPuntos(true)
    await window.api.ordenes.actualizarPuntosChequeo(
      puntos.map((p) => ({ id: p.id, estado: p.estado, detalle: p.detalle ?? '' }))
    )
    setGuardandoPuntos(false)
  }

  if (!orden) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/ordenes"
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Volver a Órdenes
      </Link>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{orden.numero}</h1>
          <p className="text-sm text-muted-foreground">
            <Link to={`/vehiculos/${orden.vehiculo.id}`} className="underline">
              {orden.vehiculo.marca} {orden.vehiculo.modelo} —{' '}
              {orden.vehiculo.patente ?? orden.vehiculo.codigoInterno}
            </Link>
            {' · '}
            <Link to={`/clientes/${orden.vehiculo.cliente.id}`} className="underline">
              {orden.vehiculo.cliente.nombre} {orden.vehiculo.cliente.apellido ?? ''}
            </Link>
          </p>
        </div>
        <Badge className={ESTADO_COLOR[orden.estado]}>{ESTADO_LABEL[orden.estado]}</Badge>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Estado</Label>
          <Select value={estado} onValueChange={setEstado}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ESTADOS_ORDEN.map((e) => (
                <SelectItem key={e} value={e}>
                  {ESTADO_LABEL[e]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kmIngreso">Km ingreso</Label>
            <Input id="kmIngreso" value={kmIngreso} onChange={(e) => setKmIngreso(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kmSalida">Km salida</Label>
            <Input id="kmSalida" value={kmSalida} onChange={(e) => setKmSalida(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="problemaInformado">Problema informado</Label>
          <Textarea
            id="problemaInformado"
            value={problemaInformado}
            onChange={(e) => setProblemaInformado(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="diagnostico">Diagnóstico</Label>
          <Textarea
            id="diagnostico"
            value={diagnostico}
            onChange={(e) => setDiagnostico(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="trabajoRealizado">Trabajo realizado</Label>
          <Textarea
            id="trabajoRealizado"
            value={trabajoRealizado}
            onChange={(e) => setTrabajoRealizado(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="observaciones">Observaciones</Label>
          <Textarea
            id="observaciones"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="mecanicoAsignado">Mecánico asignado</Label>
          <Input
            id="mecanicoAsignado"
            value={mecanicoAsignado}
            onChange={(e) => setMecanicoAsignado(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="costoManoObra">Costo mano de obra</Label>
            <Input
              id="costoManoObra"
              value={costoManoObra}
              onChange={(e) => setCostoManoObra(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="costoRepuestos">Costo repuestos</Label>
            <Input
              id="costoRepuestos"
              value={costoRepuestos}
              onChange={(e) => setCostoRepuestos(e.target.value)}
            />
          </div>
        </div>

        <p className="text-sm font-medium">
          Total: ${(Number(costoManoObra) + Number(costoRepuestos) || 0).toLocaleString()}
        </p>

        <div className="flex gap-2">
          <Button onClick={handleGuardar} disabled={guardando} className="mt-2 w-fit">
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Button>
          <Button
            variant="outline"
            onClick={handleImprimir}
            disabled={imprimiendo}
            className="mt-2 w-fit"
          >
            <Printer className="size-4" />
            {imprimiendo ? 'Generando PDF...' : 'Imprimir / PDF'}
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-2 text-lg font-semibold">Puntos chequeados</h2>
        <div className="flex flex-col divide-y divide-border rounded-md border border-border">
          {puntos.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-3 py-2">
              <span className="w-40 shrink-0 text-sm">{p.item}</span>
              <div className="flex gap-1">
                {(['OK', 'REPARAR', 'URGENTE'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => cambiarEstadoPunto(p.id, op)}
                    className={cn(
                      'rounded-md border px-2 py-1 text-xs font-medium transition-colors',
                      p.estado === op
                        ? ESTADO_PUNTO_STYLE[op]
                        : 'border-border text-muted-foreground hover:bg-accent'
                    )}
                  >
                    {op === 'OK' ? 'OK' : op === 'REPARAR' ? 'R' : 'X'}
                  </button>
                ))}
              </div>
              <Input
                value={p.detalle ?? ''}
                onChange={(e) => cambiarDetallePunto(p.id, e.target.value)}
                placeholder="Detalle (opcional)"
                className="h-8 flex-1 text-xs"
              />
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={handleGuardarPuntos}
          disabled={guardandoPuntos}
          className="mt-2"
        >
          {guardandoPuntos ? 'Guardando...' : 'Guardar chequeo'}
        </Button>
      </div>

      <div className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">Presupuesto</h2>
        {orden.presupuesto ? (
          <Link
            to={`/presupuestos/${orden.presupuesto.id}`}
            className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm hover:bg-accent"
          >
            <span className="font-mono">{orden.presupuesto.numero}</span>
            <Badge className={ESTADO_PRESUPUESTO_COLOR[orden.presupuesto.estado]}>
              {ESTADO_PRESUPUESTO_LABEL[orden.presupuesto.estado]}
            </Badge>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">Esta orden no tiene presupuesto vinculado.</p>
            <NuevoPresupuestoDialog onPresupuestoCreado={() => {}} vehiculoIdFijo={orden.vehiculo.id} />
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdenDetallePage