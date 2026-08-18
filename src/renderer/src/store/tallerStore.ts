import { create } from 'zustand'

interface TallerStore {
  nombreTaller: string
  cargado: boolean
  cargar: () => Promise<void>
  setNombreTaller: (nombre: string) => void
}

export const useTallerStore = create<TallerStore>((set) => ({
  nombreTaller: 'Taller Mecánico',
  cargado: false,
  cargar: async () => {
    const config = await window.api.configuracion.get()
    set({ nombreTaller: config.nombreTaller, cargado: true })
  },
  setNombreTaller: (nombre: string) => set({ nombreTaller: nombre })
}))