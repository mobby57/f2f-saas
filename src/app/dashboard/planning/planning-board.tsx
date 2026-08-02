"use client"

import { useState, useCallback } from "react"
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core"
import { useDroppable } from "@dnd-kit/core"
import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface Mission {
  id: string
  date: string
  location: string
  status: string
  capacity: number
  teamName: string
  teamId: string
  campaignName: string
  checkinCount: number
}

interface DaySlot {
  date: string
  label: string
  dayNumber: number
  isToday: boolean
  missions: Mission[]
}

interface PlanningBoardProps {
  initialWeeks: {
    label: string
    days: DaySlot[]
  }[]
  teams: { id: string; name: string }[]
}

// ─── DRAGGABLE MISSION CARD ─────────────────────────────────────────────────

function DraggableMission({ mission }: { mission: Mission }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: mission.id,
    data: { mission },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`p-2 rounded-lg border cursor-grab active:cursor-grabbing transition-all text-xs ${
        mission.status === "COMPLETED"
          ? "bg-green-50 border-green-200 text-green-800"
          : mission.status === "IN_PROGRESS"
            ? "bg-blue-50 border-blue-200 text-blue-800"
            : mission.status === "CANCELLED"
              ? "bg-gray-50 border-gray-200 text-gray-500 opacity-60"
              : "bg-white border-gray-200 text-gray-800 hover:border-blue-300 hover:shadow-sm"
      }`}
    >
      <p className="font-semibold truncate">{mission.location}</p>
      <div className="flex items-center justify-between mt-1">
        <span className="text-[10px] text-gray-500 truncate">{mission.teamName}</span>
        <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded">
          {mission.checkinCount}/{mission.capacity}
        </span>
      </div>
      <p className="text-[10px] text-gray-400 truncate mt-0.5">{mission.campaignName}</p>
    </div>
  )
}

// ─── DROPPABLE DAY CELL ─────────────────────────────────────────────────────

function DroppableDay({ day }: { day: DaySlot }) {
  const { isOver, setNodeRef } = useDroppable({
    id: `day-${day.date}`,
    data: { date: day.date },
  })

  return (
    <div
      ref={setNodeRef}
      className={`p-2 min-h-[120px] transition-colors ${
        day.isToday ? "bg-blue-50/50" : ""
      } ${isOver ? "bg-blue-100/60 ring-2 ring-blue-300 ring-inset" : ""}`}
    >
      <div className="text-center mb-2">
        <p className={`text-[10px] uppercase font-medium ${day.isToday ? "text-blue-600" : "text-gray-400"}`}>
          {day.label}
        </p>
        <p className={`text-sm font-bold ${day.isToday ? "text-blue-600" : "text-gray-700"}`}>
          {day.dayNumber}
        </p>
      </div>
      <div className="space-y-1.5">
        {day.missions.map((m) => (
          <DraggableMission key={m.id} mission={m} />
        ))}
      </div>
    </div>
  )
}

// ─── OVERLAY (pendant le drag) ──────────────────────────────────────────────

function MissionOverlay({ mission }: { mission: Mission }) {
  return (
    <div className="p-2 rounded-lg border-2 border-blue-400 bg-white shadow-xl text-xs w-[140px] rotate-2">
      <p className="font-semibold truncate">{mission.location}</p>
      <p className="text-[10px] text-gray-500 truncate">{mission.teamName}</p>
      <p className="text-[10px] text-gray-400 truncate">{mission.campaignName}</p>
    </div>
  )
}

// ─── MAIN BOARD ─────────────────────────────────────────────────────────────

export default function PlanningBoard({ initialWeeks, teams }: PlanningBoardProps) {
  const [weeks, setWeeks] = useState(initialWeeks)
  const [activeMission, setActiveMission] = useState<Mission | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }, // Prevents accidental drags
    })
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const mission = event.active.data.current?.mission as Mission | undefined
    if (mission) setActiveMission(mission)
  }, [])

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveMission(null)

      const { active, over } = event
      if (!over) return

      const missionId = active.id as string
      const targetDate = over.data.current?.date as string | undefined
      if (!targetDate) return

      // Find the mission in current state
      let sourceMission: Mission | null = null
      let sourceWeekIdx = -1
      let sourceDayIdx = -1

      for (let wi = 0; wi < weeks.length; wi++) {
        for (let di = 0; di < weeks[wi].days.length; di++) {
          const found = weeks[wi].days[di].missions.find((m) => m.id === missionId)
          if (found) {
            sourceMission = found
            sourceWeekIdx = wi
            sourceDayIdx = di
            break
          }
        }
        if (sourceMission) break
      }

      if (!sourceMission) return

      // Same day? No-op
      const sourceDate = weeks[sourceWeekIdx].days[sourceDayIdx].date
      if (sourceDate === targetDate) return

      // Don't move completed or cancelled missions
      if (sourceMission.status === "COMPLETED" || sourceMission.status === "CANCELLED") {
        setToast("❌ Impossible de déplacer une mission terminée ou annulée")
        setTimeout(() => setToast(null), 3000)
        return
      }

      // Optimistic update
      const newWeeks = weeks.map((week) => ({
        ...week,
        days: week.days.map((day) => ({
          ...day,
          missions:
            day.date === sourceDate
              ? day.missions.filter((m) => m.id !== missionId)
              : day.date === targetDate
                ? [...day.missions, { ...sourceMission!, date: targetDate }]
                : day.missions,
        })),
      }))
      setWeeks(newWeeks)

      // Persist to API
      setSaving(true)
      try {
        const res = await fetch(`/api/missions/${missionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: targetDate }),
        })

        if (!res.ok) {
          // Revert optimistic update
          setWeeks(weeks)
          const data = await res.json()
          setToast(`❌ ${data.error || "Erreur lors du déplacement"}`)
        } else {
          setToast(`✅ Mission déplacée au ${new Date(targetDate).toLocaleDateString("fr-FR")}`)
        }
      } catch {
        setWeeks(weeks) // Revert
        setToast("❌ Erreur réseau")
      } finally {
        setSaving(false)
        setTimeout(() => setToast(null), 3000)
      }
    },
    [weeks]
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4">
        {/* Status bar */}
        {(saving || toast) && (
          <div
            className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg text-sm font-medium transition-all ${
              saving
                ? "bg-blue-100 text-blue-700"
                : toast?.startsWith("✅")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {saving ? "Enregistrement..." : toast}
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> En cours
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400" /> Terminée
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-300" /> Planifiée
          </span>
          <span className="ml-auto text-gray-400">
            Glissez une mission vers un autre jour pour la reprogrammer
          </span>
        </div>

        {/* Calendar weeks */}
        {weeks.map((week, wi) => (
          <div key={wi} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
            <div className="px-4 py-2 border-b border-gray-100 bg-gray-50">
              <p className="text-xs font-semibold text-gray-600">{week.label}</p>
            </div>
            <div className="grid grid-cols-7 divide-x divide-gray-100">
              {week.days.map((day) => (
                <DroppableDay key={day.date} day={day} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeMission ? <MissionOverlay mission={activeMission} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
