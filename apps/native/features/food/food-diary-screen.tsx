import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native"

import { router } from "expo-router"

import { FoodDayCell } from "@/features/food/food-day-cell"
import { FoodEntryCard } from "@/features/food/food-entry-card"
import { FoodSurface } from "@/features/food/food-surface"
import {
  FOOD_PRIMARY_TINT,
  FOOD_SCREEN_BACKGROUND,
  FOOD_TEXT_MUTED,
  FOOD_TEXT_PRIMARY,
  FOOD_TEXT_SECONDARY,
  FOOD_MUTED_SURFACE,
  formatLocalDateKey,
  formatMonthYear,
  formatReadableDate,
} from "@/features/food/food-ui"
import { useFoodDiary } from "@/features/food/food-diary-provider"
import { Symbol } from "@/components/symbol"

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function IconButton({ icon, onPress }: { icon: string; onPress(): void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 999,
        borderCurve: "continuous",
        backgroundColor: FOOD_MUTED_SURFACE,
      }}
    >
      <Symbol name={icon} size={18} tintColor={FOOD_TEXT_PRIMARY} />
    </Pressable>
  )
}

export function FoodDiaryScreen() {
  const { width } = useWindowDimensions()
  const {
    calendarDays,
    currentMonth,
    currentYear,
    entriesByDate,
    error,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,
    loading,
    selectedDate,
    selectedEntries,
    toggleSelectedDate,
  } = useFoodDiary()

  const monthLabel = formatMonthYear(currentYear, currentMonth)
  const addDate = selectedDate ?? formatLocalDateKey()
  const compact = width < 380
  const narrow = width < 340
  const screenPadding = compact ? 14 : 20
  const surfacePadding = compact ? 12 : 18
  const calendarGap = compact ? 4 : 8

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: screenPadding, gap: compact ? 16 : 20, paddingBottom: 40 }}
    >
      <FoodSurface gap={compact ? 12 : 16} padding={surfacePadding}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flexDirection: "row", gap: compact ? 6 : 8 }}>
            <IconButton icon="chevron.left" onPress={goToPreviousMonth} />
            <IconButton icon="chevron.right" onPress={goToNextMonth} />
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              selectable
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              numberOfLines={1}
              style={{ fontSize: compact ? 18 : 20, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}
            >
              {monthLabel}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={goToToday}
            style={{
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: "#DBEAFE",
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}
          >
            <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_PRIMARY_TINT }}>
              Today
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", gap: calendarGap }}>
          {WEEKDAYS.map((day) => (
            <View key={day} style={{ flex: 1, alignItems: "center" }}>
              <Text selectable style={{ fontSize: narrow ? 10 : 12, fontWeight: "700", color: FOOD_TEXT_MUTED }}>
                {day}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: calendarGap, marginHorizontal: -calendarGap / 2 }}>
          {calendarDays.map((day) => (
            <View key={day.date} style={{ width: "14.2857%", paddingHorizontal: calendarGap / 2 }}>
              <FoodDayCell
                compact={compact}
                count={entriesByDate[day.date]?.length ?? 0}
                day={day.day}
                isCurrentMonth={day.isCurrentMonth}
                isSelected={selectedDate === day.date}
                isToday={day.isToday}
                onPress={() => toggleSelectedDate(day.date)}
              />
            </View>
          ))}
        </View>
      </FoodSurface>

      {error ? (
        <FoodSurface>
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#B91C1C" }}>
            Unable to load food entries
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_SECONDARY }}>
            {error}
          </Text>
        </FoodSurface>
      ) : null}

      <FoodSurface gap={compact ? 12 : 16} padding={surfacePadding}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text selectable style={{ fontSize: 12, fontWeight: "700", color: FOOD_TEXT_MUTED }}>
              Selected Day
            </Text>
            <Text selectable numberOfLines={2} style={{ fontSize: compact ? 17 : 18, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
              {selectedDate ? formatReadableDate(selectedDate) : "Choose a day"}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: "/food/add", params: { date: addDate } })}
            style={{
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: FOOD_PRIMARY_TINT,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#FFFFFF" }}>
              Add
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <Text selectable style={{ fontSize: 14, color: FOOD_TEXT_MUTED }}>
            Loading entries…
          </Text>
        ) : !selectedDate ? (
          <Text selectable style={{ fontSize: 14, color: FOOD_TEXT_MUTED }}>
            Tap a date above to see entries and quick-add for that day.
          </Text>
        ) : selectedEntries.length === 0 ? (
          <View
            style={{
              gap: 10,
              borderRadius: 22,
              borderCurve: "continuous",
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: "#CBD5E1",
              padding: 18,
            }}
          >
            <Text selectable style={{ fontSize: 15, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
              No entries for this day
            </Text>
            <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_MUTED }}>
              Start with a basic food entry now, then fill in more details later.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {selectedEntries.map((entry) => (
              <FoodEntryCard
                key={entry.id}
                entry={entry}
                onPress={() => router.push(`/food/entry/${entry.id}`)}
              />
            ))}
          </View>
        )}
      </FoodSurface>
    </ScrollView>
  )
}
