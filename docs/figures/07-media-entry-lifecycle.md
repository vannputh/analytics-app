# Media Entry Lifecycle

State machine showing all possible media entry statuses and transitions.

```mermaid
stateDiagram-v2
    [*] --> planned : Add as planned
    [*] --> watching : Add as watching
    [*] --> watched : Add as watched

    planned --> watching : Start watching
    planned --> watched : Mark watched
    planned --> dropped : Drop

    watching --> watched : Finish (manual or auto)
    watching --> on_hold : Put on hold
    watching --> dropped : Drop

    on_hold --> watching : Restart (resets start_date)
    on_hold --> dropped : Drop
    on_hold --> watched : Mark watched

    dropped --> watching : Restart (resets start_date)
    dropped --> planned : Re-plan

    watched --> watching : Re-watch (new start_date)
```

## Auto-Behaviors

- **Set finish_date** → status auto-becomes "watched"
- **episodes_watched >= episodes** → auto-complete to "watched"
- **Each episode change** → `last_watched_at` updated
- **Every status change** → `media_status_history` record created
- **time_taken** = `finish_date - start_date + 1 day` (computed)
