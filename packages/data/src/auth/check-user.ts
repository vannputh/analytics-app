import { createClient } from "@supabase/supabase-js"

import type { Database } from "@analytics/domain"

const AUTH_USERS_PAGE_SIZE = 200
const MAX_AUTH_USERS_PAGES = 100

export interface CheckUserApprovalInput {
  email: string
  serviceRoleKey: string
  supabaseUrl: string
}

export interface CheckUserApprovalResult {
  approved?: boolean
  exists: boolean
  status?: string
}

interface AuthUserSummary {
  email?: string | null
  id: string
}

interface AuthUserPage {
  users: AuthUserSummary[]
}

interface AuthUserLister {
  (params?: { page?: number; perPage?: number }): Promise<{
    data: AuthUserPage
    error: { message: string } | null
  }>
}

function normalizeEmail(email: string) {
  return email.toLowerCase().trim()
}

export async function findAuthUserByEmail(listUsers: AuthUserLister, email: string) {
  const normalizedEmail = normalizeEmail(email)

  for (let page = 1; page <= MAX_AUTH_USERS_PAGES; page += 1) {
    const { data, error } = await listUsers({
      page,
      perPage: AUTH_USERS_PAGE_SIZE,
    })

    if (error) {
      throw new Error(error.message)
    }

    const authUser = data.users.find((user) => normalizeEmail(user.email ?? "") === normalizedEmail)

    if (authUser) {
      return authUser
    }

    if (data.users.length < AUTH_USERS_PAGE_SIZE) {
      return null
    }
  }

  throw new Error("Auth user lookup exceeded the pagination limit.")
}

export async function checkUserApprovalByEmail({
  email,
  serviceRoleKey,
  supabaseUrl,
}: CheckUserApprovalInput): Promise<CheckUserApprovalResult> {
  const admin = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const authUser = await findAuthUserByEmail(admin.auth.admin.listUsers.bind(admin.auth.admin), email)

  if (!authUser) {
    return { exists: false }
  }

  const { data: profile, error: profileError } = await admin
    .from("user_profiles")
    .select("status")
    .eq("user_id", authUser.id)
    .single()

  if (profileError) {
    return {
      exists: true,
      approved: false,
      status: "unknown",
    }
  }

  return {
    exists: true,
    approved: profile?.status === "approved",
    status: profile?.status,
  }
}
