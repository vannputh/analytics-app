import { useEffect, useMemo, useState } from "react"
import { Alert, Pressable, ScrollView, Text, View } from "react-native"

import * as Haptics from "expo-haptics"
import { Image } from "expo-image"
import * as Linking from "expo-linking"
import { router } from "expo-router"

import {
  DINING_OPTIONS,
  formatDualCurrency,
  formatRestaurantDisplayName,
  type FoodEntryImage,
  type ItemOrdered,
} from "@analytics/domain"

import { useFoodDiary } from "@/features/food/food-diary-provider"
import { FoodSurface } from "@/features/food/food-surface"
import {
  FOOD_MUTED_SURFACE,
  FOOD_PRIMARY_TINT,
  FOOD_SCREEN_BACKGROUND,
  FOOD_TEXT_MUTED,
  FOOD_TEXT_PRIMARY,
  FOOD_TEXT_SECONDARY,
  formatLocalDateKey,
  formatReadableDate,
} from "@/features/food/food-ui"

function SummaryRow({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null
  }

  return (
    <View style={{ gap: 2 }}>
      <Text selectable style={{ fontSize: 12, fontWeight: "700", color: FOOD_TEXT_MUTED }}>
        {label}
      </Text>
      <Text selectable style={{ fontSize: 15, lineHeight: 22, color: FOOD_TEXT_PRIMARY }}>
        {value}
      </Text>
    </View>
  )
}

function ActionButton({
  label,
  onPress,
  tint,
  textColor,
}: {
  label: string
  onPress(): void
  textColor: string
  tint: string
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 18,
        borderCurve: "continuous",
        backgroundColor: tint,
        paddingHorizontal: 14,
      }}
    >
      <Text selectable style={{ fontSize: 15, fontWeight: "700", color: textColor }}>
        {label}
      </Text>
    </Pressable>
  )
}

function getDiningLabel(value: string | null | undefined) {
  return DINING_OPTIONS.find((option) => option.value === value)?.label ?? value ?? null
}

function getLocationLabel(entry: {
  address: string | null
  branch: string | null
  city: string | null
  neighborhood: string | null
}) {
  return [entry.branch, entry.neighborhood, entry.city, entry.address].filter(Boolean).join(" • ") || null
}

function getImageList(entry: { images?: FoodEntryImage[]; primary_image_url?: string | null }): FoodEntryImage[] {
  if (entry.images?.length) {
    return entry.images
  }

  if (!entry.primary_image_url) {
    return []
  }

  return [
    {
      id: "primary-image",
      food_entry_id: "primary-image",
      storage_path: "",
      image_url: entry.primary_image_url,
      is_primary: true,
      caption: null,
      user_id: "",
      created_at: "",
    },
  ]
}

function formatItemCategories(item: ItemOrdered) {
  return item.categories?.length ? item.categories.join(", ") : item.category
}

async function openExternalUrl(url: string, label: string) {
  try {
    await Linking.openURL(url)
  } catch {
    Alert.alert("Unable to open link", `Could not open the ${label.toLowerCase()} link.`)
  }
}

export function FoodDetailScreen({ entryId }: { entryId: string }) {
  const { deleteEntry, getEntryById, loadEntryDetail } = useFoodDiary()
  const [loadingDetail, setLoadingDetail] = useState(false)

  const entry = getEntryById(entryId)
  const imageList = useMemo(() => (entry ? getImageList(entry) : []), [entry])

  useEffect(() => {
    let active = true

    async function ensureDetail() {
      if (!entryId) {
        return
      }

      setLoadingDetail(true)
      try {
        await loadEntryDetail(entryId)
      } finally {
        if (active) {
          setLoadingDetail(false)
        }
      }
    }

    if (!entry || entry.images === undefined) {
      void ensureDetail()
    }

    return () => {
      active = false
    }
    }, [entry, entryId, loadEntryDetail])

  if (!entry) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        <FoodSurface>
          <Text selectable style={{ fontSize: 18, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            {loadingDetail ? "Loading entry..." : "Entry not found"}
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_SECONDARY }}>
            {loadingDetail
              ? "Loading the latest food entry details."
              : "This entry may have been deleted or has not loaded yet."}
          </Text>
        </FoodSurface>
      </ScrollView>
    )
  }

  const currentEntry = entry
  const title = formatRestaurantDisplayName(currentEntry)
  const locationLabel = getLocationLabel(currentEntry)
  const ratingLabel =
    typeof currentEntry.overall_rating === "number"
      ? `${currentEntry.overall_rating.toFixed(1)} / 5 overall`
      : null
  const priceLabel = formatDualCurrency(currentEntry.total_price)

  function handleLogAgain() {
    if (process.env.EXPO_OS === "ios") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }

    router.push({
        pathname: "/food/add",
        params: {
          date: formatLocalDateKey(),
          templateId: currentEntry.id,
        },
      })
  }

  function handleDelete() {
    Alert.alert("Delete entry", `Delete ${title}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          if (process.env.EXPO_OS === "ios") {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
          }

          void deleteEntry(currentEntry.id).then(() => {
            router.back()
          })
        },
      },
    ])
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
    >
      <FoodSurface>
        <View
          style={{
            width: "100%",
            aspectRatio: 1.4,
            borderRadius: 24,
            borderCurve: "continuous",
            overflow: "hidden",
            backgroundColor: FOOD_MUTED_SURFACE,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {imageList[0] ? (
            <Image source={imageList[0].image_url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
          ) : (
            <Image source="sf:fork.knife.circle.fill" style={{ width: 48, height: 48, tintColor: "#94A3B8" }} />
          )}
        </View>

        <View style={{ gap: 6 }}>
          <Text selectable style={{ fontSize: 24, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            {title}
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: FOOD_TEXT_SECONDARY }}>
            {[currentEntry.category, getDiningLabel(currentEntry.dining_type), locationLabel]
              .filter(Boolean)
              .join(" • ") || "Food entry"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <ActionButton
            label="Edit"
            onPress={() => router.push(`/food/entry/${currentEntry.id}/edit`)}
            tint="#DBEAFE"
            textColor={FOOD_PRIMARY_TINT}
          />
          <ActionButton
            label="Log Again"
            onPress={handleLogAgain}
            tint="#F8FAFC"
            textColor={FOOD_TEXT_PRIMARY}
          />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {currentEntry.google_maps_url ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void openExternalUrl(currentEntry.google_maps_url!, "Maps")
              }}
              style={{
                borderRadius: 999,
                borderCurve: "continuous",
                backgroundColor: "#EFF6FF",
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_PRIMARY_TINT }}>
                Open Maps
              </Text>
            </Pressable>
          ) : null}
          {currentEntry.website_url ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void openExternalUrl(currentEntry.website_url!, "Website")
              }}
              style={{
                borderRadius: 999,
                borderCurve: "continuous",
                backgroundColor: "#F8FAFC",
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
                Website
              </Text>
            </Pressable>
          ) : null}
          {currentEntry.instagram_handle ? (
            <View
              style={{
                borderRadius: 999,
                borderCurve: "continuous",
                backgroundColor: "#F8FAFC",
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
                @{currentEntry.instagram_handle.replace(/^@/, "")}
              </Text>
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleDelete}
          style={{
            minHeight: 48,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            backgroundColor: "#FEE2E2",
          }}
        >
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#B91C1C" }}>
            Delete
          </Text>
        </Pressable>
      </FoodSurface>

      <FoodSurface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          Overview
        </Text>
        <SummaryRow label="Visited" value={formatReadableDate(currentEntry.visit_date)} />
        <SummaryRow label="Location" value={locationLabel} />
        <SummaryRow label="Cuisine" value={currentEntry.cuisine_type?.join(", ") ?? null} />
        <SummaryRow label="Favorite item" value={currentEntry.favorite_item} />
        <SummaryRow label="Ratings" value={ratingLabel} />
        <SummaryRow label="Price" value={priceLabel === "—" ? null : priceLabel} />
        <SummaryRow
          label="Return"
          value={
            currentEntry.would_return === null
              ? null
              : currentEntry.would_return
                ? "Would return"
                : "Would not return"
          }
        />
      </FoodSurface>

      {(currentEntry.food_rating ||
        currentEntry.ambiance_rating ||
        currentEntry.service_rating ||
        currentEntry.value_rating ||
        currentEntry.tags?.length) ? (
        <FoodSurface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Details
          </Text>
          <SummaryRow
            label="Sub-ratings"
            value={[
              typeof currentEntry.food_rating === "number" ? `Food ${currentEntry.food_rating.toFixed(1)}` : null,
              typeof currentEntry.ambiance_rating === "number"
                ? `Ambiance ${currentEntry.ambiance_rating.toFixed(1)}`
                : null,
              typeof currentEntry.service_rating === "number"
                ? `Service ${currentEntry.service_rating.toFixed(1)}`
                : null,
              typeof currentEntry.value_rating === "number"
                ? `Value ${currentEntry.value_rating.toFixed(1)}`
                : null,
            ]
              .filter(Boolean)
              .join(" • ") || null}
          />
          <SummaryRow label="Tags" value={currentEntry.tags?.join(", ") ?? null} />
        </FoodSurface>
      ) : null}

      {currentEntry.items_ordered?.length ? (
        <FoodSurface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Items
          </Text>
          <View style={{ gap: 12 }}>
            {currentEntry.items_ordered.map((item: ItemOrdered, index: number) => (
              <View
                key={`${item.name}-${index}`}
                style={{
                  gap: 4,
                  borderRadius: 18,
                  borderCurve: "continuous",
                  backgroundColor: "#F8FAFC",
                  padding: 14,
                }}
              >
                <Text selectable style={{ fontSize: 15, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
                  {item.name}
                </Text>
                <Text selectable style={{ fontSize: 13, color: FOOD_TEXT_SECONDARY }}>
                  {[formatItemCategories(item), typeof item.price === "number" ? `$${item.price.toFixed(2)}` : null]
                    .filter(Boolean)
                    .join(" • ") || "No extra item details"}
                </Text>
              </View>
            ))}
          </View>
        </FoodSurface>
      ) : null}

      {imageList.length > 1 ? (
        <FoodSurface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Photos
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {imageList.map((image, index) => (
              <View
                key={`${image.id}-${index}`}
                style={{
                  width: 220,
                  height: 160,
                  borderRadius: 20,
                  borderCurve: "continuous",
                  overflow: "hidden",
                  backgroundColor: FOOD_MUTED_SURFACE,
                }}
              >
                <Image source={image.image_url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
              </View>
            ))}
          </ScrollView>
        </FoodSurface>
      ) : null}

      {currentEntry.notes ? (
        <FoodSurface>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Notes
          </Text>
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: FOOD_TEXT_SECONDARY }}>
            {currentEntry.notes}
          </Text>
        </FoodSurface>
      ) : null}
    </ScrollView>
  )
}
