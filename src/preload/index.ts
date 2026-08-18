import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  clientes: {
    list: () => ipcRenderer.invoke('clientes:list'),
    create: (datos: {
      nombre: string
      apellido?: string
      telefono?: string
      email?: string
      dniCuit?: string
    }) => ipcRenderer.invoke('clientes:create', datos),
    getById: (id: number) => ipcRenderer.invoke('clientes:getById', id),
    update: (
      id: number,
      datos: {
        nombre: string
        apellido?: string
        telefono?: string
        email?: string
        dniCuit?: string
        observaciones?: string
      }
    ) => ipcRenderer.invoke('clientes:update', id, datos),
    delete: (id: number) => ipcRenderer.invoke('clientes:delete', id)
  },
  vehiculos: {
    list: () => ipcRenderer.invoke('vehiculos:list'),
    create: (datos: {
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
    }) => ipcRenderer.invoke('vehiculos:create', datos),
    getById: (id: number) => ipcRenderer.invoke('vehiculos:getById', id),
    update: (
      id: number,
      datos: {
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
    ) => ipcRenderer.invoke('vehiculos:update', id, datos),
    delete: (id: number) => ipcRenderer.invoke('vehiculos:delete', id)
  },
  ordenes: {
    list: () => ipcRenderer.invoke('ordenes:list'),
    listByVehiculo: (vehiculoId: number) =>
      ipcRenderer.invoke('ordenes:listByVehiculo', vehiculoId),
    listByCliente: (clienteId: number) => ipcRenderer.invoke('ordenes:listByCliente', clienteId),
    create: (datos: {
      vehiculoId: number
      kmIngreso?: string
      problemaInformado?: string
      mecanicoAsignado?: string
      costoManoObra?: string
      costoRepuestos?: string
    }) => ipcRenderer.invoke('ordenes:create', datos),
    getById: (id: number) => ipcRenderer.invoke('ordenes:getById', id),
    update: (
      id: number,
      datos: {
        estado: string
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
    ) => ipcRenderer.invoke('ordenes:update', id, datos),
    imprimir: (id: number) => ipcRenderer.invoke('ordenes:imprimir', id),
    actualizarPuntosChequeo: (puntos: { id: number; estado: string; detalle: string }[]) =>
      ipcRenderer.invoke('ordenes:actualizarPuntosChequeo', puntos)
  },
    presupuestos: {
    list: () => ipcRenderer.invoke('presupuestos:list'),
    listByVehiculo: (vehiculoId: number) =>
      ipcRenderer.invoke('presupuestos:listByVehiculo', vehiculoId),
    create: (datos: {
      vehiculoId: number
      vigenciaHasta?: string
      items: { descripcion: string; cantidad: number; precioUnitario: number }[]
    }) => ipcRenderer.invoke('presupuestos:create', datos),
    getById: (id: number) => ipcRenderer.invoke('presupuestos:getById', id),
    rechazar: (id: number) => ipcRenderer.invoke('presupuestos:rechazar', id),
    aprobar: (id: number, itemIdsAprobados: number[]) =>
      ipcRenderer.invoke('presupuestos:aprobar', id, itemIdsAprobados)
  },
  reportes: {
    ingresosPorMes: () => ipcRenderer.invoke('reportes:ingresosPorMes'),
    topClientes: () => ipcRenderer.invoke('reportes:topClientes')
  },
    dashboard: {
    resumen: () => ipcRenderer.invoke('dashboard:resumen')
  },  
  configuracion: {
    get: () => ipcRenderer.invoke('configuracion:get'),
    update: (datos: {
      nombreTaller: string
      direccion?: string
      telefono?: string
      email?: string
      porcentajeImpuesto?: string
      valorManoObraHora?: string
    }) => ipcRenderer.invoke('configuracion:update', datos)
  },
  sistema: {
    wipe: () => ipcRenderer.invoke('sistema:wipe')
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}