import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ESTADO_LABEL, ESTADO_COLOR } from '@/lib/estadosOrden'

type ClienteConVehiculos = Awaited<ReturnType<typeof window.api.clientes.getById>>
type Orden = Awaited<ReturnType<typeof window.api.ordenes.listByCliente>>[number]

function ClienteDetallePage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [cliente, setCliente] = useState<ClienteConVehiculos>(null)
  const [ordenes, setOrdenes] = useState<Orden[]>([])
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)

  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [observaciones, setObservaciones] = useState('')

  const cargarCliente = async (): Promise<void> => {
    if (!id) return
    const resultado = await window.api.clientes.getById(Number(id))
    setCliente(resultado)
    if (resultado) {
      setNombre(resultado.nombre)
      setApellido(resultado.apellido ?? '')
      setTelefono(resultado.telefono ?? '')
      setEmail(resultado.email ?? '')
      setObservaciones(resultado.observaciones ?? '')
    }
  }

  useEffect(() => {
    cargarCliente()
    if (id) {
      window.api.ordenes.listByCliente(Number(id)).then(setOrdenes)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleGuardar = async (): Promise<void> => {
    if (!id || !nombre.trim()) return
    setGuardando(true)
    await window.api.clientes.update(Number(id), {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      observaciones: observaciones.trim()
    })
    setGuardando(false)
    setEditando(false)
    cargarCliente()
  }

  const handleBaja = async (): Promise<void> => {
    if (!id) return
    const confirmar = window.confirm('¿Dar de baja a este cliente? No se eliminará su historial.')
    if (!confirmar) return
    await window.api.clientes.delete(Number(id))
    navigate('/clientes')
  }

  if (!cliente) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/clientes"
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Volver a Clientes
      </Link>

      {!editando ? (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold">
              {cliente.nombre} {cliente.apellido}
            </h1>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditando(true)}>
                Editar
              </Button>
              <Button variant="destructive" onClick={handleBaja}>
                Dar de baja
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground">DNI/CUIT: </span>
              {cliente.dniCuit ?? '-'}
            </div>
            <div>
              <span className="text-muted-foreground">Teléfono: </span>
              {cliente.telefono ?? '-'}
            </div>
            <div>
              <span className="text-muted-foreground">Email: </span>
              {cliente.email ?? '-'}
            </div>
          </div>

          {cliente.observaciones && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Observaciones</p>
              <p className="text-sm">{cliente.observaciones}</p>
            </div>
          )}

          <div className="mt-6">
            <h2 className="mb-2 text-lg font-semibold">
              Vehículos ({cliente.vehiculos.length})
            </h2>
            {cliente.vehiculos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin vehículos cargados.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {cliente.vehiculos.map((v) => (
                  <li key={v.id}>
                    <Link
                      to={`/vehiculos/${v.id}`}
                      className="text-sm underline-offset-2 hover:underline"
                    >
                      🚗 {v.marca} {v.modelo} — {v.patente ?? v.codigoInterno}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6">
            <h2 className="mb-2 text-lg font-semibold">Órdenes ({ordenes.length})</h2>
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
                        {o.vehiculo.marca} {o.vehiculo.modelo} —{' '}
                        {o.vehiculo.patente ?? o.vehiculo.codigoInterno}
                      </span>
                      <Badge className={ESTADO_COLOR[o.estado]}>{ESTADO_LABEL[o.estado]}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <>
          <h1 className="mb-4 text-2xl font-bold">Editar cliente</h1>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nombre">Nombre *</Label>
              <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="apellido">Apellido</Label>
              <Input id="apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="observaciones">Observaciones</Label>
              <Input
                id="observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button onClick={handleGuardar} disabled={!nombre.trim() || guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </Button>
            <Button variant="outline" onClick={() => setEditando(false)}>
              Cancelar
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export default ClienteDetallePage
