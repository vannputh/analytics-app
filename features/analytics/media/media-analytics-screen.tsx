"use client"

import { useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import type { FilterState, MediaEntry } from "@analytics/domain"

import { GlobalFilterBar } from "@/components/analytics/GlobalFilterBar"
import { PageHeader } from "@/components/page-header"
import { AnalyticsSkeleton } from "@/components/skeletons"
import { useMediaMetrics } from "@/hooks/useMediaMetrics"
import { getEntries } from "@/lib/actions"
import { applyFilters, defaultFilterState, extractFilterOptions } from "@/lib/filter-types"

const KPIGrid = dynamic(
  () => import("@/components/analytics/KPIGrid").then((module) => module.KPIGrid),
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

const AnalyticsCharts = dynamic(
  () => import("@/components/analytics/AnalyticsCharts").then((module) => module.AnalyticsCharts),
  {
    loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" />,
    ssr: false,
  },
)

export function MediaAnalyticsScreen() {
  const [entries, setEntries] = useState<MediaEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterState>(defaultFilterState)

  useEffect(() => {
    let mounted = true

    async function fetchEntries() {
      try {
        setLoading(true)
        setError(null)

        const result = await getEntries()
        if (!mounted) return

        if (!result.success) {
          throw new Error(result.error || "Failed to load entries")
        }

        setEntries(result.data || [])
      } catch (loadError) {
        if (!mounted) return

        const message =
          loadError instanceof Error ? loadError.message : "Failed to load entries"
        setError(message)
        console.error("Failed to fetch entries:", loadError)
        toast.error(message)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void fetchEntries()

    return () => {
      mounted = false
    }
  }, [])

  const filterOptions = useMemo(() => extractFilterOptions(entries), [entries])
  const filteredEntries = useMemo(() => applyFilters(entries, filters), [entries, filters])
  const metrics = useMediaMetrics(filteredEntries)

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader title="Analytics" />
        <main className="p-4 sm:p-6">
          <AnalyticsSkeleton />
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-destructive">
          <AlertCircle className="h-8 w-8" />
          <p className="text-sm font-mono">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Analytics"
        filterBar={
          entries.length > 0 ? (
            <GlobalFilterBar
              filters={filters}
              onFiltersChange={setFilters}
              options={filterOptions}
              totalCount={entries.length}
              filteredCount={filteredEntries.length}
            />
          ) : undefined
        }
      />

      <main className="p-4 sm:p-6">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <AlertCircle className="mb-4 h-12 w-12 opacity-30" />
            <p className="mb-3 text-sm font-mono">No entries yet</p>
            <p className="text-center text-sm">Use the + button in the header to add your first entry</p>
          </div>
        ) : (
          <div className="space-y-6">
            <KPIGrid metrics={metrics} />
            <AnalyticsCharts metrics={metrics} />
          </div>
        )}
      </main>
    </div>
  )
}
