"use client"

import { Fragment } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, MapPin } from "lucide-react"

import type {
  FoodAnalyticsDrillDown,
  FoodAnalyticsPlaceGroup,
  FoodEntry,
} from "@analytics/domain"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface FoodAnalyticsDrillDownCardProps {
  drillDown: FoodAnalyticsDrillDown
  entries: FoodEntry[]
  expandedPlaces: Set<string>
  groupedEntries: FoodAnalyticsPlaceGroup[]
  onClear(): void
  onTogglePlace(placeName: string): void
  onViewEntry(entry: FoodEntry): void
}

export function FoodAnalyticsDrillDownCard({
  drillDown,
  entries,
  expandedPlaces,
  groupedEntries,
  onClear,
  onTogglePlace,
  onViewEntry,
}: FoodAnalyticsDrillDownCardProps) {
  return (
    <Card className="sticky top-0 z-10 mx-4 mt-4 bg-background shadow-sm sm:mx-6">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
          {drillDown.label} ({entries.length})
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onClear} className="gap-1">
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {entries.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">No entries match this selection.</p>
        ) : (
          <ScrollArea className="h-[280px] rounded-md border">
            <table className="w-full border-collapse caption-bottom text-sm">
              <TableHeader>
                <TableRow className="sticky top-0 z-10 border-b bg-card hover:bg-card">
                  <TableHead className="bg-card">Place</TableHead>
                  <TableHead className="w-16 bg-card">Visits</TableHead>
                  <TableHead className="bg-card">Date</TableHead>
                  <TableHead className="bg-card">City</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupedEntries.map(({ placeName, entries: placeEntries }) => {
                  const isSingle = placeEntries.length === 1
                  const mostRecent = placeEntries[0]
                  const isExpanded = expandedPlaces.has(placeName)

                  if (!mostRecent) {
                    return null
                  }

                  return (
                    <Fragment key={placeName}>
                      <TableRow
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          isSingle ? onViewEntry(mostRecent) : onTogglePlace(placeName)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault()
                            isSingle ? onViewEntry(mostRecent) : onTogglePlace(placeName)
                          }
                        }}
                        className="cursor-pointer bg-muted/30 font-medium hover:bg-muted/50 focus:bg-muted/50 focus:outline-none"
                      >
                        <TableCell className="font-medium">
                          <span className="flex items-center gap-1.5">
                            {!isSingle &&
                              (isExpanded ? (
                                <ChevronDown className="h-4 w-4 shrink-0" />
                              ) : (
                                <ChevronRight className="h-4 w-4 shrink-0" />
                              ))}
                            {placeName}
                          </span>
                        </TableCell>
                        <TableCell>{isSingle ? "1" : "multiple"}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {isSingle
                            ? new Date(mostRecent.visit_date).toLocaleDateString()
                            : "multiple"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {isSingle ? (
                            mostRecent.city ? (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0" />
                                {mostRecent.city}
                              </span>
                            ) : (
                              "—"
                            )
                          ) : (
                            "multiple"
                          )}
                        </TableCell>
                      </TableRow>

                      {!isSingle &&
                        isExpanded &&
                        placeEntries.map((entry) => (
                          <TableRow
                            key={entry.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => onViewEntry(entry)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault()
                                onViewEntry(entry)
                              }
                            }}
                            className="cursor-pointer hover:bg-muted/50 focus:bg-muted/50 focus:outline-none"
                          >
                            <TableCell className="pl-8 text-muted-foreground"> </TableCell>
                            <TableCell />
                            <TableCell className="text-muted-foreground">
                              {new Date(entry.visit_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {entry.city ? (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3 shrink-0" />
                                  {entry.city}
                                </span>
                              ) : (
                                "—"
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                    </Fragment>
                  )
                })}
              </TableBody>
            </table>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
