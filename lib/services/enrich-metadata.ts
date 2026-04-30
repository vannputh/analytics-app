// Shared metadata enrichment helper for AI agent create actions.
// Fetches poster, genre, rating, year, plot, IMDb ID, etc. from TMDB/OMDB
// and returns a normalized metadata object. Never throws — returns null
// fields for anything it cannot resolve.

import {
  fetchTMDBMovie,
  fetchTMDBTV,
  searchTMDB,
  formatRuntime,
  getTMDBPosterUrl,
  type TMDBMovieResponse,
  type TMDBTVResponse,
} from "./tmdb"
import {
  fetchOMDBByTitle,
  searchOMDB,
  findBestOMDBMatch,
  mapOMDBType,
  type OMDBResponse,
} from "./omdb"
import { normalizeLanguage } from "@analytics/domain"

export interface EnrichedMetadata {
  title: string | null
  poster_url: string | null
  genre: string[] | null
  language: string | null
  average_rating: number | null
  length: string | null
  type: string | null
  episodes: number | null
  season: string | null
  year: string | null
  plot: string | null
  imdb_id: string | null
}

interface EnrichOptions {
  title: string
  /** "Movie" or "TV Show" — used to guide the TMDB search type */
  medium?: string | null
  year?: string | null
  season?: string | null
}

/**
 * Fetch metadata from TMDB (primary) and OMDB (fallback) for a title.
 *
 * Returns a flat metadata object.  All fields default to `null` when the
 * providers cannot resolve them.  The function never throws — provider
 * errors are caught and logged so callers can degrade gracefully.
 */
export async function enrichMediaMetadata(
  options: EnrichOptions,
): Promise<EnrichedMetadata> {
  const result: EnrichedMetadata = {
    title: null,
    poster_url: null,
    genre: null,
    language: null,
    average_rating: null,
    length: null,
    type: null,
    episodes: null,
    season: null,
    year: null,
    plot: null,
    imdb_id: null,
  }

  const tmdbApiKey = process.env.TMDB_API_KEY
  const omdbApiKey = process.env.OMDB_API_KEY

  if (!tmdbApiKey && !omdbApiKey) {
    return result
  }

  const searchType = mediumToSearchType(options.medium)

  let tmdbMovieData: TMDBMovieResponse | null = null
  let tmdbTVData: TMDBTVResponse | null = null
  let omdbData: OMDBResponse | null = null

  // --- TMDB ---
  if (tmdbApiKey) {
    try {
      const tmdbId = await searchTMDB(
        options.title,
        tmdbApiKey,
        searchType ?? undefined,
        options.year ?? undefined,
      )

      if (tmdbId?.movieId) {
        tmdbMovieData = await fetchTMDBMovie(tmdbId.movieId, tmdbApiKey)
      } else if (tmdbId?.tvId) {
        tmdbTVData = await fetchTMDBTV(tmdbId.tvId, tmdbApiKey)
      }
    } catch (error) {
      console.error(`TMDB enrichment failed for "${options.title}":`, error)
    }
  }

  // --- OMDB (fallback) ---
  if (omdbApiKey && !tmdbMovieData && !tmdbTVData) {
    try {
      const omdbOptions = {
        type: searchType === "movie" || searchType === "series" ? searchType : undefined,
        year: options.year ?? undefined,
      }

      omdbData = await fetchOMDBByTitle(options.title, omdbApiKey, omdbOptions)

      if (!omdbData || omdbData.Response === "False") {
        const searchResults = await searchOMDB(options.title, omdbApiKey, omdbOptions.type)
        if (searchResults.length > 0) {
          const bestMatch = findBestOMDBMatch(options.title, searchResults, omdbOptions.type)
          if (bestMatch) {
            omdbData = await fetchOMDBByTitle(bestMatch.Title, omdbApiKey, omdbOptions)
          }
        }
      }

      if (omdbData?.Response === "False") {
        omdbData = null
      }
    } catch (error) {
      console.error(`OMDB enrichment failed for "${options.title}":`, error)
    }
  }

  // --- Map provider data into result ---

  if (tmdbMovieData) {
    result.title = tmdbMovieData.title
    result.year = tmdbMovieData.release_date?.substring(0, 4) ?? null
    result.plot = tmdbMovieData.overview ?? null
    result.average_rating = tmdbMovieData.vote_average
      ? parseFloat(tmdbMovieData.vote_average.toFixed(1))
      : null
    result.genre = tmdbMovieData.genres?.map((g) => g.name) ?? null
    result.language = tmdbMovieData.spoken_languages?.length
      ? normalizeLanguage(
          tmdbMovieData.spoken_languages.map((l) => l.name || l.iso_639_1 || ""),
        ).join(", ")
      : null
    result.imdb_id = tmdbMovieData.imdb_id ?? null
    result.length = tmdbMovieData.runtime ? formatRuntime(tmdbMovieData.runtime) : null
    result.type = "Movie"
    result.poster_url = getTMDBPosterUrl(tmdbMovieData.poster_path)
  } else if (tmdbTVData) {
    result.title = tmdbTVData.name
    result.year = tmdbTVData.first_air_date?.substring(0, 4) ?? null
    result.plot = tmdbTVData.overview ?? null
    result.average_rating = tmdbTVData.vote_average
      ? parseFloat(tmdbTVData.vote_average.toFixed(1))
      : null
    result.genre = tmdbTVData.genres?.map((g) => g.name) ?? null
    result.language = tmdbTVData.spoken_languages?.length
      ? normalizeLanguage(
          tmdbTVData.spoken_languages.map((l) => l.name || l.iso_639_1 || ""),
        ).join(", ")
      : null
    result.imdb_id = tmdbTVData.external_ids?.imdb_id ?? null
    result.type = "TV Show"
    result.poster_url = getTMDBPosterUrl(tmdbTVData.poster_path)

    // Episode / season info
    const episodeCount = tmdbTVData.number_of_episodes ?? null
    let seasonInfo: string | null = null
    let totalRuntime: string | null = null

    if (tmdbTVData.number_of_seasons) {
      seasonInfo =
        tmdbTVData.number_of_seasons === 1
          ? "1 season"
          : `${tmdbTVData.number_of_seasons} seasons`
    }

    if (episodeCount && tmdbTVData.episode_run_time?.length) {
      const avg =
        tmdbTVData.episode_run_time[0] ||
        Math.round(
          tmdbTVData.episode_run_time.reduce((a, b) => a + b, 0) /
            tmdbTVData.episode_run_time.length,
        )
      totalRuntime = formatRuntime(episodeCount * avg)
    }

    let seasonEpisodes: number | null = null
    let seasonNumber: string | null = null
    let seasonTotalLength: string | null = null

    if (options.season) {
      const seasonMatch = options.season.match(/\d+/)
      const seasonNum = seasonMatch ? seasonMatch[0] : options.season
      seasonNumber = `Season ${seasonNum}`

      if (tmdbTVData.seasons) {
        const seasonData = tmdbTVData.seasons.find(
          (s) => s.season_number === parseInt(seasonNum),
        )
        if (seasonData) {
          seasonEpisodes = seasonData.episode_count
          if (seasonEpisodes && tmdbTVData.episode_run_time?.length) {
            const avg =
              tmdbTVData.episode_run_time[0] ||
              Math.round(
                tmdbTVData.episode_run_time.reduce((a, b) => a + b, 0) /
                  tmdbTVData.episode_run_time.length,
              )
            seasonTotalLength = formatRuntime(seasonEpisodes * avg)
          }
        }
      }
    }

    result.episodes = seasonEpisodes ?? episodeCount
    result.season = seasonNumber ?? seasonInfo
    result.length = seasonTotalLength ?? totalRuntime
  } else if (omdbData) {
    result.title = omdbData.Title ?? null
    result.year = omdbData.Year ?? null
    result.plot = omdbData.Plot ?? null
    result.average_rating =
      omdbData.imdbRating && omdbData.imdbRating !== "N/A"
        ? parseFloat(omdbData.imdbRating)
        : null
    result.genre =
      omdbData.Genre && omdbData.Genre !== "N/A"
        ? omdbData.Genre.split(",").map((g) => g.trim())
        : null
    result.language =
      omdbData.Language && omdbData.Language !== "N/A"
        ? normalizeLanguage(omdbData.Language).join(", ")
        : null
    result.imdb_id =
      omdbData.imdbID && omdbData.imdbID !== "N/A" ? omdbData.imdbID : null
    result.type = mapOMDBType(omdbData.Type)
    result.poster_url =
      omdbData.Poster && omdbData.Poster !== "N/A" ? omdbData.Poster : null
    result.length =
      omdbData.Runtime && omdbData.Runtime !== "N/A" ? omdbData.Runtime : null
  }

  return result
}

/**
 * Merge fetched metadata into action data.
 * AI-provided (non-null/undefined) fields take precedence.
 */
export function mergeMetadataIntoActionData(
  actionData: Record<string, unknown>,
  metadata: EnrichedMetadata,
): Record<string, unknown> {
  const merged = { ...actionData }

  for (const [key, value] of Object.entries(metadata)) {
    if (value == null) continue
    // Only fill in fields that the AI did not already provide
    if (merged[key] == null) {
      merged[key] = value
    }
  }

  // Map the metadata `type` field to `medium` if the AI didn't set medium
  // (metadata.type is "Movie" / "TV Show" which corresponds to the medium column)
  if (merged.medium == null && metadata.type != null) {
    merged.medium = metadata.type
  }

  return merged
}

function mediumToSearchType(medium: string | null | undefined): string | null {
  if (!medium) return null
  const lower = medium.toLowerCase()
  if (lower === "movie") return "movie"
  if (lower === "tv show" || lower === "series") return "series"
  return null
}
