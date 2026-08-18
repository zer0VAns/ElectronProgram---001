import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
} from '@/components/ui/dialog'

interface Props {
  onClienteCreado: () => void
}

function NuevoClienteDialog({ onClienteCreado }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [dniCuit, setDniCuit] = useState('')

  const limpiarFormulario = (): void => {
    setNombre('')
    setApellido('')
    setTelefono('')
    setEmail('')
    setDniCuit('')
  }

  const handleGuardar = async (): Promise<void> => {
    if (!nombre.trim()) return

    setGuardando(true)
    await window.api.clientes.create({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      dniCuit: dniCuit.trim()
    })
    setGuardando(false)
    limpiarFormulario()
    setOpen(false)
    onClienteCreado()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Nuevo cliente</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo cliente</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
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
            <Label htmlFor="dniCuit">DNI/CUIT</Label>
            <Input id="dniCuit" value={dniCuit} onChange={(e) => setDniCuit(e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleGuardar} disabled={!nombre.trim() || guardando}>
            {guardando ? 'Guardando...' : 'Guardar cliente'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NuevoClienteDialog