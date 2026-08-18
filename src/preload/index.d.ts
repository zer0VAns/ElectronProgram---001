import { ElectronAPI } from '@electron-toolkit/preload'

interface ClienteResumen {
  id: number
  nombre: string
  apellido: string | null
}

interface VehiculoResumen {
  id: number
  marca: string
  modelo: string
  patente: string | null
  codigoInterno: string
}

interface Vehiculo {
  id: number
  clienteId: number
  codigoInterno: string
  patente: string | null
  sinPatente: boolean
  vin: string | null
  marca: string
  modelo: string
  anio: number | null
  motor: string | null
  combustible: string | null
  color: string | null
  kilometraje: number
  activo: boolean
  createdAt: string
  updatedAt: string
  cliente: ClienteResumen
}

interface Cliente {
  id: number
  nombre: string
  apellido: string | null
  razonSocial: string | null
  tipoCliente: 'PERSONA' | 'EMPRESA'
  dniCuit: string | null
  telefono: string | null
  email: string | null
  direccion: string | null
  ciudad: string | null
  provincia: string | null
  observaciones: string | null
  activo: boolean
  createdAt: string
  updatedAt: string
}

interface ClienteConVehiculos extends Cliente {
  vehiculos: Vehiculo[]
}

interface NuevoClienteInput {
  nombre: string
  apellido?: string
  telefono?: string
  email?: string
  dniCuit?: string
}

interface EditarClienteInput extends NuevoClienteInput {
  observaciones?: string
}

interface NuevoVehiculoInput {
  clienteId: number
  patente?: string
  sinPatente: boolean
  vin?: string
  marca: string
  modelo: string
  anio?: string
  motor?: string
  combustible?: string
  color?: string
  kilometraje?: string
}

interface EditarVehiculoInput {
  patente?: string
  sinPatente: boolean
  vin?: string
  marca: string
  modelo: string
  anio?: string
  motor?: string
  combustible?: string
  color?: string
  kilometraje?: string
}

type EstadoOrden =
  | 'PENDIENTE'
  | 'EN_DIAGNOSTICO'
  | 'ESPERANDO_APROBACION'
  | 'ESPERANDO_REPUESTOS'
  | 'EN_REPARACION'
  | 'CONTROL_CALIDAD'
  | 'LISTO_PARA_ENTREGAR'
  | 'ENTREGADO'
  | 'CANCELADO'

type EstadoPunto = 'SIN_MARCAR' | 'OK' | 'REPARAR' | 'URGENTE'

interface PuntoChequeo {
  id: number
  ordenId: number
  item: string
  detalle: string | null
  estado: EstadoPunto
}

interface OrdenItem {
  id: number
  ordenId: number
  descripcion: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

interface Orden {
  id: number
  numero: string
  vehiculoId: number
  fecha: string
  estado: EstadoOrden
  kmIngreso: number | null
  kmSalida: number | null
  problemaInformado: string | null
  diagnostico: string | null
  trabajoRealizado: string | null
  observaciones: string | null
  mecanicoAsignado: string | null
  horasTrabajadas: number | null
  costoManoObra: number
  costoRepuestos: number
  costoTotal: number
  fechaEntrega: string | null
}

interface OrdenConVehiculo extends Orden {
  vehiculo: Vehiculo & { cliente: ClienteResumen }
}

interface OrdenConVehiculoResumen extends Orden {
  vehiculo: VehiculoResumen
}

interface OrdenConDetalle extends OrdenConVehiculo {
  items: OrdenItem[]
  puntosChequeo: PuntoChequeo[]
  presupuesto: { id: number; numero: string; estado: EstadoPresupuesto } | null
}

interface NuevaOrdenInput {
  vehiculoId: number
  kmIngreso?: string
  problemaInformado?: string
  mecanicoAsignado?: string
  costoManoObra?: string
  costoRepuestos?: string
}

interface EditarOrdenInput {
  estado: EstadoOrden
  kmIngreso?: string
  kmSalida?: string
  problemaInformado?: string
  diagnostico?: string
  trabajoRealizado?: string
  observaciones?: string
  mecanicoAsignado?: string
  costoManoObra?: string
  costoRepuestos?: string
}

interface ActualizarPuntoChequeoInput {
  id: number
  estado: EstadoPunto
  detalle: string
}

type EstadoPresupuesto = 'PENDIENTE' | 'APROBADO' | 'APROBADO_PARCIAL' | 'RECHAZADO'

interface PresupuestoItem {
  id: number
  presupuestoId: number
  descripcion: string
  cantidad: number
  precioUnitario: number
  subtotal: number
  aprobado: boolean
}

interface Presupuesto {
  id: number
  numero: string
  vehiculoId: number
  fecha: string
  vigenciaHasta: string | null
  estado: EstadoPresupuesto
  ordenGeneradaId: number | null
}

interface PresupuestoConVehiculo extends Presupuesto {
  vehiculo: Vehiculo & { cliente: ClienteResumen }
  items: PresupuestoItem[]
}

interface PresupuestoConDetalle extends Presupuesto {
  vehiculo: Vehiculo & { cliente: ClienteResumen }
  items: PresupuestoItem[]
  ordenGenerada: { id: number; numero: string } | null
}

interface NuevoPresupuestoInput {
  vehiculoId: number
  vigenciaHasta?: string
  items: { descripcion: string; cantidad: number; precioUnitario: number }[]
}

interface IngresoMes {
  mes: string
  total: number
}

interface TopCliente {
  cliente: { id: number; nombre: string; apellido: string | null }
  total: number
  cantidad: number
}

interface TrabajoActivo {
  id: number
  numero: string
  estado: EstadoOrden
  fecha: string
  vehiculo: {
    marca: string
    modelo: string
    patente: string | null
    codigoInterno: string
  }
}

interface ResumenDashboard {
  vehiculosHoy: number
  ordenesAbiertas: number
  listosParaEntregar: number
  atrasados: number
  ingresosMes: number
  trabajosActivos: TrabajoActivo[]
}

interface Configuracion {
  id: number
  nombreTaller: string
  logoPath: string | null
  direccion: string | null
  telefono: string | null
  email: string | null
  porcentajeImpuesto: number
  valorManoObraHora: number
  colorTema: string
}

interface ActualizarConfiguracionInput {
  nombreTaller: string
  direccion?: string
  telefono?: string
  email?: string
  porcentajeImpuesto?: string
  valorManoObraHora?: string
}


interface Api {
  clientes: {
    list: () => Promise<Cliente[]>
    create: (datos: NuevoClienteInput) => Promise<Cliente>
    getById: (id: number) => Promise<ClienteConVehiculos | null>
    update: (id: number, datos: EditarClienteInput) => Promise<Cliente>
    delete: (id: number) => Promise<Cliente>
  }
  vehiculos: {
    list: () => Promise<Vehiculo[]>
    create: (datos: NuevoVehiculoInput) => Promise<Vehiculo>
    getById: (id: number) => Promise<Vehiculo | null>
    update: (id: number, datos: EditarVehiculoInput) => Promise<Vehiculo>
    delete: (id: number) => Promise<Vehiculo>
  }
  ordenes: {
    list: () => Promise<OrdenConVehiculo[]>
    listByVehiculo: (vehiculoId: number) => Promise<Orden[]>
    listByCliente: (clienteId: number) => Promise<OrdenConVehiculoResumen[]>
    create: (datos: NuevaOrdenInput) => Promise<Orden>
    getById: (id: number) => Promise<OrdenConDetalle | null>
    update: (id: number, datos: EditarOrdenInput) => Promise<Orden>
    imprimir: (id: number) => Promise<string>
    actualizarPuntosChequeo: (
      puntos: ActualizarPuntoChequeoInput[]
    ) => Promise<PuntoChequeo[]>
  }
  presupuestos: {
    list: () => Promise<PresupuestoConVehiculo[]>
    listByVehiculo: (vehiculoId: number) => Promise<(Presupuesto & { items: PresupuestoItem[] })[]>
    create: (datos: NuevoPresupuestoInput) => Promise<Presupuesto & { items: PresupuestoItem[] }>
    getById: (id: number) => Promise<PresupuestoConDetalle | null>
    rechazar: (id: number) => Promise<Presupuesto>
    aprobar: (id: number, itemIdsAprobados: number[]) => Promise<Orden>
  }
  reportes: {
    ingresosPorMes: () => Promise<IngresoMes[]>
    topClientes: () => Promise<TopCliente[]>
  }
  dashboard: {
    resumen: () => Promise<ResumenDashboard>
  }
  configuracion: {
    get: () => Promise<Configuracion>
    update: (datos: ActualizarConfiguracionInput) => Promise<Configuracion>
  }
  sistema: {
    wipe: () => Promise<unknown>
  }
}



declare global {
  interface Window {
    electron: ElectronAPI
    api: Api
  }
}