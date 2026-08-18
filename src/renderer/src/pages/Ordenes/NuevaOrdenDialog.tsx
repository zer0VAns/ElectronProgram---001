import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
  onOrdenCreada: () => void
  vehiculoIdFijo?: number
}

type Vehiculo = Awaited<ReturnType<typeof window.api.vehiculos.list>>[number]

function NuevaOrdenDialog({ onOrdenCreada, vehiculoIdFijo }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])

  const [vehiculoId, setVehiculoId] = useState('')
  const [kmIngreso, setKmIngreso] = useState('')
  const [problemaInformado, setProblemaInformado] = useState('')
  const [mecanicoAsignado, setMecanicoAsignado] = useState('')
  const [costoManoObra, setCostoManoObra] = useState('')
  const [costoRepuestos, setCostoRepuestos] = useState('')

  useEffect(() => {
    if (open && !vehiculoIdFijo) {
      window.api.vehiculos.list().then(setVehiculos)
    }
  }, [open, vehiculoIdFijo])

  const limpiarFormulario = (): void => {
    setVehiculoId('')
    setKmIngreso('')
    setProblemaInformado('')
    setMecanicoAsignado('')
    setCostoManoObra('')
    setCostoRepuestos('')
  }

  const idVehiculoAUsar = vehiculoIdFijo ? String(vehiculoIdFijo) : vehiculoId
  const puedeGuardar = idVehiculoAUsar !== ''

  const handleGuardar = async (): Promise<void> => {
    if (!puedeGuardar) return
    setGuardando(true)
    await window.api.ordenes.create({
      vehiculoId: Number(idVehiculoAUsar),
      kmIngreso: kmIngreso.trim(),
      problemaInformado: problemaInformado.trim(),
      mecanicoAsignado: mecanicoAsignado.trim(),
      costoManoObra: costoManoObra.trim(),
      costoRepuestos: costoRepuestos.trim()
    })
    setGuardando(false)
    limpiarFormulario()
    setOpen(false)
    onOrdenCreada()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Nueva orden</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nueva orden de trabajo</DialogTitle>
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
                      {v.marca} {v.modelo} — {v.patente ?? v.codigoInterno} (
                      {v.cliente.nombre})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kmIngreso">Kilometraje de ingreso</Label>
            <Input id="kmIngreso" value={kmIngreso} onChange={(e) => setKmIngreso(e.target.value)} />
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
        </div>

        <DialogFooter>
          <Button onClick={handleGuardar} disabled={!puedeGuardar || guardando}>
            {guardando ? 'Guardando...' : 'Crear orden'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NuevaOrdenDialog