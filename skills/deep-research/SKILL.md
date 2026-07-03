---
name: semble-deep-research
description: Multi-step research over the Semble network — run several complementary searches, crawl mutual collections and typed connections, evaluate results, track curators and collections worth following, and end with concrete suggested actions. Activate when the user asks to research, deeply explore, or map a topic in Semble, or wants to know "what's on Semble about X" beyond a single lookup.
---

# Deep Research on Semble

A single search rarely answers a real research question. This skill is a strategy for iterative, judgment-driven exploration of the Semble graph — _you_ decide the depth and branching per query; the steps below are a default, not a script to run blindly. Read `semble-getting-started` first if you haven't.

## The loop

Work in rounds. After each round, decide whether you have enough or should branch further.

### 1. Cast a wide first net

Run **complementary** searches, not one — they surface different things:

- `search_network` (keyword) — exact-term matches across everyone's cards.
- `semantic_search` (natural language) — conceptually related content the keywords miss. Start with a low/no `threshold`; tighten only if results are noisy.
- `search_collections` — someone may have already curated this topic. A strong collection is often the best single find.
- `search_accounts` — is there a person who _is_ the topic? Their library and connections become seeds.

Dedupe across these by URL/card ID. Note the overlap — a URL surfaced by several searches is a strong signal.

### 2. Deepen on the strongest hits

For the most promising URLs, get the full picture with `get_card_network_context` (metadata + stats + savers + collections + notes + connections in one call). From each, extract branch points:

- **Connections** → follow typed edges with `get_url_connections`. An `EXPLAINER` or `SUPPORTS` edge points to the next thing worth reading. Respect direction (`forward`/`backward`/`both`).
- **Collections** → open promising ones with `get_collection`; a good collection yields a whole cluster of vetted cards at once.
- **Savers & note-writers** → the people repeatedly appearing around good content are curators worth tracking.
- **Similarity** → `find_similar_urls` on a keystone URL to pull in semantically adjacent material the graph doesn't yet link.

### 3. Crawl mutuals and clusters

Look for **convergence**, the highest-value signal in a graph:

- URLs that appear across multiple good collections.
- Users who both saved the keystone URLs _and_ curate relevant collections (`list_user_collections`, `list_contributed_collections`).
- Dense connection neighborhoods — a URL with many typed edges is a hub.
  Expand a round or two along these, then stop. Don't crawl exhaustively; crawl toward convergence.

### 4. Evaluate, don't just collect

As you go, judge results rather than dumping them:

- **Relevance** — does it actually address the question, or just share keywords?
- **Authority** — how many libraries saved it? Is it in curated collections? Do notes engage substantively?
- **Role in the graph** — is it a hub, a leaf, a contrarian (`OPPOSES` edges)? Contrarian nodes are often the most useful.
  Drop weak hits early so later rounds don't inherit noise.

## Track as you go

Keep a running tally across rounds (in your reasoning, surfaced in the final report):

- **Key findings** — the URLs/cards that actually answer the question, with why each matters and its evidence (save count, collections, notes).
- **Curators to follow/subscribe** — people who repeatedly surface good material. Note _why_ and whether follow (feed) or subscribe (notifications) fits.
- **Collections to follow** — curated clusters worth ongoing attention.
- **Open threads** — promising branches you didn't fully chase, so the user can direct a next round.

## Deliver: findings + suggested actions

End every research session with two parts.

**1. Synthesis.** A structured summary of what the network holds on the topic — the key findings, how they relate (agree/oppose/build-on), where the clusters and gaps are. Cite cards/collections/users by name and ID so the user (and you) can act on them.

**2. Suggested actions.** Concrete, specific, and grouped — each ready to execute _on confirmation_:

- **Save** — URLs found that aren't in the user's library yet (check with `get_library_status`); suggest which collection each belongs in, and pass `viaCardId` for attribution.
- **Connect** — typed connections the research revealed but that don't exist yet ("paper A `SUPPORTS` paper B", "this post `OPPOSES` that one"). Propose the type and direction explicitly.
- **Collect** — a new collection to hold the cluster you found, or existing cards to add to one.
- **Contribute** if any open collections were discovered along the way, suggest to the user that they contribute relevant URLs to them (this is the same as adding a card to a collection, just that the collection is someone else's).
- **Follow / Subscribe** — the curators and collections from your tally, with the follow-vs-subscribe choice made for them (does the user want to be notified about activity or just have it show up in a following feed?).

Never execute writes as part of research. Gather, synthesize, propose — then let the user pick. This division is deliberate: the traversal and the judgment are yours; the commitment is theirs.
