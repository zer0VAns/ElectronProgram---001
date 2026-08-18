import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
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
  onVehiculoCreado: () => void
}

type Cliente = Awaited<ReturnType<typeof window.api.clientes.list>>[number]

function NuevoVehiculoDialog({ onVehiculoCreado }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [clientes, setClientes] = useState<Cliente[]>([])

  const [clienteId, setClienteId] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [anio, setAnio] = useState('')
  const [patente, setPatente] = useState('')
  const [sinPatente, setSinPatente] = useState(false)
  const [vin, setVin] = useState('')
  const [motor, setMotor] = useState('')
  const [combustible, setCombustible] = useState('')
  const [color, setColor] = useState('')
  const [kilometraje, setKilometraje] = useState('')

  useEffect(() => {
    if (open) {
      window.api.clientes.list().then(setClientes)
    }
  }, [open])

  const limpiarFormulario = (): void => {
    setClienteId('')
    setMarca('')
    setModelo('')
    setAnio('')
    setPatente('')
    setSinPatente(false)
    setVin('')
    setMotor('')
    setCombustible('')
    setColor('')
    setKilometraje('')
  }

  const puedeGuardar = clienteId && marca.trim() && modelo.trim() && (sinPatente || patente.trim())

  const handleGuardar = async (): Promise<void> => {
    if (!puedeGuardar) return
    setGuardando(true)
    await window.api.vehiculos.create({
      clienteId: Number(clienteId),
      marca: marca.trim(),
      modelo: modelo.trim(),
      anio: anio.trim(),
      patente: patente.trim(),
      sinPatente,
      vin: vin.trim(),
      motor: motor.trim(),
      combustible: combustible.trim(),
      color: color.trim(),
      kilometraje: kilometraje.trim()
    })
    setGuardando(false)
    limpiarFormulario()
    setOpen(false)
    onVehiculoCreado()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Nuevo vehículo</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo vehículo</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
          <div className="flex flex-col gap-1.5">
            <Label>Cliente *</Label>
            <Select value={clienteId} onValueChange={setClienteId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar cliente" />
              </SelectTrigger>
              <SelectContent>
                {clientes.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.nombre} {c.apellido ?? ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="marca">Marca *</Label>
              <Input id="marca" value={marca} onChange={(e) => setMarca(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="modelo">Modelo *</Label>
              <Input id="modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="patente">Patente {!sinPatente && '*'}</Label>
            <Input
              id="patente"
              value={patente}
              disabled={sinPatente}
              onChange={(e) => setPatente(e.target.value)}
              placeholder={sinPatente ? 'Se asignará un código interno' : ''}
            />
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="sinPatente"
                checked={sinPatente}
                onCheckedChange={(checked) => setSinPatente(checked === true)}
              />
              <Label htmlFor="sinPatente" className="font-normal">
                Todavía no tiene patente
              </Label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="anio">Año</Label>
              <Input id="anio" value={anio} onChange={(e) => setAnio(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="kilometraje">Kilometraje</Label>
              <Input
                id="kilometraje"
                value={kilometraje}
                onChange={(e) => setKilometraje(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vin">VIN</Label>
            <Input id="vin" value={vin} onChange={(e) => setVin(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="combustible">Combustible</Label>
              <Input
                id="combustible"
                value={combustible}
                onChange={(e) => setCombustible(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="color">Color</Label>
              <Input id="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="motor">Motor</Label>
            <Input id="motor" value={motor} onChange={(e) => setMotor(e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleGuardar} disabled={!puedeGuardar || guardando}>
            {guardando ? 'Guardando...' : 'Guardar vehículo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NuevoVehiculoDialog