import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAttendenceStore = create(
  persist(
    (set) => ({
      attendences: [],
      checkIn: (payload) => set((state) => ({
        attendences: [...state.attendences, payload]
      })),
      checkOut: (id, payload) => set((state) => ({
        attendences: state.attendences.map(attendence => 
          attendence.id === id ? {...attendence, ...payload} : attendence
        )
      }))
    }),
    {
      name: 'attendence-storage'
    }
  )
)