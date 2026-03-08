import type {
  AnalyticsSupabaseClient,
} from "../supabase/client"
import type {
  FoodEntry,
  FoodEntryInsert,
  FoodEntryUpdate,
} from "@analytics/domain"

export interface FoodEntryFilters {
  dateFrom?: string | null
  dateTo?: string | null
  categories?: string[]
  cuisineTypes?: string[]
  itemCategories?: string[]
  priceLevels?: string[]
  diningTypes?: string[]
  city?: string
  minRating?: number | null
  wouldReturn?: boolean | null
  search?: string
  includeImages?: boolean
}

function applyFoodFilters(query: any, filters?: FoodEntryFilters) {
  let current = query

  if (!filters) {
    return current
  }

  if (filters.dateFrom) {
    current = current.gte("visit_date", filters.dateFrom)
  }

  if (filters.dateTo) {
    current = current.lte("visit_date", filters.dateTo)
  }

  if (filters.categories?.length) {
    current = current.in("category", filters.categories)
  }

  if (filters.cuisineTypes?.length) {
    current = current.overlaps("cuisine_type", filters.cuisineTypes)
  }

  if (filters.priceLevels?.length) {
    current = current.in("price_level", filters.priceLevels)
  }

  if (filters.diningTypes?.length) {
    current = current.in("dining_type", filters.diningTypes)
  }

  if (filters.wouldReturn !== undefined && filters.wouldReturn !== null) {
    current = current.eq("would_return", filters.wouldReturn)
  }

  if (filters.city) {
    current = current.eq("city", filters.city)
  }

  if (filters.minRating) {
    current = current.gte("overall_rating", filters.minRating)
  }

  if (filters.search) {
    const escaped = filters.search.replace(/"/g, '""')
    const pattern = `"%${escaped}%"`
    current = current.or(`name.ilike.${pattern},branch.ilike.${pattern}`)
  }

  return current
}

export function createFoodRepository(client: AnalyticsSupabaseClient) {
  return {
    async getEntries(filters?: FoodEntryFilters): Promise<FoodEntry[]> {
      let selectQuery = "*"

      if (filters?.includeImages) {
        selectQuery = `
          *,
          food_entry_images (
            image_url,
            is_primary
          )
        `
      }

      let query = ((client
        .from("food_entries" as any) as any)
        .select(selectQuery)
        .order("visit_date", { ascending: false }))

      query = applyFoodFilters(query, filters)

      const { data, error } = await query

      if (error) {
        throw new Error(error.message)
      }

      return ((data ?? []) as any[]).map((entry) => {
        if (!filters?.includeImages) {
          return entry as FoodEntry
        }

        const primaryImage =
          entry.food_entry_images?.find((image: { is_primary?: boolean }) => image.is_primary) ??
          entry.food_entry_images?.[0]

        const { food_entry_images, ...rest } = entry
        return {
          ...rest,
          primary_image_url: primaryImage?.image_url ?? null,
        } as FoodEntry
      })
    },

    async createEntry(input: FoodEntryInsert): Promise<FoodEntry> {
      const { data, error } = await ((client
        .from("food_entries" as any) as any)
        .insert(input)
        .select()
        .single())

      if (error) {
        throw new Error(error.message)
      }

      return data as unknown as FoodEntry
    },

    async updateEntry(id: string, input: FoodEntryUpdate): Promise<FoodEntry> {
      const { data, error } = await ((client
        .from("food_entries" as any) as any)
        .update(input)
        .eq("id", id)
        .select()
        .single())

      if (error) {
        throw new Error(error.message)
      }

      return data as unknown as FoodEntry
    },

    async deleteEntry(id: string): Promise<void> {
      const { error } = await ((client.from("food_entries" as any) as any).delete().eq("id", id))

      if (error) {
        throw new Error(error.message)
      }
    },
  }
}
