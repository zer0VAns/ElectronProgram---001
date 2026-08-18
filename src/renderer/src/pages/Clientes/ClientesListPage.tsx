import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NuevoClienteDialog from './NuevoClienteDialog'

type Cliente = Awaited<ReturnType<typeof window.api.clientes.list>>[number]

function ClientesListPage(): React.JSX.Element {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  const cargarClientes = async (): Promise<void> => {
    setCargando(true)
    const resultado = await window.api.clientes.list()
    setClientes(resultado)
    setCargando(false)
  }

  useEffect(() => {
    cargarClientes()
  }, [])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <NuevoClienteDialog onClienteCreado={cargarClientes} />
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : clientes.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay clientes cargados.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2">Nombre</th>
              <th className="py-2">Teléfono</th>
              <th className="py-2">Email</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr
                key={cliente.id}
                onClick={() => navigate(`/clientes/${cliente.id}`)}
                className="cursor-pointer border-b border-border hover:bg-accent"
              >
                <td className="py-2">
                  {cliente.nombre} {cliente.apellido ?? ''}
                </td>
                <td className="py-2">{cliente.telefono ?? '-'}</td>
                <td className="py-2">{cliente.email ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default ClientesListPage