# Application Route and Interaction Flow

Navigation hierarchy and screen flow for the Expo native application, including auth gating and tab structure.

```mermaid
flowchart TB
    AppEntry["App Entry<br/>(index.tsx)"]
    
    AppEntry -->|"Not initialized"| Startup["AuthStartupScreen<br/>Loading spinner"]
    AppEntry -->|"Configuration error"| ConfigError["AuthStartupScreen<br/>Setup required"]
    AppEntry -->|"Not approved"| LoginRedirect["Redirect → /login"]
    AppEntry -->|"Approved"| TabRedirect["Redirect → /media"]

    LoginRedirect --> AuthStack

    subgraph AuthStack ["(auth) Stack"]
        LoginScreen["Login Screen<br/>OTP Email Entry"]
        LoginScreen -->|"Request OTP"| OTPEntry["OTP Verification"]
        LoginScreen -->|"Request Access"| SignupFlow["Signup Flow"]
        OTPEntry -->|"Verify success"| SessionRestore["Session Restore"]
        SignupFlow -->|"Pending approval"| PendingNotice["Pending Notice"]
        SessionRestore -->|"Profile approved"| TabRedirect
        SessionRestore -->|"Not approved"| BlockedNotice["Blocked Notice"]
    end

    TabRedirect --> Tabs

    subgraph Tabs ["(tabs) — NativeTabs"]
        direction TB
        
        subgraph MediaTab ["📋 Diary Tab"]
            MediaIndex["Media Diary Screen<br/>Watching Strip<br/>Area Switcher"]
            MediaIndex --> MediaDetail["Entry Detail Screen"]
            MediaIndex --> MediaAdd["Add Entry Sheet"]
            MediaIndex --> MediaFilters["Filter Sheet"]
            MediaIndex --> WatchThis["Watch This Screen"]
            MediaIndex --> DisplayPrefs["Display Preferences"]
            MediaDetail --> MediaEdit["Edit Entry Sheet"]
            MediaFilters --> FilterGroup["Filter Group Screen"]
        end

        subgraph InsightsTab ["📊 Insights Tab"]
            InsightsIndex["Media Analytics Screen<br/>KPI Grid<br/>Monthly Bars<br/>Breakdowns"]
            InsightsIndex --> AnalyticsFilters["Analytics Filter Screen"]
            AnalyticsFilters --> AnalyticsFilterGroup["Filter Group Screen"]
        end

        subgraph ProfileTab ["👤 Profile Tab"]
            ProfileIndex["Profile Screen<br/>Overview Card<br/>Actions Section"]
            ProfileIndex -->|"Sign Out"| LoginRedirect
        end

        subgraph SearchTab ["🔍 Search Tab"]
            SearchIndex["Media Search Screen<br/>Native Header Search"]
        end
    end

    style AppEntry fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style Startup fill:#333,stroke:#999,color:#ccc
    style ConfigError fill:#333,stroke:#999,color:#ccc
    style AuthStack fill:#2d2d44,stroke:#e0e0e0,color:#fff
    style Tabs fill:#1a1a2e,stroke:#e0e0e0,color:#fff
    style MediaTab fill:#2d2d44,stroke:#aaa,color:#fff
    style InsightsTab fill:#2d2d44,stroke:#aaa,color:#fff
    style ProfileTab fill:#2d2d44,stroke:#aaa,color:#fff
    style SearchTab fill:#2d2d44,stroke:#aaa,color:#fff
```
