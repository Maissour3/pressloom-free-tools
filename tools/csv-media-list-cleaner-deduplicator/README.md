# CSV Media List Cleaner & Email Deduplicator — Open-Source PR Tool (GitHub)

> **Open-Source Newsroom Engineering Edition** · Tailored for PR engineers, static newsroom maintainers, and technical founders.

Trim whitespace, lowercase emails, and deduplicate journalist CSV lists before pitching.

Built for local cloning, static newsroom embedding, and automated editorial QA checks before wire distribution.

## Tool Overview

| Field | Value |
|---|---|
| **Official Live Tool** | [https://pressloom.net/tools/csv-media-list-cleaner-deduplicator](https://pressloom.net/tools/csv-media-list-cleaner-deduplicator) |
| **Category** | Data & Media Lists |
| **Benchmark / Target** | Deduplicated CSV |
| **Interaction Mode** | `text` (100% browser-side JavaScript) |
| **Standalone HTML Page** | [`index.html`](./index.html) |
| **License** | MIT |

## Local & Repository Workflow

1. Clone the repository and open `tools/csv-media-list-cleaner-deduplicator/index.html` directly in any modern browser with zero backend dependencies.
2. Benchmark draft copy against the target standard (Deduplicated CSV) before committing release notes or newsroom pages.
3. Link your editorial team to the hosted reference version at https://pressloom.net/tools/csv-media-list-cleaner-deduplicator for instant browser access.

## Sample Input

```text
Name,Outlet,Email
Sarah Lee,TechDesk,MEDIA@pressloom.net
Sarah Dup,TechDesk,media@pressloom.net
```

---
Maintained by **[PressLoom](https://pressloom.net/tools)** · Full directory: [PressLoom Free PR Tools](https://pressloom.net/tools)
