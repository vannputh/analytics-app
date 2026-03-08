import { ScrollView, Pressable, Text, TextInput, View } from "react-native"

import { router } from "expo-router"

import { defaultFilterState, type FilterState } from "@analytics/domain"

import { useMediaDiary } from "@/features/media/media-diary-provider"

interface FilterGroupConfig {
  key: Exclude<keyof FilterState, "dateFrom" | "dateTo">
  title: string
  values: string[]
}

function FilterChip({
  active,
  label,
  onPress,
}: {
  active: boolean
  label: string
  onPress(): void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 999,
        borderCurve: "continuous",
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: active ? "#DBEAFE" : "#F8FAFC",
      }}
    >
      <Text selectable style={{ fontSize: 14, fontWeight: "600", color: active ? "#1D4ED8" : "#334155" }}>
        {label}
      </Text>
    </Pressable>
  )
}

export function MediaFiltersScreen() {
  const { filters, filterOptions, setFilters } = useMediaDiary()

  const filterGroups: FilterGroupConfig[] = [
    { key: "genres", title: "Genres", values: filterOptions.genres },
    { key: "mediums", title: "Mediums", values: filterOptions.mediums },
    { key: "languages", title: "Languages", values: filterOptions.languages },
    { key: "platforms", title: "Platforms", values: filterOptions.platforms },
    { key: "statuses", title: "Statuses", values: filterOptions.statuses },
    { key: "types", title: "Types", values: filterOptions.types },
  ]

  function updateDateField(key: "dateFrom" | "dateTo", value: string) {
    setFilters((current) => ({
      ...current,
      [key]: value.trim() ? value.trim() : null,
    }))
  }

  function toggleValue(key: FilterGroupConfig["key"], value: string) {
    setFilters((current) => {
      const currentValues = current[key]
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((currentValue) => currentValue !== value)
        : [...currentValues, value]

      return {
        ...current,
        [key]: nextValues,
      }
    })
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F8FAFC" }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 24 }}
    >
      <View
        style={{
          gap: 8,
          padding: 18,
          borderRadius: 24,
          borderCurve: "continuous",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Watched results filters
        </Text>
        <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#475569" }}>
          Changes apply immediately to the Watched section. Planned and On Hold/Dropped stay unfiltered in this MVP.
        </Text>
      </View>

      <View
        style={{
          gap: 12,
          padding: 18,
          borderRadius: 24,
          borderCurve: "continuous",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
        }}
      >
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          Date range
        </Text>
        <View style={{ gap: 10 }}>
          <Text selectable style={{ fontSize: 13, fontWeight: "600", color: "#334155" }}>
            From
          </Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="numbers-and-punctuation"
            placeholder="YYYY-MM-DD"
            value={filters.dateFrom ?? ""}
            onChangeText={(value) => updateDateField("dateFrom", value)}
            style={{
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: "#F8FAFC",
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
            }}
          />
        </View>
        <View style={{ gap: 10 }}>
          <Text selectable style={{ fontSize: 13, fontWeight: "600", color: "#334155" }}>
            To
          </Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="numbers-and-punctuation"
            placeholder="YYYY-MM-DD"
            value={filters.dateTo ?? ""}
            onChangeText={(value) => updateDateField("dateTo", value)}
            style={{
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: "#F8FAFC",
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
            }}
          />
        </View>
      </View>

      {filterGroups.map((group) => (
        <View
          key={group.key}
          style={{
            gap: 14,
            padding: 18,
            borderRadius: 24,
            borderCurve: "continuous",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
          }}
        >
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
            {group.title}
          </Text>
          {group.values.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {group.values.map((value) => (
                <FilterChip
                  key={value}
                  label={value}
                  active={filters[group.key].includes(value)}
                  onPress={() => toggleValue(group.key, value)}
                />
              ))}
            </View>
          ) : (
            <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#64748B" }}>
              No options available yet.
            </Text>
          )}
        </View>
      ))}

      <View style={{ flexDirection: "row", gap: 12, paddingBottom: 12 }}>
        <Pressable
          onPress={() => setFilters(defaultFilterState)}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: "#E2E8F0",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#0F172A" }}>
            Clear all
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.back()}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            paddingVertical: 16,
            backgroundColor: "#2563EB",
          }}
        >
          <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
            Done
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}
