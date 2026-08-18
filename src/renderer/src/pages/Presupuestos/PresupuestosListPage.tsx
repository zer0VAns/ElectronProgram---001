import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import NuevoPresupuestoDialog from './NuevoPresupuestoDialog'
import { ESTADO_PRESUPUESTO_LABEL, ESTADO_PRESUPUESTO_COLOR } from '@/lib/estadosPresupuesto'

type Presupuesto = Awaited<ReturnType<typeof window.api.presupuestos.list>>[number]

function PresupuestosListPage(): React.JSX.Element {
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  const cargarPresupuestos = async (): Promise<void> => {
    setCargando(true)
    const resultado = await window.api.presupuestos.list()
    setPresupuestos(resultado)
    setCargando(false)
  }

  useEffect(() => {
    cargarPresupuestos()
  }, [])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Presupuestos</h1>
        <NuevoPresupuestoDialog onPresupuestoCreado={cargarPresupuestos} />
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : presupuestos.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay presupuestos cargados.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2">N°</th>
              <th className="py-2">Vehículo</th>
              <th className="py-2">Cliente</th>
              <th className="py-2">Estado</th>
              <th className="py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {presupuestos.map((p) => {
              const total = p.items.reduce((acc, it) => acc + it.subtotal, 0)
              return (
                <tr
                  key={p.id}
                  onClick={() => navigate(`/presupuestos/${p.id}`)}
                  className="cursor-pointer border-b border-border hover:bg-accent"
                >
                  <td className="py-2 font-mono">{p.numero}</td>
                  <td className="py-2">
                    {p.vehiculo.marca} {p.vehiculo.modelo} —{' '}
                    {p.vehiculo.patente ?? p.vehiculo.codigoInterno}
                  </td>
                  <td className="py-2">
                    {p.vehiculo.cliente.nombre} {p.vehiculo.cliente.apellido ?? ''}
                  </td>
                  <td className="py-2">
                    <Badge className={ESTADO_PRESUPUESTO_COLOR[p.estado]}>
                      {ESTADO_PRESUPUESTO_LABEL[p.estado]}
                    </Badge>
                  </td>
                  <td className="py-2">${total.toLocaleString()}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default PresupuestosListPage