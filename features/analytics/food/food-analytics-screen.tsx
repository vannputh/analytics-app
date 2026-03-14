"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Utensils } from "lucide-react"

import {
  filterFoodEntriesByDrillDown,
  filterFoodEntriesForAnalytics,
  groupFoodEntriesByPlace,
  type FoodAnalyticsDrillDown,
  type FoodEntry,
} from "@analytics/domain"

import { FoodFilterBar } from "@/components/analytics/FoodFilterBar"
import { FoodDetailsDialog } from "@/components/food-details-dialog"
import { FoodAddDialog } from "@/components/food-add-dialog"
import { Button } from "@/components/ui/button"
import { defaultFoodFilterState, PRICE_LEVELS, type FoodFilterState } from "@/lib/food-types"
import { useFoodMetrics } from "@/hooks/useFoodMetrics"
import { FoodAnalyticsDrillDownCard } from "@/features/analytics/food/food-analytics-drilldown-card"

const FoodKPIGrid = dynamic(
  () => import("@/components/analytics/FoodKPIGrid").then((module) => module.FoodKPIGrid),
  {
    loading: () => (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array(4).fill(0).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    ),
    ssr: false,
  },
)

const FoodAnalyticsCharts = dynamic(
  () =>
    import("@/components/analytics/FoodAnalyticsCharts").then(
      (module) => module.FoodAnalyticsCharts,
    ),
  {
    loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" />,
    ssr: false,
  },
)

interface FoodAnalyticsScreenProps {
  categories: string[]
  cities: string[]
  cuisineTypes: string[]
  initialEntries: FoodEntry[]
  itemCategories: string[]
}

export function FoodAnalyticsScreen({
  categories,
  cities,
  cuisineTypes,
  initialEntries,
  itemCategories,
}: FoodAnalyticsScreenProps) {
  const router = useRouter()
  const [filters, setFilters] = useState<FoodFilterState>(defaultFoodFilterState)
  const [drillDown, setDrillDown] = useState<FoodAnalyticsDrillDown | null>(null)
  const [expandedPlaces, setExpandedPlaces] = useState<Set<string>>(new Set())
  const [selectedEntry, setSelectedEntry] = useState<FoodEntry | null>(null)
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isAddOpen, setIsAddOpen] = useState(false)

  const filterOptions = useMemo(
    () => ({
      itemCategories,
      cuisineTypes,
      categories,
      cities,
      priceLevels: [...PRICE_LEVELS],
    }),
    [categories, cities, cuisineTypes, itemCategories],
  )

  const filteredEntries = useMemo(
    () => filterFoodEntriesForAnalytics(initialEntries, filters),
    [filters, initialEntries],
  )
  const drillDownEntries = useMemo(
    () => (drillDown ? filterFoodEntriesByDrillDown(filteredEntries, drillDown) : []),
    [drillDown, filteredEntries],
  )
  const groupedDrillDownEntries = useMemo(
    () => groupFoodEntriesByPlace(drillDownEntries),
    [drillDownEntries],
  )
  const metrics = useFoodMetrics(filteredEntries)

  const togglePlaceExpanded = useCallback((placeName: string) => {
    setExpandedPlaces((previous) => {
      const next = new Set(previous)
      if (next.has(placeName)) {
        next.delete(placeName)
      } else {
        next.add(placeName)
      }
      return next
    })
  }, [])

  useEffect(() => {
    setExpandedPlaces(new Set())
  }, [drillDown])

  const handleDrillDown = useCallback(
    (dimension: string, value: string, label: string) => {
      setDrillDown({
        dimension: dimension as FoodAnalyticsDrillDown["dimension"],
        value,
        label,
      })
    },
    [],
  )

  const handleClearDrillDown = useCallback(() => {
    setDrillDown(null)
    setExpandedPlaces(new Set())
  }, [])

  const handleViewEntry = useCallback((entry: FoodEntry) => {
    setSelectedEntry(entry)
    setIsDetailsOpen(true)
  }, [])

  const handleEditEntry = useCallback((entry: FoodEntry) => {
    setEditingEntry(entry)
    setIsDetailsOpen(false)
    setIsAddOpen(true)
  }, [])

  const handleEntrySuccess = useCallback(() => {
    router.refresh()
    setIsAddOpen(false)
    setEditingEntry(null)
  }, [router])

  const handleDeleteEntry = useCallback((_id: string) => {
    router.refresh()
  }, [router])

  if (initialEntries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Utensils className="mb-4 h-12 w-12 opacity-30" />
        <p className="mb-3 text-sm font-mono">No food entries yet</p>
        <Button asChild>
          <Link href="/food">Add Your First Entry</Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      <FoodFilterBar
        filters={filters}
        onFiltersChange={setFilters}
        options={filterOptions}
        totalCount={initialEntries.length}
        filteredCount={filteredEntries.length}
      />

      {drillDown ? (
        <FoodAnalyticsDrillDownCard
          drillDown={drillDown}
          entries={drillDownEntries}
          expandedPlaces={expandedPlaces}
          groupedEntries={groupedDrillDownEntries}
          onClear={handleClearDrillDown}
          onTogglePlace={togglePlaceExpanded}
          onViewEntry={handleViewEntry}
        />
      ) : null}

      <main className="p-4 sm:p-6">
        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Utensils className="mb-4 h-12 w-12 opacity-30" />
            <p className="mb-3 text-sm font-mono">No entries match your filters</p>
            <Button variant="outline" onClick={() => setFilters(defaultFoodFilterState)}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <FoodKPIGrid metrics={metrics} />
            <FoodAnalyticsCharts metrics={metrics} onDrillDown={handleDrillDown} />
          </div>
        )}
      </main>

      <FoodDetailsDialog
        entry={selectedEntry}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        onEdit={handleEditEntry}
        onDelete={handleDeleteEntry}
      />

      <FoodAddDialog
        entry={editingEntry}
        open={isAddOpen}
        onOpenChange={(open) => {
          setIsAddOpen(open)
          if (!open) {
            setEditingEntry(null)
          }
        }}
        onSuccess={handleEntrySuccess}
      />
    </>
  )
}
