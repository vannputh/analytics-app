import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

import { createFoodRepository } from "@analytics/data"
import type { FoodEntry, FoodFilterState, FoodMetrics } from "@analytics/domain"
import { useFoodMetrics } from "@analytics/hooks"

import {
  createFoodAnalyticsBreakdownSections,
  createFoodAnalyticsKpis,
  createFoodAnalyticsMonthlySections,
} from "@/features/analytics/food/food-analytics-presentation"
import {
  createDefaultFoodAnalyticsFilters,
  deriveFoodAnalyticsState,
  type DerivedFoodAnalyticsState,
} from "@/features/analytics/food/food-analytics-state"
import type {
  AnalyticsBreakdownSectionModel,
  AnalyticsKpiModel,
  AnalyticsMonthlySectionModel,
} from "@/features/analytics/shared/analytics-models"
import { getNativeConfigurationError } from "@/lib/config"
import { supabase } from "@/lib/supabase"

interface FoodAnalyticsContextValue extends DerivedFoodAnalyticsState {
  breakdownSections: AnalyticsBreakdownSectionModel[]
  error: string | null
  filters: FoodFilterState
  kpis: AnalyticsKpiModel[]
  loading: boolean
  metrics: FoodMetrics
  monthlySections: AnalyticsMonthlySectionModel[]
  refreshEntries(): Promise<void>
  refreshing: boolean
  resetFilters(): void
  setFilters: Dispatch<SetStateAction<FoodFilterState>>
}

const FoodAnalyticsContext = createContext<FoodAnalyticsContextValue | null>(null)

export function FoodAnalyticsProvider({ children }: { children: React.ReactNode }) {
  const [allEntries, setAllEntries] = useState<FoodEntry[]>([])
  const [filters, setFilters] = useState<FoodFilterState>(createDefaultFoodAnalyticsFilters)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const configurationError = getNativeConfigurationError()
  const repository = useMemo(() => (supabase ? createFoodRepository(supabase) : null), [])

  const refreshEntries = useCallback(async (options?: { silent?: boolean }) => {
    if (!repository) {
      setError(configurationError ?? "Native configuration is incomplete.")
      setLoading(false)
      setRefreshing(false)
      return
    }

    if (options?.silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    try {
      setError(null)
      const entries = await repository.getEntries()
      setAllEntries(entries)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load food analytics.")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [configurationError, repository])

  useEffect(() => {
    void refreshEntries()
  }, [refreshEntries])

  const derivedState = useMemo(
    () => deriveFoodAnalyticsState(allEntries, filters),
    [allEntries, filters],
  )
  const metrics = useFoodMetrics(derivedState.filteredEntries)
  const kpis = useMemo(() => createFoodAnalyticsKpis(metrics), [metrics])
  const monthlySections = useMemo(() => createFoodAnalyticsMonthlySections(metrics), [metrics])
  const breakdownSections = useMemo(
    () => createFoodAnalyticsBreakdownSections(metrics),
    [metrics],
  )

  const resetFilters = useCallback(() => {
    setFilters(createDefaultFoodAnalyticsFilters())
  }, [])

  const value = useMemo<FoodAnalyticsContextValue>(
    () => ({
      ...derivedState,
      breakdownSections,
      error,
      filters,
      kpis,
      loading,
      metrics,
      monthlySections,
      refreshEntries: () => refreshEntries({ silent: true }),
      refreshing,
      resetFilters,
      setFilters,
    }),
    [
      breakdownSections,
      derivedState,
      error,
      filters,
      kpis,
      loading,
      metrics,
      monthlySections,
      refreshEntries,
      refreshing,
      resetFilters,
    ],
  )

  return <FoodAnalyticsContext.Provider value={value}>{children}</FoodAnalyticsContext.Provider>
}

export function useFoodAnalytics() {
  const context = useContext(FoodAnalyticsContext)

  if (!context) {
    throw new Error("useFoodAnalytics must be used inside FoodAnalyticsProvider.")
  }

  return context
}
