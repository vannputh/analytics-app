import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react"
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native"

import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker"
import * as Haptics from "expo-haptics"
import { router } from "expo-router"

import {
  CATEGORIES,
  CURRENCIES,
  CUISINE_TYPES,
  DINING_OPTIONS,
  FOOD_TAGS,
  PRICE_LEVELS,
  type FoodEntry,
  type FoodEntryInsert,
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
  parseCurrencyInput,
} from "@/features/food/food-ui"

interface FoodItemDraft {
  categoriesText: string
  category: string
  name: string
  price: string
}

interface FoodFormState {
  address: string
  ambianceRating: number | null
  branch: string
  category: string
  city: string
  country: string
  cuisineTypes: string[]
  currency: string
  diningType: string
  favoriteItem: string
  foodRating: number | null
  googleMapsUrl: string
  instagramHandle: string
  items: FoodItemDraft[]
  latitude: string
  longitude: string
  name: string
  neighborhood: string
  notes: string
  overallRating: number | null
  priceLevel: string
  serviceRating: number | null
  tags: string[]
  totalPrice: string
  valueRating: number | null
  visitDate: string
  websiteUrl: string
  wouldReturn: boolean | null
}

function createEmptyFormState(initialDate?: string): FoodFormState {
  return {
    address: "",
    ambianceRating: null,
    branch: "",
    category: "",
    city: "",
    country: "Cambodia",
    cuisineTypes: [],
    currency: "USD",
    diningType: "",
    favoriteItem: "",
    foodRating: null,
    googleMapsUrl: "",
    instagramHandle: "",
    items: [],
    latitude: "",
    longitude: "",
    name: "",
    neighborhood: "",
    notes: "",
    overallRating: null,
    priceLevel: "",
    serviceRating: null,
    tags: [],
    totalPrice: "",
    valueRating: null,
    visitDate: initialDate ?? formatLocalDateKey(),
    websiteUrl: "",
    wouldReturn: null,
  }
}

function createFormStateFromSource(
  source: Partial<FoodEntryInsert> | FoodEntry | null | undefined,
  fallbackDate: string,
): FoodFormState {
  if (!source) {
    return createEmptyFormState(fallbackDate)
  }

  return {
    address: source.address ?? "",
    ambianceRating: source.ambiance_rating ?? null,
    branch: source.branch ?? "",
    category: source.category ?? "",
    city: source.city ?? "",
    country: source.country ?? "Cambodia",
    cuisineTypes: source.cuisine_type ?? [],
    currency: source.currency ?? "USD",
    diningType: source.dining_type ?? "",
    favoriteItem: source.favorite_item ?? "",
    foodRating: source.food_rating ?? null,
    googleMapsUrl: source.google_maps_url ?? "",
    instagramHandle: source.instagram_handle ?? "",
    items:
      source.items_ordered?.map((item) => ({
        categoriesText: item.categories?.join(", ") ?? "",
        category: item.category ?? "",
        name: item.name,
        price: typeof item.price === "number" ? String(item.price) : "",
      })) ?? [],
    latitude: typeof source.latitude === "number" ? String(source.latitude) : "",
    longitude: typeof source.longitude === "number" ? String(source.longitude) : "",
    name: source.name ?? "",
    neighborhood: source.neighborhood ?? "",
    notes: source.notes ?? "",
    overallRating: source.overall_rating ?? null,
    priceLevel: source.price_level ?? "",
    serviceRating: source.service_rating ?? null,
    tags: source.tags ?? [],
    totalPrice: typeof source.total_price === "number" ? String(source.total_price) : "",
    valueRating: source.value_rating ?? null,
    visitDate: source.visit_date ?? fallbackDate,
    websiteUrl: source.website_url ?? "",
    wouldReturn: source.would_return ?? null,
  }
}

function formatDateLabel(value: string) {
  if (!isValidDateKey(value)) {
    return "Choose date"
  }

  return formatReadableDate(value)
}

function isValidDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T12:00:00`)
  return !Number.isNaN(date.getTime())
}

function parseDateKey(value: string) {
  if (!isValidDateKey(value)) {
    return new Date()
  }

  return new Date(`${value}T12:00:00`)
}

function nullIfBlank(value: string) {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function parseOptionalNumber(value: string) {
  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeArray(values: string[]) {
  return values.map((value) => value.trim()).filter(Boolean)
}

function toggleValue(values: string[], nextValue: string) {
  return values.includes(nextValue)
    ? values.filter((value) => value !== nextValue)
    : [...values, nextValue]
}

function buildFoodPayload(form: FoodFormState) {
  const items = form.items
    .map((item) => ({
      name: item.name.trim(),
      price: parseCurrencyInput(item.price),
      image_url: null,
      category: nullIfBlank(item.category),
      categories: normalizeArray(item.categoriesText.split(",")),
    }))
    .filter((item) => item.name.length > 0)
    .map((item) => ({
      ...item,
      categories: item.categories.length > 0 ? item.categories : null,
    }))

  return {
    name: form.name.trim(),
    branch: nullIfBlank(form.branch),
    visit_date: form.visitDate,
    category: nullIfBlank(form.category),
    address: nullIfBlank(form.address),
    google_maps_url: nullIfBlank(form.googleMapsUrl),
    latitude: parseOptionalNumber(form.latitude),
    longitude: parseOptionalNumber(form.longitude),
    neighborhood: nullIfBlank(form.neighborhood),
    city: nullIfBlank(form.city),
    country: nullIfBlank(form.country),
    instagram_handle: nullIfBlank(form.instagramHandle)?.replace(/^@/, ""),
    website_url: nullIfBlank(form.websiteUrl),
    items_ordered: items.length > 0 ? items : null,
    favorite_item: nullIfBlank(form.favoriteItem),
    overall_rating: form.overallRating,
    food_rating: form.foodRating,
    ambiance_rating: form.ambianceRating,
    service_rating: form.serviceRating,
    value_rating: form.valueRating,
    total_price: parseCurrencyInput(form.totalPrice),
    currency: nullIfBlank(form.currency) ?? "USD",
    price_level: nullIfBlank(form.priceLevel),
    cuisine_type: form.cuisineTypes.length > 0 ? form.cuisineTypes : null,
    dining_type: nullIfBlank(form.diningType),
    tags: form.tags.length > 0 ? form.tags : null,
    would_return: form.wouldReturn,
    notes: nullIfBlank(form.notes),
  }
}

function Field({
  children,
  label,
  description,
}: {
  children: React.ReactNode
  description?: string
  label: string
}) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ gap: 2 }}>
        <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          {label}
        </Text>
        {description ? (
          <Text selectable style={{ fontSize: 12, lineHeight: 18, color: FOOD_TEXT_MUTED }}>
            {description}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  )
}

function Input({
  keyboardType,
  multiline,
  onBlur,
  onChangeText,
  onFocus,
  placeholder,
  value,
}: {
  keyboardType?: "default" | "numbers-and-punctuation" | "numeric" | "url"
  multiline?: boolean
  onBlur?(): void
  onChangeText(value: string): void
  onFocus?(): void
  placeholder?: string
  value: string
}) {
  return (
    <TextInput
      autoCapitalize={keyboardType === "url" ? "none" : "sentences"}
      autoCorrect={false}
      keyboardType={keyboardType}
      multiline={multiline}
      onBlur={onBlur}
      onChangeText={onChangeText}
      onFocus={onFocus}
      placeholder={placeholder}
      placeholderTextColor={FOOD_TEXT_MUTED}
      style={{
        minHeight: multiline ? 100 : 52,
        borderRadius: 18,
        borderCurve: "continuous",
        backgroundColor: "#F8FAFC",
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: FOOD_TEXT_PRIMARY,
        textAlignVertical: multiline ? "top" : "center",
      }}
      value={value}
    />
  )
}

function ChoiceRow({
  onSelect,
  options,
  selectedValues,
  singleSelect = false,
}: {
  onSelect(value: string): void
  options: readonly string[]
  selectedValues: string[]
  singleSelect?: boolean
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {options.map((option) => {
        const active = selectedValues.includes(option)

        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            onPress={() => onSelect(option)}
            style={{
              borderRadius: 999,
              borderCurve: "continuous",
              paddingHorizontal: 12,
              paddingVertical: 10,
              backgroundColor: active ? "#DBEAFE" : FOOD_MUTED_SURFACE,
            }}
          >
            <Text selectable style={{ fontSize: 14, fontWeight: "600", color: active ? FOOD_PRIMARY_TINT : FOOD_TEXT_PRIMARY }}>
              {option}
              {singleSelect && active ? "  " : ""}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function RatingSelector({
  label,
  value,
  onChange,
}: {
  label: string
  onChange(value: number | null): void
  value: number | null
}) {
  const options = [1, 2, 3, 4, 5]

  return (
    <Field label={label}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {options.map((option) => {
          const active = value === option

          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => onChange(active ? null : option)}
              style={{
                minWidth: 44,
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                borderCurve: "continuous",
                backgroundColor: active ? "#DBEAFE" : FOOD_MUTED_SURFACE,
              }}
            >
              <Text selectable style={{ fontSize: 14, fontWeight: "700", color: active ? FOOD_PRIMARY_TINT : FOOD_TEXT_PRIMARY }}>
                {option}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </Field>
  )
}

export function FoodEditorScreen({
  entryId,
  initialDate,
  mode,
  templateEntryId,
}: {
  entryId?: string
  initialDate?: string
  mode: "create" | "edit"
  templateEntryId?: string
}) {
  const {
    createDuplicateDraft,
    createEntry,
    fieldOptions,
    getEntryById,
    loadEntryDetail,
    lookupLocalPlaces,
    setSelectedDate,
    updateEntry,
  } = useFoodDiary()

  const resolvedInitialDate = initialDate && isValidDateKey(initialDate) ? initialDate : formatLocalDateKey()
  const [form, setForm] = useState<FoodFormState>(() => createEmptyFormState(resolvedInitialDate))
  const [loadingSource, setLoadingSource] = useState(mode === "edit" || Boolean(templateEntryId))
  const [saving, setSaving] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [nameFocused, setNameFocused] = useState(false)
  const [suggestions, setSuggestions] = useState<FoodEntry[]>([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)

  const deferredQuery = useDeferredValue(form.name)
  const currentEntry = mode === "edit" && entryId ? getEntryById(entryId) : null

  const categoryOptions = useMemo(
    () => Array.from(new Set([...CATEGORIES, ...fieldOptions.categories])).sort(),
    [fieldOptions.categories],
  )
  const cuisineOptions = useMemo(
    () => Array.from(new Set([...CUISINE_TYPES, ...fieldOptions.cuisineTypes])).sort(),
    [fieldOptions.cuisineTypes],
  )
  const itemCategoryOptions = useMemo(() => fieldOptions.itemCategories, [fieldOptions.itemCategories])

  useEffect(() => {
    let active = true

    async function bootstrap() {
      setLoadingSource(true)

      try {
        if (mode === "edit" && entryId) {
          const entry = (await loadEntryDetail(entryId)) ?? getEntryById(entryId)
          if (active) {
            setForm(createFormStateFromSource(entry, resolvedInitialDate))
          }
          return
        }

        if (mode === "create" && templateEntryId) {
          const draft = await createDuplicateDraft(templateEntryId, resolvedInitialDate)
          if (active) {
            setForm(createFormStateFromSource(draft, resolvedInitialDate))
          }
          return
        }

        if (active) {
          setForm(createEmptyFormState(resolvedInitialDate))
        }
      } catch (bootstrapError) {
        if (active) {
          Alert.alert(
            "Unable to prepare form",
            bootstrapError instanceof Error ? bootstrapError.message : "Unknown error",
          )
        }
      } finally {
        if (active) {
          setLoadingSource(false)
        }
      }
    }

    void bootstrap()

    return () => {
      active = false
    }
  }, [createDuplicateDraft, entryId, getEntryById, loadEntryDetail, mode, resolvedInitialDate, templateEntryId])

  useEffect(() => {
    let active = true

    async function loadSuggestions() {
      const query = deferredQuery.trim()

      if (!nameFocused || query.length < 2) {
        setSuggestions([])
        setSuggestionsLoading(false)
        return
      }

      setSuggestionsLoading(true)

      try {
        const results = await lookupLocalPlaces(query)
        if (!active) {
          return
        }

        startTransition(() => {
          setSuggestions(results.filter((entry) => entry.id !== entryId))
        })
      } catch {
        if (active) {
          setSuggestions([])
        }
      } finally {
        if (active) {
          setSuggestionsLoading(false)
        }
      }
    }

    const timeout = setTimeout(() => {
      void loadSuggestions()
    }, 250)

    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [deferredQuery, entryId, lookupLocalPlaces, nameFocused])

  const visitedDate = parseDateKey(form.visitDate)
  const saveLabel = mode === "edit" ? "Save Changes" : templateEntryId ? "Log Entry" : "Create Entry"

  function updateForm<K extends keyof FoodFormState>(key: K, value: FoodFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateItem(index: number, patch: Partial<FoodItemDraft>) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }))
  }

  function addItem() {
    setForm((current) => ({
      ...current,
      items: [...current.items, { categoriesText: "", category: "", name: "", price: "" }],
    }))
  }

  function removeItem(index: number) {
    setForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  function applySuggestion(entry: FoodEntry) {
    if (process.env.EXPO_OS === "ios") {
      void Haptics.selectionAsync()
    }

    setForm((current) => ({
      ...current,
      name: entry.name,
      branch: entry.branch ?? current.branch,
      category: entry.category ?? current.category,
      address: entry.address ?? current.address,
      googleMapsUrl: entry.google_maps_url ?? current.googleMapsUrl,
      latitude: typeof entry.latitude === "number" ? String(entry.latitude) : current.latitude,
      longitude: typeof entry.longitude === "number" ? String(entry.longitude) : current.longitude,
      neighborhood: entry.neighborhood ?? current.neighborhood,
      city: entry.city ?? current.city,
      country: entry.country ?? current.country,
      instagramHandle: entry.instagram_handle ?? current.instagramHandle,
      websiteUrl: entry.website_url ?? current.websiteUrl,
      cuisineTypes: entry.cuisine_type?.length ? entry.cuisine_type : current.cuisineTypes,
      diningType: entry.dining_type ?? current.diningType,
    }))
    setNameFocused(false)
    setSuggestions([])
  }

  function handleDateChange(_: DateTimePickerEvent, nextDate?: Date) {
    if (process.env.EXPO_OS !== "ios") {
      setShowDatePicker(false)
    }

    if (nextDate) {
      updateForm("visitDate", formatLocalDateKey(nextDate))
    }
  }

  async function handleSave() {
    if (!form.name.trim()) {
      Alert.alert("Name required", "Add a place name before saving.")
      return
    }

    if (!isValidDateKey(form.visitDate)) {
      Alert.alert("Valid date required", "Choose a visit date before saving.")
      return
    }

    const payload = buildFoodPayload(form)

    setSaving(true)

    try {
      if (mode === "edit" && entryId) {
        await updateEntry(entryId, payload)
      } else {
        await createEntry(payload as FoodEntryInsert)
      }

      setSelectedDate(payload.visit_date)

      if (process.env.EXPO_OS === "ios") {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      }

      router.back()
    } catch (saveError) {
      Alert.alert("Unable to save", saveError instanceof Error ? saveError.message : "Unknown error")
    } finally {
      setSaving(false)
    }
  }

  if (loadingSource) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        <FoodSurface>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <ActivityIndicator color={FOOD_PRIMARY_TINT} />
            <Text selectable style={{ fontSize: 16, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
              Preparing entry form...
            </Text>
          </View>
        </FoodSurface>
      </ScrollView>
    )
  }

  if (mode === "edit" && entryId && !currentEntry) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        <FoodSurface>
          <Text selectable style={{ fontSize: 18, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Entry not found
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_SECONDARY }}>
            This food entry could not be loaded for editing.
          </Text>
        </FoodSurface>
      </ScrollView>
    )
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: FOOD_SCREEN_BACKGROUND }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
      <FoodSurface>
        <View style={{ gap: 4 }}>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            {mode === "edit" ? "Edit entry" : templateEntryId ? "Log again" : "New food entry"}
          </Text>
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_SECONDARY }}>
            Start with the place and date, then capture the essentials you care about on native first.
          </Text>
        </View>

        <Field label="Place name">
          <Input
            onBlur={() => {
              setTimeout(() => {
                setNameFocused(false)
              }, 120)
            }}
            onChangeText={(value) => updateForm("name", value)}
            onFocus={() => setNameFocused(true)}
            placeholder="Restaurant, cafe, bar..."
            value={form.name}
          />

          {suggestionsLoading ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <ActivityIndicator color={FOOD_PRIMARY_TINT} size="small" />
              <Text selectable style={{ fontSize: 13, color: FOOD_TEXT_MUTED }}>
                Looking up recent places...
              </Text>
            </View>
          ) : null}

          {nameFocused && suggestions.length > 0 ? (
            <View style={{ gap: 10 }}>
              {suggestions.map((entry) => (
                <Pressable
                  key={entry.id}
                  accessibilityRole="button"
                  onPress={() => applySuggestion(entry)}
                  style={{
                    gap: 4,
                    borderRadius: 18,
                    borderCurve: "continuous",
                    backgroundColor: "#F8FAFC",
                    padding: 14,
                  }}
                >
                  <Text selectable style={{ fontSize: 15, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
                    {entry.branch ? `${entry.name} - ${entry.branch}` : entry.name}
                  </Text>
                  <Text selectable style={{ fontSize: 13, lineHeight: 18, color: FOOD_TEXT_SECONDARY }}>
                    {[entry.category, entry.city, entry.address].filter(Boolean).join(" • ") || "Recent place"}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </Field>

        <Field label="Branch">
          <Input onChangeText={(value) => updateForm("branch", value)} placeholder="Optional branch" value={form.branch} />
        </Field>

        <Field label="Visit date">
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowDatePicker((current) => !current)}
            style={{
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: "#F8FAFC",
              paddingHorizontal: 16,
              paddingVertical: 14,
            }}
          >
            <Text selectable style={{ fontSize: 16, color: FOOD_TEXT_PRIMARY }}>
              {formatDateLabel(form.visitDate)}
            </Text>
          </Pressable>
          {showDatePicker ? (
            <View
              style={{
                overflow: "hidden",
                borderRadius: 18,
                borderCurve: "continuous",
                backgroundColor: "#F8FAFC",
              }}
            >
              <DateTimePicker
                display={process.env.EXPO_OS === "ios" ? "inline" : "default"}
                mode="date"
                onChange={handleDateChange}
                value={visitedDate}
              />
            </View>
          ) : null}
        </Field>
      </FoodSurface>

      <FoodSurface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          Place details
        </Text>

        <Field label="Category">
          <Input onChangeText={(value) => updateForm("category", value)} placeholder="Restaurant, cafe, bakery..." value={form.category} />
          <ChoiceRow
            onSelect={(value) => updateForm("category", form.category === value ? "" : value)}
            options={categoryOptions}
            selectedValues={form.category ? [form.category] : []}
            singleSelect
          />
        </Field>

        <Field label="Address">
          <Input multiline onChangeText={(value) => updateForm("address", value)} placeholder="Street, district, landmarks..." value={form.address} />
        </Field>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Neighborhood">
              <Input onChangeText={(value) => updateForm("neighborhood", value)} value={form.neighborhood} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="City">
              <Input onChangeText={(value) => updateForm("city", value)} value={form.city} />
            </Field>
          </View>
        </View>

        <Field label="Country">
          <Input onChangeText={(value) => updateForm("country", value)} value={form.country} />
        </Field>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Latitude">
              <Input keyboardType="numbers-and-punctuation" onChangeText={(value) => updateForm("latitude", value)} value={form.latitude} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Longitude">
              <Input keyboardType="numbers-and-punctuation" onChangeText={(value) => updateForm("longitude", value)} value={form.longitude} />
            </Field>
          </View>
        </View>

        <Field label="Google Maps URL">
          <Input keyboardType="url" onChangeText={(value) => updateForm("googleMapsUrl", value)} placeholder="https://maps.google.com/..." value={form.googleMapsUrl} />
        </Field>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Website">
              <Input keyboardType="url" onChangeText={(value) => updateForm("websiteUrl", value)} placeholder="https://..." value={form.websiteUrl} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Instagram">
              <Input onChangeText={(value) => updateForm("instagramHandle", value)} placeholder="@handle" value={form.instagramHandle} />
            </Field>
          </View>
        </View>
      </FoodSurface>

      <FoodSurface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          Ratings and spend
        </Text>

        <RatingSelector label="Overall" onChange={(value) => updateForm("overallRating", value)} value={form.overallRating} />
        <RatingSelector label="Food" onChange={(value) => updateForm("foodRating", value)} value={form.foodRating} />
        <RatingSelector label="Ambiance" onChange={(value) => updateForm("ambianceRating", value)} value={form.ambianceRating} />
        <RatingSelector label="Service" onChange={(value) => updateForm("serviceRating", value)} value={form.serviceRating} />
        <RatingSelector label="Value" onChange={(value) => updateForm("valueRating", value)} value={form.valueRating} />

        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Total price">
              <Input keyboardType="numbers-and-punctuation" onChangeText={(value) => updateForm("totalPrice", value)} placeholder="0.00" value={form.totalPrice} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Currency">
              <ChoiceRow
                onSelect={(value) => updateForm("currency", value)}
                options={CURRENCIES}
                selectedValues={[form.currency]}
                singleSelect
              />
            </Field>
          </View>
        </View>

        <Field label="Price level">
          <ChoiceRow
            onSelect={(value) => updateForm("priceLevel", form.priceLevel === value ? "" : value)}
            options={PRICE_LEVELS}
            selectedValues={form.priceLevel ? [form.priceLevel] : []}
            singleSelect
          />
        </Field>

        <Field label="Would you return?">
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: "#F8FAFC",
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <View style={{ flex: 1, gap: 4, paddingRight: 12 }}>
              <Text selectable style={{ fontSize: 15, fontWeight: "600", color: FOOD_TEXT_PRIMARY }}>
                {form.wouldReturn === false ? "Not this time" : "Mark as worth returning"}
              </Text>
              <Text selectable style={{ fontSize: 13, lineHeight: 18, color: FOOD_TEXT_MUTED }}>
                Toggle on for definite return, leave it off if undecided.
              </Text>
            </View>
            <Switch
              onValueChange={(value) => updateForm("wouldReturn", value)}
              trackColor={{ false: "#CBD5E1", true: "#93C5FD" }}
              value={Boolean(form.wouldReturn)}
            />
          </View>
          {form.wouldReturn === false ? (
            <Pressable accessibilityRole="button" onPress={() => updateForm("wouldReturn", null)}>
              <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_TEXT_MUTED }}>
                Clear decision
              </Text>
            </Pressable>
          ) : null}
        </Field>
      </FoodSurface>

      <FoodSurface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          Classification
        </Text>

        <Field label="Dining type">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {DINING_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                onPress={() => updateForm("diningType", form.diningType === option.value ? "" : option.value)}
                style={{
                  borderRadius: 999,
                  borderCurve: "continuous",
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  backgroundColor: form.diningType === option.value ? "#DBEAFE" : FOOD_MUTED_SURFACE,
                }}
              >
                <Text selectable style={{ fontSize: 14, fontWeight: "600", color: form.diningType === option.value ? FOOD_PRIMARY_TINT : FOOD_TEXT_PRIMARY }}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Field>

        <Field label="Cuisine types">
          <ChoiceRow
            onSelect={(value) => updateForm("cuisineTypes", toggleValue(form.cuisineTypes, value))}
            options={cuisineOptions}
            selectedValues={form.cuisineTypes}
          />
        </Field>

        <Field label="Tags">
          <ChoiceRow
            onSelect={(value) => updateForm("tags", toggleValue(form.tags, value))}
            options={FOOD_TAGS}
            selectedValues={form.tags}
          />
        </Field>
      </FoodSurface>

      <FoodSurface>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Items
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={addItem}
            style={{
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: "#DBEAFE",
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}
          >
            <Text selectable style={{ fontSize: 13, fontWeight: "700", color: FOOD_PRIMARY_TINT }}>
              Add Item
            </Text>
          </Pressable>
        </View>

        {form.items.length === 0 ? (
          <Text selectable style={{ fontSize: 14, lineHeight: 20, color: FOOD_TEXT_MUTED }}>
            Add individual items when you want more precise spend and favorites later.
          </Text>
        ) : null}

        {form.items.map((item, index) => (
          <View
            key={index}
            style={{
              gap: 12,
              borderRadius: 20,
              borderCurve: "continuous",
              backgroundColor: "#F8FAFC",
              padding: 14,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <Text selectable style={{ fontSize: 15, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
                {item.name.trim() || `Item ${index + 1}`}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => removeItem(index)}>
                <Text selectable style={{ fontSize: 13, fontWeight: "700", color: "#B91C1C" }}>
                  Remove
                </Text>
              </Pressable>
            </View>

            <Field label="Name">
              <Input onChangeText={(value) => updateItem(index, { name: value })} value={item.name} />
            </Field>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Field label="Price">
                  <Input
                    keyboardType="numbers-and-punctuation"
                    onChangeText={(value) => updateItem(index, { price: value })}
                    value={item.price}
                  />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Primary category">
                  <Input onChangeText={(value) => updateItem(index, { category: value })} value={item.category} />
                </Field>
              </View>
            </View>

            {itemCategoryOptions.length > 0 ? (
              <ChoiceRow
                onSelect={(value) =>
                  updateItem(index, {
                    category: item.category === value ? "" : value,
                  })
                }
                options={itemCategoryOptions}
                selectedValues={item.category ? [item.category] : []}
                singleSelect
              />
            ) : null}

            <Field label="Extra categories" description="Comma separated, for analytics grouping.">
              <Input
                onChangeText={(value) => updateItem(index, { categoriesText: value })}
                placeholder="Noodles, Dessert, Brunch"
                value={item.categoriesText}
              />
            </Field>
          </View>
        ))}

        <Field label="Favorite item">
          <Input onChangeText={(value) => updateForm("favoriteItem", value)} placeholder="Best thing you ordered" value={form.favoriteItem} />
        </Field>
      </FoodSurface>

      <FoodSurface>
        <Text selectable style={{ fontSize: 17, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
          Notes
        </Text>

        <Field label="Notes">
          <Input multiline onChangeText={(value) => updateForm("notes", value)} placeholder="Anything worth remembering..." value={form.notes} />
        </Field>
      </FoodSurface>

      <FoodSurface>
        <View style={{ gap: 4 }}>
          <Text selectable style={{ fontSize: 15, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            {formatDateLabel(form.visitDate)}
          </Text>
          <Text selectable style={{ fontSize: 13, lineHeight: 18, color: FOOD_TEXT_MUTED }}>
            {mode === "edit"
              ? "Changes save back to this existing entry."
              : "This first native slice saves the core diary fields, local suggestions, and item breakdowns."}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={() => {
            void handleSave()
          }}
          style={{
            minHeight: 52,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            backgroundColor: saving ? "#93C5FD" : FOOD_PRIMARY_TINT,
            opacity: saving ? 0.8 : 1,
          }}
        >
          {saving ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
                Saving...
              </Text>
            </View>
          ) : (
            <Text selectable style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
              {saveLabel}
            </Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={() => router.back()}
          style={{
            minHeight: 48,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            borderCurve: "continuous",
            backgroundColor: "#F8FAFC",
          }}
        >
          <Text selectable style={{ fontSize: 14, fontWeight: "700", color: FOOD_TEXT_PRIMARY }}>
            Cancel
          </Text>
        </Pressable>
      </FoodSurface>
    </ScrollView>
  )
}
