# VibeCRM — Mini-CRM for Sales Leads & Quotes

A lightweight CRM web application built for a Software Engineering lab assignment. It manages **Sales Leads** and demonstrates three Gang-of-Four design patterns that address common architectural issues found in SuiteCRM.

## Tech Stack

| Layer        | Technology              |
|-------------|-------------------------|
| Backend     | Node.js + Express       |
| Frontend    | Vanilla HTML/JS + Bootstrap 5 |
| Persistence | JSON file (`data/leads.json`) |

## Getting Started

```bash
npm install
npm start
# Open http://localhost:3000
```

## Folder Structure

```
VibeCRM/
├── index.js                        # Express server entry point
├── data/leads.json                 # JSON persistence
├── patterns/
│   ├── RecordFactory.js            # Creational: Factory Method
│   ├── LeadManagementFacade.js     # Structural: Facade
│   └── LeadScoringStrategy.js      # Behavioral: Strategy
├── routes/leads.js                 # REST API routes
├── public/
│   ├── index.html                  # Dashboard UI
│   ├── app.js                      # Frontend logic
│   └── style.css                   # Custom styles
└── README.md
```

---

## Patterns Applied

### 1. Creational — Factory Method (`patterns/RecordFactory.js`)

**Problem in SuiteCRM:** Record creation logic is scattered across modules. Each module (Leads, Contacts, Opportunities) duplicates instantiation, validation, and default-value logic, making the codebase fragile and hard to extend.

**Solution:** `RecordFactory.create(type, data)` is a single entry point for creating any CRM record. To add a new type (e.g., `Contact`), you only add a new class and one `case` — no existing code changes.

```js
const lead = RecordFactory.create('Lead', { name: 'Alice', email: 'alice@example.com' });
const opp  = RecordFactory.create('Opportunity', { name: 'Bob', email: 'bob@example.com', value: 5000 });
```

### 2. Structural — Facade (`patterns/LeadManagementFacade.js`)

**Problem in SuiteCRM:** Creating a lead involves multiple sub-operations — validation, persistence, and audit logging — spread across different modules with no clear orchestration layer.

**Solution:** `LeadManagementFacade` wraps validation, the Factory, JSON persistence, and console logging into simple high-level methods: `createLead()`, `deleteLead()`, `checkStatus()`, etc.

```js
const lead = LeadManagementFacade.createLead({ name: 'Alice', email: 'alice@example.com' });
// Internally: validate → Factory.create → write JSON → log
```

### 3. Behavioral — Strategy (`patterns/LeadScoringStrategy.js`)

**Problem in SuiteCRM:** Lead scoring uses deeply nested `if/else` blocks, making the logic hard to test, extend, or swap at runtime.

**Solution:** Each scoring algorithm is a separate class implementing `calculate(lead)`. A `ScoreCalculator` context delegates to whichever strategy is selected — no conditionals needed in the caller.

| Strategy     | Logic |
|-------------|-------|
| `FastTrackStrategy` | Aggressive scoring: base 50 + 30 (company) + 20 (phone). Max 100. |
| `StandardStrategy`  | Conservative: base 30 + 15 (company) + 10 (phone) + 15 (email) + 20 (recency ≤ 7 days). Max 100. |

```js
const calculator = new ScoreCalculator(strategies['FastTrack']);
const score = calculator.execute(lead); // e.g. 80
```

---

## API Endpoints

| Method | Endpoint                  | Description                    |
|--------|--------------------------|--------------------------------|
| GET    | `/api/leads`             | List all leads                 |
| POST   | `/api/leads`             | Create a new lead              |
| DELETE | `/api/leads/:id`         | Delete a lead                  |
| GET    | `/api/leads/:id/status`  | Check lead status              |
| POST   | `/api/leads/:id/score`   | Calculate score (body: `{ "strategy": "FastTrack" }`) |

---

## Testing

7 unit tests covering the Factory Method and Strategy patterns using **Jest**.

```bash
npm test
```

```
PASS tests/patterns.test.js
  RecordFactory (Factory Method)
    ✓ creates a Lead with correct fields
    ✓ creates an Opportunity with correct fields
    ✓ throws on unknown record type
  LeadScoringStrategy (Strategy Pattern)
    ✓ FastTrackStrategy scores a complete lead at 100
    ✓ FastTrackStrategy scores a minimal lead at 50
    ✓ StandardStrategy scores a complete recent lead at 90
    ✓ strategies are swappable at runtime

Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
```

**CI:** GitHub Actions runs these tests automatically on every push and pull request (see `.github/workflows/ci.yml`).

---

## Deployment

**Live URL:** _https://vibecrm.onrender.com_ ← replace after deploying

Deployed on [Render](https://render.com):

1. Push repo to GitHub
2. Go to [render.com](https://render.com) → **New +** → **Web Service**
3. Connect the `VibeCRM` GitHub repository
4. Set **Build Command** to `npm install` and **Start Command** to `npm start`
5. Choose the **Free** instance type and click **Create Web Service**
6. Once deployed, copy the generated URL and paste it above

---

## Git Workflow

1. **Main branch** — commit the project skeleton (`package.json`, `index.js`, `README.md`, empty `data/leads.json`).
2. **Feature branch** — `git checkout -b feature/crm-patterns`
3. Implement patterns and frontend with incremental commits:
   - `"Add Lead Factory (RecordFactory)"`
   - `"Implement Scoring Strategy"`
   - `"Add LeadManagement Facade"`
   - `"Connect Frontend to API"`
4. Push and open a Pull Request on GitHub.
