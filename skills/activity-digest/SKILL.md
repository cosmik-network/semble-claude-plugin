---
name: semble-activity-digest
description: Summarize what's happening on Semble — synthesize the global and following feeds, notifications, and recent collection activity into a digest, then suggest concrete follow-up actions (connections to make, people to follow, cards to save). Activate when the user asks "what's happening on Semble", "catch me up", "any updates", "what did I miss", or wants a digest of their feeds and notifications.
---

# Semble Activity Digest

Turn raw feed and notification data into a concise, useful digest plus suggested actions. Read `semble-getting-started` first if you haven't. Decide scope from the user's ask — a quick "anything new?" is lighter than a "catch me up on the week".

## Gather

Pull from the relevant sources in parallel where you can:

1. **Notifications** — `get_unread_notification_count` first (cheap; tells you if there's anything). Then `get_notifications` (use `unreadOnly: true` for "what's new"). Types include `USER_ADDED_YOUR_CARD`, `SUBSCRIBED_USER_ADDED_CARD`, `USER_FOLLOWED_YOU`. These are the most personal and usually lead the digest.
2. **Following feed** — `get_following_feed`: activity from people the user follows. Activities are `CARD_COLLECTED` or `CONNECTION_CREATED`. This is the signal-rich feed.
3. **Global feed** — `get_global_feed`: broader network activity, for discovery beyond their circle. Include a modest slice; don't let it drown the personal items. Filter by `urlType` or `source` if the user has a focus.
4. **Optional deeper context** — if a collection or URL keeps recurring in the feeds, pull `get_collection` or `get_card_network_context` to explain _why_ it's active.

Page back far enough to cover the window the user asked about (use `beforeActivityId` as a cursor for feeds). If you cap the window, say so — don't imply completeness you didn't check.

## Synthesize

Don't replay the raw list. Cluster and interpret:

- **Lead with the personal** — notifications that need or reward a response (someone saved your card, followed you, a subscribed user posted).
- **Group by theme, not by timestamp** — "three people in your network engaged with AI-safety papers", "your collection _X_ got two new contributions" reads better than a reverse-chronological dump.
- **Surface convergence** — the same URL, collection, or person recurring across feeds is the story. Call it out.
- **Note who's active** — curators (in-network or not) who are producing good material right now.
- **Keep it scannable** — short sections, concrete names and IDs, no filler. Length should match how much actually happened.

## Suggested actions

Close with specific, grouped, ready-on-confirmation suggestions drawn from the digest:

- **Respond** — reciprocate a follow, thank/subscribe to someone who added your card, mark notifications read (`mark_notifications_read` / `mark_all_notifications_read`).
- **Connect** — the highest-value move: when the feed shows two related items (e.g. a new card that `SUPPORTS` or `OPPOSES` something the user already has), propose the typed connection with direction and type stated.
- **Save** — feed URLs worth adding to the user's library; suggest the collection, check `get_library_status` first, and pass `viaCardId` for attribution to where you saw it.
- **Follow / Subscribe** — recurring active curators or lively collections worth tracking; make the follow-vs-subscribe call for them.

State each action concretely enough to execute, but don't execute — confirm first. The digest is the read; the actions are the offer.
