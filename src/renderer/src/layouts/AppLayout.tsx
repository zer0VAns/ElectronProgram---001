import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, Car, ClipboardList, FileText, BarChart3, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEffect } from 'react'
import { useTallerStore } from '@/store/tallerStore'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/vehiculos', label: 'Vehículos', icon: Car },
  { to: '/presupuestos', label: 'Presupuestos', icon: FileText },
  { to: '/ordenes', label: 'Órdenes', icon: ClipboardList },
  { to: '/reportes', label: 'Reportes', icon: BarChart3 },
  { to: '/configuracion', label: 'Configuración', icon: Settings }
]


function AppLayout(): React.JSX.Element {
    const nombreTaller = useTallerStore((s) => s.nombreTaller)
  const cargar = useTallerStore((s) => s.cargar)

  useEffect(() => {
    cargar()
  }, [cargar])
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-card">
        <div className="px-4 py-5 text-lg font-bold">{nombreTaller}</div>
        <nav className="flex flex-col gap-1 px-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout