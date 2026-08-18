import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type IngresoMes = Awaited<ReturnType<typeof window.api.reportes.ingresosPorMes>>[number]
type TopCliente = Awaited<ReturnType<typeof window.api.reportes.topClientes>>[number]

const NOMBRES_MES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic'
]

function formatearMes(clave: string): string {
  const [anio, mes] = clave.split('-')
  return `${NOMBRES_MES[Number(mes) - 1]} '${anio.slice(2)}`
}

function ReportesPage(): React.JSX.Element {
  const [ingresos, setIngresos] = useState<IngresoMes[]>([])
  const [topClientes, setTopClientes] = useState<TopCliente[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    Promise.all([window.api.reportes.ingresosPorMes(), window.api.reportes.topClientes()]).then(
      ([ing, top]) => {
        setIngresos(ing)
        setTopClientes(top)
        setCargando(false)
      }
    )
  }, [])

  if (cargando) {
    return <p className="text-muted-foreground">Cargando...</p>
  }

  const datosGrafico = ingresos.map((i) => ({ mes: formatearMes(i.mes), total: i.total }))

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Reportes</h1>

      <div className="mb-8">
        <h2 className="mb-2 text-lg font-semibold">Ingresos por mes (últimos 12 meses)</h2>
        <div className="h-64 rounded-md border border-border p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosGrafico}>
              <XAxis dataKey="mes" fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis fontSize={12} stroke="var(--muted-foreground)" />
              <Tooltip
                formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Ingresos']}
                contentStyle={{
                  background: 'var(--popover)',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  fontSize: 12
                }}
              />
              <Bar dataKey="total" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold">Clientes con más actividad</h2>
        {topClientes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay datos suficientes.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2">Cliente</th>
                <th className="py-2">Órdenes</th>
                <th className="py-2">Total gastado</th>
              </tr>
            </thead>
            <tbody>
              {topClientes.map((tc) => (
                <tr key={tc.cliente.id} className="border-b border-border">
                  <td className="py-2">
                    <Link to={`/clientes/${tc.cliente.id}`} className="underline">
                      {tc.cliente.nombre} {tc.cliente.apellido ?? ''}
                    </Link>
                  </td>
                  <td className="py-2">{tc.cantidad}</td>
                  <td className="py-2">${tc.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default ReportesPage