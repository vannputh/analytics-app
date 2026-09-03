import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react"
import { ActivityIndicator, Alert, PlatformColor, Text, View } from "react-native"

import type { DateTimePickerEvent } from "@react-native-community/datetimepicker"
import * as Haptics from "expo-haptics"
import { router } from "expo-router"

import { CATEGORIES, CUISINE_TYPES, type FoodEntry, type FoodEntryInsert } from "@analytics/domain"

import { useFoodDiary } from "@/features/food/food-diary-provider"
import {
  applyPlaceSuggestion,
  buildFoodPayload,
  createEmptyFormState,
  createEmptyItemDraft,
  createFormStateFromSource,
  isValidDateKey,
  parseDateKey,
  type FoodFormState,
  type FoodItemDraft,
} from "@/features/food/food-editor-form"
import { FoodEditorCoreSection, FoodEditorPlaceSection } from "@/features/food/food-editor-core-section"
import {
  FoodEditorClassificationSection,
  FoodEditorRatingsSection,
} from "@/features/food/food-editor-ratings-section"
import {
  FoodEditorFooterSection,
  FoodEditorItemsSection,
  FoodEditorNotesSection,
} from "@/features/food/food-editor-items-section"
import { formatLocalDateKey, formatReadableDate } from "@/features/food/food-ui"
import { MediaEmptyState } from "@/features/media/primitives/media-empty-state"
import { MediaScreenScrollView } from "@/features/media/primitives/media-screen-scroll-view"
import { MediaSurface } from "@/features/media/media-surface"
import { MEDIA_PRIMARY_TINT } from "@/features/media/media-ui"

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
      items: [...current.items, createEmptyItemDraft()],
    }))
  }

  function removeItem(index: number) {
    setForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  function handleSelectSuggestion(entry: FoodEntry) {
    if (process.env.EXPO_OS === "ios") {
      void Haptics.selectionAsync()
    }

    setForm((current) => applyPlaceSuggestion(current, entry))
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
      <MediaScreenScrollView style={{ backgroundColor: PlatformColor("systemGroupedBackground") }}>
        <MediaSurface>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <ActivityIndicator color={MEDIA_PRIMARY_TINT} />
            <Text selectable style={{ fontSize: 16, fontWeight: "700", color: MEDIA_PRIMARY_TINT }}>
              Preparing entry form...
            </Text>
          </View>
        </MediaSurface>
      </MediaScreenScrollView>
    )
  }

  if (mode === "edit" && entryId && !currentEntry) {
    return (
      <MediaScreenScrollView style={{ backgroundColor: PlatformColor("systemGroupedBackground") }}>
        <MediaEmptyState
          body="This food entry could not be loaded for editing."
          title="Entry not found"
        />
      </MediaScreenScrollView>
    )
  }

  return (
    <MediaScreenScrollView
      style={{ backgroundColor: PlatformColor("systemGroupedBackground") }}
      contentContainerStyle={{ paddingBottom: 40, gap: 16 }}
      keyboardDismissMode="interactive"
    >
      <FoodEditorCoreSection
        form={form}
        mode={mode}
        nameFocused={nameFocused}
        onDateChange={handleDateChange}
        onNameBlur={() => {
          setTimeout(() => {
            setNameFocused(false)
          }, 120)
        }}
        onNameFocus={() => setNameFocused(true)}
        onSelectSuggestion={handleSelectSuggestion}
        onToggleDatePicker={() => setShowDatePicker((current) => !current)}
        onUpdate={updateForm}
        showDatePicker={showDatePicker}
        suggestions={suggestions}
        suggestionsLoading={suggestionsLoading}
        templateEntryId={templateEntryId}
        visitedDate={visitedDate}
      />
      <FoodEditorPlaceSection categoryOptions={categoryOptions} form={form} onUpdate={updateForm} />
      <FoodEditorRatingsSection form={form} onUpdate={updateForm} />
      <FoodEditorClassificationSection cuisineOptions={cuisineOptions} form={form} onUpdate={updateForm} />
      <FoodEditorItemsSection
        form={form}
        itemCategoryOptions={itemCategoryOptions}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onUpdate={updateForm}
        onUpdateItem={updateItem}
      />
      <FoodEditorNotesSection form={form} onUpdate={updateForm} />
      <FoodEditorFooterSection
        dateLabel={formatReadableDate(form.visitDate)}
        mode={mode}
        onCancel={() => router.back()}
        onSave={() => {
          void handleSave()
        }}
        saveLabel={saveLabel}
        saving={saving}
      />
    </MediaScreenScrollView>
  )
}
