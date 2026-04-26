# Authentication and Authorization Flow

Detailed sequence diagram showing the OTP-based authentication flow, including signup (request access), login, session restoration, and approval gating.

```mermaid
sequenceDiagram
    participant User as User
    participant App as Expo App
    participant AuthProvider as AuthProvider
    participant CheckAPI as /api/auth/check-user
    participant Supabase as Supabase Auth
    participant ProfileRepo as UserProfileRepository
    participant DB as Supabase Postgres

    Note over User, DB: App Startup — Session Restore

    App->>AuthProvider: Initialize
    AuthProvider->>Supabase: getSession()
    alt Has existing session
        Supabase-->>AuthProvider: session
        AuthProvider->>ProfileRepo: getCurrentProfile(userId)
        ProfileRepo->>DB: SELECT FROM user_profiles
        DB-->>ProfileRepo: profile row
        ProfileRepo-->>AuthProvider: profile
        alt Profile status = approved
            AuthProvider-->>App: initialized=true, isApproved=true
            App->>User: Redirect → /media (Tabs)
        else Profile pending/rejected/missing
            AuthProvider->>Supabase: signOut()
            AuthProvider-->>App: blocked notice
            App->>User: Redirect → /login
        end
    else No session
        Supabase-->>AuthProvider: null
        AuthProvider-->>App: initialized=true, signed_out
        App->>User: Redirect → /login
    end

    Note over User, DB: Login Flow (OTP)

    User->>App: Enter email, tap Login
    App->>AuthProvider: requestOtp(email, "login")
    AuthProvider->>CheckAPI: POST {email}
    CheckAPI->>DB: Check user_profiles
    DB-->>CheckAPI: exists, approved status
    CheckAPI-->>AuthProvider: {exists: true, approved: true}
    AuthProvider->>Supabase: signInWithOtp({email})
    Supabase-->>User: Email with OTP code
    User->>App: Enter OTP code
    App->>AuthProvider: verifyOtp(email, code, "login")
    AuthProvider->>Supabase: verifyOtp({email, token})
    Supabase-->>AuthProvider: session
    AuthProvider->>ProfileRepo: getCurrentProfile(userId)
    ProfileRepo-->>AuthProvider: approved profile
    AuthProvider-->>App: approved, session set
    App->>User: Redirect → /media

    Note over User, DB: Signup Flow (Request Access)

    User->>App: Enter email, tap Request Access
    App->>AuthProvider: requestOtp(email, "signup")
    AuthProvider->>CheckAPI: POST {email}
    CheckAPI-->>AuthProvider: {exists: false}
    AuthProvider->>Supabase: signInWithOtp({email, shouldCreateUser: true})
    Supabase-->>User: Email with OTP code
    User->>App: Enter OTP code
    App->>AuthProvider: verifyOtp(email, code, "signup")
    AuthProvider->>Supabase: verifyOtp({email, token})
    Supabase-->>AuthProvider: session
    AuthProvider->>Supabase: getUser()
    Supabase-->>AuthProvider: user record
    AuthProvider->>ProfileRepo: createPendingProfile({userId, email})
    ProfileRepo->>DB: INSERT user_profiles (status=pending)
    AuthProvider->>Supabase: signOut()
    AuthProvider-->>App: pending notice
    App->>User: "Request submitted, awaiting approval"
```
