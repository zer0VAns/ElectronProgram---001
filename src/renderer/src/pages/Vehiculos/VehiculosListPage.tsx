import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NuevoVehiculoDialog from './NuevoVehiculoDialog'

type Vehiculo = Awaited<ReturnType<typeof window.api.vehiculos.list>>[number]

function VehiculosListPage(): React.JSX.Element {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  const cargarVehiculos = async (): Promise<void> => {
    setCargando(true)
    const resultado = await window.api.vehiculos.list()
    setVehiculos(resultado)
    setCargando(false)
  }

  useEffect(() => {
    cargarVehiculos()
  }, [])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vehículos</h1>
        <NuevoVehiculoDialog onVehiculoCreado={cargarVehiculos} />
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : vehiculos.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay vehículos cargados.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2">Patente</th>
              <th className="py-2">Marca / Modelo</th>
              <th className="py-2">Cliente</th>
            </tr>
          </thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr
                key={v.id}
                onClick={() => navigate(`/vehiculos/${v.id}`)}
                className="cursor-pointer border-b border-border hover:bg-accent"
              >
                <td className="py-2 font-mono">{v.patente ?? v.codigoInterno}</td>
                <td className="py-2">
                  {v.marca} {v.modelo} {v.anio ? `(${v.anio})` : ''}
                </td>
                <td className="py-2">
                  {v.cliente.nombre} {v.cliente.apellido ?? ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default VehiculosListPage