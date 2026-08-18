import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
} from '@/components/ui/dialog'

interface Props {
  onPresupuestoCreado: () => void
  vehiculoIdFijo?: number
}

interface FilaItem {
  descripcion: string
  cantidad: string
  precioUnitario: string
}

type Vehiculo = Awaited<ReturnType<typeof window.api.vehiculos.list>>[number]

function filaVacia(): FilaItem {
  return { descripcion: '', cantidad: '1', precioUnitario: '' }
}

function NuevoPresupuestoDialog({ onPresupuestoCreado, vehiculoIdFijo }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])
  const [vehiculoId, setVehiculoId] = useState('')
  const [vigenciaHasta, setVigenciaHasta] = useState('')
  const [items, setItems] = useState<FilaItem[]>([filaVacia()])

  useEffect(() => {
    if (open && !vehiculoIdFijo) {
      window.api.vehiculos.list().then(setVehiculos)
    }
  }, [open, vehiculoIdFijo])

  const idVehiculoAUsar = vehiculoIdFijo ? String(vehiculoIdFijo) : vehiculoId

  const actualizarFila = (index: number, cambios: Partial<FilaItem>): void => {
    setItems((prev) => prev.map((f, i) => (i === index ? { ...f, ...cambios } : f)))
  }

  const agregarFila = (): void => setItems((prev) => [...prev, filaVacia()])
  const quitarFila = (index: number): void =>
    setItems((prev) => prev.filter((_, i) => i !== index))

  const itemsValidos = items.filter(
    (f) => f.descripcion.trim() && Number(f.cantidad) > 0 && f.precioUnitario.trim()
  )
  const total = itemsValidos.reduce(
    (acc, f) => acc + Number(f.cantidad) * Number(f.precioUnitario),
    0
  )

  const puedeGuardar = idVehiculoAUsar !== '' && itemsValidos.length > 0

  const limpiarFormulario = (): void => {
    setVehiculoId('')
    setVigenciaHasta('')
    setItems([filaVacia()])
  }

  const handleGuardar = async (): Promise<void> => {
    if (!puedeGuardar) return
    setGuardando(true)
    await window.api.presupuestos.create({
      vehiculoId: Number(idVehiculoAUsar),
      vigenciaHasta: vigenciaHasta || undefined,
      items: itemsValidos.map((f) => ({
        descripcion: f.descripcion.trim(),
        cantidad: Number(f.cantidad),
        precioUnitario: Number(f.precioUnitario)
      }))
    })
    setGuardando(false)
    limpiarFormulario()
    setOpen(false)
    onPresupuestoCreado()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Nuevo presupuesto</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo presupuesto</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
          {!vehiculoIdFijo && (
            <div className="flex flex-col gap-1.5">
              <Label>Vehículo *</Label>
              <Select value={vehiculoId} onValueChange={setVehiculoId}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar vehículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehiculos.map((v) => (
                    <SelectItem key={v.id} value={String(v.id)}>
                      {v.marca} {v.modelo} — {v.patente ?? v.codigoInterno} ({v.cliente.nombre})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vigenciaHasta">Vigente hasta</Label>
            <Input
              id="vigenciaHasta"
              type="date"
              value={vigenciaHasta}
              onChange={(e) => setVigenciaHasta(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Ítems</Label>
            {items.map((fila, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Descripción"
                    value={fila.descripcion}
                    onChange={(e) => actualizarFila(i, { descripcion: e.target.value })}
                  />
                </div>
                <div className="w-16">
                  <Input
                    placeholder="Cant."
                    value={fila.cantidad}
                    onChange={(e) => actualizarFila(i, { cantidad: e.target.value })}
                  />
                </div>
                <div className="w-24">
                  <Input
                    placeholder="Precio"
                    value={fila.precioUnitario}
                    onChange={(e) => actualizarFila(i, { precioUnitario: e.target.value })}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => quitarFila(i)}
                  disabled={items.length === 1}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={agregarFila} className="w-fit">
              <Plus className="size-4" /> Agregar ítem
            </Button>
          </div>

          <p className="text-right text-sm font-medium">Total: ${total.toLocaleString()}</p>
        </div>

        <DialogFooter>
          <Button onClick={handleGuardar} disabled={!puedeGuardar || guardando}>
            {guardando ? 'Guardando...' : 'Crear presupuesto'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NuevoPresupuestoDialog