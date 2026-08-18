import { Routes, Route } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import DashboardPage from './pages/Dashboard/DashboardPage'
import ClientesListPage from './pages/Clientes/ClientesListPage'
import VehiculosListPage from './pages/Vehiculos/VehiculosListPage'
import OrdenesListPage from './pages/Ordenes/OrdenesListPage'
import PresupuestosListPage from './pages/Presupuestos/PresupuestosListPage'
import ReportesPage from './pages/Reportes/ReportesPage'
import ConfiguracionPage from './pages/Configuracion/ConfiguracionPage'
import ClienteDetallePage from './pages/Clientes/ClienteDetallePage'
import VehiculoDetallePage from './pages/Vehiculos/VehiculoDetallePage'
import OrdenDetallePage from './pages/Ordenes/OrdenDetallePage'
import PresupuestoDetallePage from './pages/Presupuestos/PresupuestoDetallePage'

function App(): React.JSX.Element {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/clientes" element={<ClientesListPage />} />
        <Route path="/clientes/:id" element={<ClienteDetallePage />} />
        <Route path="/vehiculos" element={<VehiculosListPage />} />
        <Route path="/vehiculos/:id" element={<VehiculoDetallePage />} />
        <Route path="/ordenes" element={<OrdenesListPage />} />
        <Route path="/ordenes/:id" element={<OrdenDetallePage />} />
        <Route path="/presupuestos" element={<PresupuestosListPage />} />
        <Route path="/presupuestos/:id" element={<PresupuestoDetallePage />} />
        <Route path="/reportes" element={<ReportesPage />} />
        <Route path="/configuracion" element={<ConfiguracionPage />} />
      </Route>
    </Routes>
  )
}

export default App