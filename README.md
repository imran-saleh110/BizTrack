# BizTrack

**Simple accounting. Clearer decisions.**

BizTrack is an AI-assisted business accounting web app that keeps the current state of a small business in one place and pairs it with an AI assistant that understands that state to support everyday decisions.

## Team Members

| ID | Name | Role |
|---|---|---|
| 00724105101071 | Imran Saleh | Lead |
| 00724105101058 | MD Tahsin Haque | Back-end Developer |
| 00724105101063 | Khalif Nowfel Solaiman | Front-end Developer |


## Project Overview

### Project Title

**BizTrack:** An AI-Assisted Business Accounting Web App

### Objective

Many new retail entrepreneurs manage their finances without an accounting background and struggle to see where their business actually stands. BizTrack uses a shared double-entry financial foundation behind plain everyday actions to answer five core questions:

1. How much money do I have?
2. Am I actually making money?
3. What does my business own and owe?
4. Can I afford what comes next?
5. What should I do next?

### Target Audience

**New entrepreneurs** running small retail businesses, often with no accounting background.

### Project Category

- **Small Business & Financial Management Systems:** helps small retail owners track daily finances, generate standard reports, and make informed decisions.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React (client-side rendering) |
| Backend | Laravel (REST, JSON) |
| Database | PostgreSQL |
| AI | LLM API, called only from Laravel *(provider undecided)* |


## UI Design

Mock UI: [BizTrack UI Mockup](https://aistudio.google.com/apps/ca9ff06d-43b8-4b58-ab68-9b105240b7e7?showAssistant=true&showPreview=true&fullscreenApplet=true)

Built with **shadcn/ui** in light mode using the **Roboto** font. Navigation uses a left sidebar (**Dashboard, Income, Expenses, Invoices, Bills, Cash & Bank, Reports, AI Assistant**) with stat cards, simple tables, status badges, and shadcn-style charts designed to be understood without accounting knowledge.

## Project Features

### 1. Exclusive Features

- **AI Assistant Chat:** answers questions and supports decisions using the business's live backend-computed figures.
- **Financial Health Overview:** summarizes financial position and flags dues, losses, and risks.
- **Cash Flow Forecasting:** projects upcoming cash from expected receipts and payments while stating assumptions.
- **Expense Analysis & Performance Trends:** breaks down category shares and explains month-to-month changes supported by the records.
- **Proactive Alerts:** highlights overdue invoices/bills, upcoming due dates, and low projected cash with clear reasons and next steps.

> **AI Guardrails:** The backend calculates all figures; the model only explains them. It is read-only, never invents numbers, keeps profit separate from cash, uses plain language, presents advice as decision support, and only receives the requesting user's relevant data.

### 2. Access and Accounting Rules

- **Double-Entry Foundation:** every transaction creates a balanced journal entry (`debits = credits`) across `asset`, `liability`, `equity`, `income`, and `expense` accounts, keeping `Assets = Liabilities + Equity`.
- **Plain-Action Entry:** users record everyday actions (e.g., cash sale, credit invoice, bill paid), and the system posts the underlying journal entries (moving stock cost from Inventory to Cost of goods sold on sale).
- **Accurate Currency & Integrity:** BDT (`৳`) stored as `NUMERIC(14,2)` or integer paisa (no floating point); reports are derived from the ledger, never hand-edited. Posted entries are never edited or deleted — corrections use reversing entries.

### 3. Core Features

- **Income tracking:** add, view, and manage sales and other income with date, source, method, and amount.
- **Expense tracking:** record spending with date, description, category, and amount.
- **Invoice management:** create customer invoices with due dates and statuses (`Due`, `Paid`, `Overdue`).
- **Bill management:** record supplier bills with due dates and payment statuses.
- **Cash and bank accounts:** track balances across cash, bank, and mobile wallets.
- **Financial dashboard:** overview of cash, profit, receivables, payables, income vs. expenses, and expense breakdown.
- **Basic reports:** Profit & Loss, Balance Sheet, and Cash Flow for a chosen period.

### 4. CRUD Operations

| Data | Create | Read | Update | Delete |
|---|---|---|---|---|
| Accounts | User | User (own) | — | — |
| Transactions | User | User (own) | Reversing entry | — |
| Dashboard & Reports | Derived | User (own) | — | — |
| AI Insights & Chat | — | User (own, read-only) | — | — |

### 5. API Endpoints

All endpoints are prefixed with `/api`.

**Authentication**

```http
POST   /register
POST   /login
```

**Accounts and Transactions**

```http
GET    /accounts
POST   /accounts
GET    /transactions
POST   /transactions
POST   /transactions/{id}/reverse
```

**Invoices and Bills**

```http
GET    /invoices
POST   /invoices
POST   /invoices/{id}/payments
GET    /bills
POST   /bills
POST   /bills/{id}/payments
```

**Dashboard, Reports and AI**

```http
GET    /dashboard
GET    /reports/{type}
GET    /ai/insights
POST   /ai/chat
```

## Milestones

### Milestone 1: Foundation and Ledger

- Implement authentication and per-user data isolation
- Set up the chart of accounts and double-entry ledger
- Build income and expense tracking

### Milestone 2: Operations and Reporting

- Add invoices, bills, and payment recording
- Build cash and bank account tracking
- Create the financial dashboard and P&L, Balance Sheet, and Cash Flow reports

### Milestone 3: AI, Testing and Polish

- Integrate LLM-backed AI insights, chat, forecasts, and alerts
- Validate backend inputs and write tests for accounting balance rules
- Handle loading, empty, and error states across the UI

## Open Questions

- Which LLM provider will be used?
- Is inventory tracked item by item, or only as a value?
- Is VAT/tax support needed?
- One user per business, or staff accounts too?
