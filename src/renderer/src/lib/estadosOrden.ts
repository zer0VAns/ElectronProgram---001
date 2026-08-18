export const ESTADOS_ORDEN = [
  'PENDIENTE',
  'EN_DIAGNOSTICO',
  'ESPERANDO_APROBACION',
  'ESPERANDO_REPUESTOS',
  'EN_REPARACION',
  'CONTROL_CALIDAD',
  'LISTO_PARA_ENTREGAR',
  'ENTREGADO',
  'CANCELADO'
] as const

export const ESTADO_LABEL: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_DIAGNOSTICO: 'En diagnóstico',
  ESPERANDO_APROBACION: 'Esperando aprobación',
  ESPERANDO_REPUESTOS: 'Esperando repuestos',
  EN_REPARACION: 'En reparación',
  CONTROL_CALIDAD: 'Control de calidad',
  LISTO_PARA_ENTREGAR: 'Listo para entregar',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado'
}

export const ESTADO_COLOR: Record<string, string> = {
  PENDIENTE: 'bg-slate-200 text-slate-800',
  EN_DIAGNOSTICO: 'bg-blue-200 text-blue-800',
  ESPERANDO_APROBACION: 'bg-amber-200 text-amber-800',
  ESPERANDO_REPUESTOS: 'bg-orange-200 text-orange-800',
  EN_REPARACION: 'bg-yellow-200 text-yellow-800',
  CONTROL_CALIDAD: 'bg-purple-200 text-purple-800',
  LISTO_PARA_ENTREGAR: 'bg-green-200 text-green-800',
  ENTREGADO: 'bg-emerald-300 text-emerald-900',
  CANCELADO: 'bg-red-200 text-red-800'
}