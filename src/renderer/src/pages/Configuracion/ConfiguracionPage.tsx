import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTallerStore } from '@/store/tallerStore'

const PALABRA_CONFIRMACION = 'ELIMINAR'

function ConfiguracionPage(): React.JSX.Element {
  const [nombreTaller, setNombreTaller] = useState('')
  const [direccion, setDireccion] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [porcentajeImpuesto, setPorcentajeImpuesto] = useState('')
  const [valorManoObraHora, setValorManoObraHora] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const setNombreTallerGlobal = useTallerStore((s) => s.setNombreTaller)

  const [mostrarBorrado, setMostrarBorrado] = useState(false)
  const [textoConfirmacion, setTextoConfirmacion] = useState('')
  const [borrando, setBorrando] = useState(false)
  const [borradoOk, setBorradoOk] = useState(false)

  const cargarConfiguracion = async (): Promise<void> => {
    const config = await window.api.configuracion.get()
    setNombreTaller(config.nombreTaller)
    setDireccion(config.direccion ?? '')
    setTelefono(config.telefono ?? '')
    setEmail(config.email ?? '')
    setPorcentajeImpuesto(config.porcentajeImpuesto.toString())
    setValorManoObraHora(config.valorManoObraHora.toString())
  }

  useEffect(() => {
    cargarConfiguracion()
  }, [])

const handleGuardar = async (): Promise<void> => {
    if (!nombreTaller.trim()) return
    setGuardando(true)
    setGuardado(false)
    try {
      await window.api.configuracion.update({
        nombreTaller: nombreTaller.trim(),
        direccion: direccion.trim(),
        telefono: telefono.trim(),
        email: email.trim(),
        porcentajeImpuesto,
        valorManoObraHora
      })
      setGuardado(true)
      setNombreTallerGlobal(nombreTaller.trim())
    } catch (error) {
      console.error(error)
      alert('Error al guardar: ' + (error as Error).message)
    } finally {
      setGuardando(false)
    }
  }

  const handleBorrarTodo = async (): Promise<void> => {
    if (textoConfirmacion !== PALABRA_CONFIRMACION) return
    setBorrando(true)
    await window.api.sistema.wipe()
    setBorrando(false)
    setBorradoOk(true)
    setMostrarBorrado(false)
    setTextoConfirmacion('')
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-2xl font-bold">Configuración</h1>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nombreTaller">Nombre del taller *</Label>
          <Input
            id="nombreTaller"
            value={nombreTaller}
            onChange={(e) => setNombreTaller(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="direccion">Dirección</Label>
          <Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="porcentajeImpuesto">Impuesto (%)</Label>
            <Input
              id="porcentajeImpuesto"
              value={porcentajeImpuesto}
              onChange={(e) => setPorcentajeImpuesto(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="valorManoObraHora">Mano de obra / hora</Label>
            <Input
              id="valorManoObraHora"
              value={valorManoObraHora}
              onChange={(e) => setValorManoObraHora(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <Button onClick={handleGuardar} disabled={!nombreTaller.trim() || guardando} className="w-fit">
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Button>
          {guardado && <span className="text-sm text-muted-foreground">Guardado.</span>}
        </div>
      </div>

      <div className="mt-10 rounded-md border border-destructive/40 p-4">
        <h2 className="font-semibold text-destructive">Zona peligrosa</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Elimina permanentemente todos los clientes, vehículos, órdenes, presupuestos, fotos y
          documentos. Esta acción no se puede deshacer. La configuración del taller no se borra.
        </p>

        {!mostrarBorrado ? (
          <Button
            variant="destructive"
            className="mt-3"
            onClick={() => setMostrarBorrado(true)}
          >
            Eliminar todos los datos
          </Button>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            <Label htmlFor="confirmarBorrado" className="text-sm">
              Escribí <span className="font-mono font-bold">{PALABRA_CONFIRMACION}</span> para
              confirmar
            </Label>
            <Input
              id="confirmarBorrado"
              value={textoConfirmacion}
              onChange={(e) => setTextoConfirmacion(e.target.value)}
              className="max-w-xs"
            />
            <div className="flex gap-2">
              <Button
                variant="destructive"
                disabled={textoConfirmacion !== PALABRA_CONFIRMACION || borrando}
                onClick={handleBorrarTodo}
              >
                {borrando ? 'Eliminando...' : 'Confirmar eliminación'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setMostrarBorrado(false)
                  setTextoConfirmacion('')
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {borradoOk && (
          <p className="mt-3 text-sm text-muted-foreground">
            Todos los datos fueron eliminados. Reiniciá la navegación desde el menú.
          </p>
        )}
      </div>
    </div>
  )
}

export default ConfiguracionPage