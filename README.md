# Advanced Digital Banking Management System

**Northstar** is an educational digital banking management system built with Next.js, TypeScript, MongoDB, and Mongoose. It provides separate Customer, Staff, and Admin workspaces for simulated account and transaction workflows.

This is a college/demo project. It is **not** a real bank, does not connect to payment networks, and must not be used for real customer information or real money.

**GitHub repository:** [Advanced Digital Banking Management System](https://github.com/khaled1267/Advanced-Digital-Banking-Management-System)

**Vercel Live Demo:** Not verified. No verified deployment URL is available in the project documentation. Deployment verification is pending.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Roles and Permissions](#roles-and-permissions)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Database Structure](#database-structure)
- [Security](#security)
- [Limitations and Verification Status](#limitations-and-verification-status)
- [Environment Variables](#environment-variables)
- [Local Installation](#local-installation)
- [Testing](#testing)
- [Demo Access](#demo-access)
- [Deployment](#deployment)

## Project Overview

The application uses the Next.js App Router for pages and API endpoints. MongoDB stores users, accounts, transactions, and workflow records. Mongoose defines the data models. Redux Toolkit and RTK Query manage client-side API data and cache updates.

Banking operations in this application are simulated. Financial actions are authorized and processed by server-side route handlers and operation modules; browser state is not the source of truth for account balances.

## Features

### Customer

- Customer registration, login, profile management, and customer dashboard.
- Savings, Current, and Business accounts.
- View owned accounts and transaction history.
- Initiate eligible customer-to-customer and own-account transfers.
- Set or change a six-digit Transaction PIN. PIN verification currently applies to the transfer API only.
- Submit deposit and withdrawal requests for review.
- Apply for loans, view loan status, and make supported repayments.
- View notifications and personal analytics.
- Download account statements in PDF or CSV format.
- View customer verification status and supported account transfer limits.

### Staff

- Register customers and assist with account setup.
- Review customer verification requests.
- Review deposit and withdrawal requests.
- Review transactions and record review notes.
- Flag suspicious transactions or requests for Admin review.
- Review loan applications and forward them through the loan workflow.

### Admin

- Manage users and bank accounts.
- Configure supported account transfer limits.
- Review customer verification and loan applications.
- Approve or reject loans and manage disbursement.
- Review deposits and withdrawals.
- Review and resolve suspicious customer or transaction flags.
- Block or unblock customers.
- Reverse eligible completed transfers.

### Platform

- Login, registration, and Transaction PIN rate limiting.
- Persistent login and registration limits use the MongoDB TTL-backed rate-limit collection. Registration is limited by normalized email and, when a trusted client IP is present, by IP. Registration fails closed if the database-backed limiter is unavailable.
- Server-checked authentication, role permissions, and account ownership.
- Session revocation on logout.
- Responsive dashboard navigation and layouts.
- Atomic operations for supported financial workflows.
- Transaction history and PDF/CSV statements.

## Roles and Permissions

All permissions are enforced by the server. A hidden or disabled button is not an authorization boundary.

| Capability | Customer | Staff | Admin |
|---|---|---|---|
| Use role dashboard | Own dashboard | Staff dashboard | Admin dashboard |
| View accounts | Own accounts | As needed for assigned duties | As allowed for administration |
| Submit deposits and withdrawals | Yes, for own accounts | No | Operational review |
| Review deposits and withdrawals | No | Yes | Yes |
| Make transfers | Eligible own accounts | No customer transfer workflow | No customer transfer workflow |
| Apply for or repay a loan | Own loan workflows | Review or forward applications | Approve, reject, and manage disbursement |
| Register or verify customers | No | Supported workflows | Supported Admin workflows |
| Manage customer risk status | No | Can flag activity for review | Mark suspicious, block, or unblock |
| Reverse a transfer | No | No | Eligible completed transfers only |
| Manage users and account limits | No | View assigned information | Yes |

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| UI | React and Tailwind CSS |
| Client state | Redux Toolkit |
| Server data and API cache | RTK Query |
| Database and ODM | MongoDB and Mongoose 9 |
| Request validation | Zod |
| Authentication | Signed JWT in an HTTP-only cookie |
| Password and Transaction PIN hashing | Argon2id |
| Charts | Recharts |
| PDF statements | PDFKit |
| Optional profile image storage | Cloudinary |
| Deployment target | Vercel |

## Architecture

~~~text
React pages and components
        |
        v
Redux Toolkit / RTK Query
        |
        v
Next.js Route Handlers
        |
        v
Authentication, role checks, and Zod validation
        |
        v
Server-side operation modules
        |
        v
Mongoose models and MongoDB
        |
        v
RTK Query cache updates
~~~

The client sends requests and displays results. The server authenticates the session, checks roles and ownership, validates input, applies financial rules, and writes supported financial changes. Transfer, deposit approval, withdrawal approval, loan disbursement, repayment, and reversal operations use MongoDB transactions where implemented. The MongoDB deployment must support transactions for those workflows.

## Database Structure

The Mongoose models under **src/models** describe the main data entities.

| Model | Purpose |
|---|---|
| User | Login identity, role, account status, profile, customer risk state, and Transaction PIN hash/attempt state |
| BankAccount | Customer ownership, account type, status, BDT balance, and optional transfer limits |
| Transaction | Financial event type, amount, fee field, status, and supported reversal references |
| Deposit and Withdrawal | Customer requests and their approval/rejection state |
| Loan | Application, review, decision, disbursement, and outstanding balance |
| LoanInstallment and LoanRepayment | Supported repayment schedule and repayment history |
| TransactionReview | Staff review status and history |
| SuspiciousTransactionFlag and CustomerRiskAction | Suspicious activity review and customer risk actions |
| LoginRateLimit and RevokedSession | Persistent login limits and revoked session fingerprints |
| Notification | Customer notifications, read state, and deduplication |

MongoDB collection names are based on the Mongoose model configuration. Do not infer a collection name from this logical table when writing database scripts.

## Security

- Passwords and Transaction PINs are hashed with Argon2id.
- JWT sessions use an HTTP-only cookie and are checked against the current database user and role.
- Inactive users and blocked customers are denied protected access.
- Logout stores a keyed fingerprint of the session token until its expiry; the raw JWT is not stored in the revocation record.
- Login rate-limit buckets are stored in MongoDB. Account/IP bucket keys are HMAC-hashed, and updates are atomic.
- Five incorrect Transaction PIN attempts in a 15-minute failure window activate a 15-minute cooldown. The shared PIN counter is applied to the transfer API, the only current API route that verifies a customer Transaction PIN.
- Account ownership, request validation, transfer limits, and balance checks are enforced on the server.
- Supported financial changes use MongoDB transactions and idempotency or unique-index protections where implemented.
- Secrets belong in protected environment settings, never in client code or committed files.

## Limitations and Verification Status

- **Password Recovery is postponed and not implemented.**
- **Transaction PIN verification currently applies to the transfer API only.**
- **Transaction reversal supports eligible completed transfers only.** The receiving account must still have enough funds, both accounts must be active BDT accounts, and the transfer must not already be reversed.
- **Transaction fees default to 0.00 BDT.** No fee policy is configured and the application does not charge or deduct transaction fees.
- **Database integration tests have not been executed.** The 22 database-backed tests were skipped with **RUN_DB_INTEGRATION_TESTS=false**.
- Passing automated tests does not prove that every MongoDB-backed financial workflow works in a deployed environment.
- No verified public sandbox accounts are currently documented. See [Demo Access](#demo-access).
- The source configures `https://advanced-digital-banking-management.vercel.app` as its production canonical host. The live deployment and the correspondence between that deployment and this checkout have not been independently verified.
- Cloudinary upload, replacement, and removal require Cloudinary environment variables and still need environment-level verification.
- Loan repayment schedules currently use principal only; no interest policy is configured.
- Suspicious activity is flagged for human review; the application does not claim to provide automated fraud detection.
- This educational project is not a production banking system and has not been independently certified.

## Environment Variables

Copy **.env.example** to **.env.local** for local development. The application requires **MONGODB_URI**, **MONGODB_DATABASE**, and a **JWT_SECRET** of at least 32 characters.

| Variable | Requirement | Purpose |
|---|---|---|
| **MONGODB_URI** | Required by application | MongoDB URI for the current environment. Keep the credential private. |
| **MONGODB_DATABASE** | Required by application | Database name selected by the application. |
| **JWT_SECRET** | Required by authentication | Private signing and HMAC secret; at least 32 characters. |
| **MONGODB_DEMO_URI** | Optional demo seed only | Separate, restricted MongoDB URI used only by the explicit demo seed script. It does not replace **MONGODB_URI** for application requests. |
| **MONGODB_DEMO_DATABASE** | Optional demo seed only | Dedicated isolated database name for the seed script; it must be **banking_management_demo**. |
| **DEMO_ADMIN_PASSWORD**, **DEMO_STAFF_PASSWORD**, **DEMO_CUSTOMER_PASSWORD** | Demo seed only | Separate private passwords (12-128 characters) for the three fictional demo users. Never commit or share these values publicly. |
| **DEMO_SEED_CONFIRMATION** | Demo seed only | Explicit confirmation required by the seed script. |
| **MONGODB_TEST_DATABASE** | Database tests only | Dedicated, disposable test database name. |
| **RUN_DB_INTEGRATION_TESTS** | Optional; default false | Set to true only when the test URI and selected database are isolated from demo and production data. |
| **LOGIN_RATE_LIMIT_WINDOW_SECONDS** | Optional | Login failure window in seconds; default 900. |
| **LOGIN_ACCOUNT_MAX_ATTEMPTS** | Optional | Account login limit per window; default 5. |
| **LOGIN_IP_MAX_ATTEMPTS** | Optional | IP login limit per window; default 30 when a trusted client IP is available. |
| **REGISTRATION_RATE_LIMIT_WINDOW_SECONDS** | Optional | Registration attempt window; default 900 seconds. |
| **REGISTRATION_ACCOUNT_MAX_ATTEMPTS** | Optional | Registration attempts per normalized email in the window; default 3. |
| **REGISTRATION_IP_MAX_ATTEMPTS** | Optional | Registration attempts per trusted client IP in the window; default 10. |
| **CLOUDINARY_CLOUD_NAME** | Optional | Enables supported profile image operations when configured with the other Cloudinary values. |
| **CLOUDINARY_API_KEY** | Optional | Server-side Cloudinary API key. |
| **CLOUDINARY_API_SECRET** | Optional | Server-side Cloudinary secret. |

Example template; replace placeholders in a private local or deployment environment file only:

~~~env
MONGODB_URI=mongodb+srv://<username>:<encoded-password>@<cluster-host>/
MONGODB_DATABASE=banking_management
JWT_SECRET=<random-secret-at-least-32-characters>

# Optional seed-only connection. Use a separate cluster or a database-restricted user.
MONGODB_DEMO_URI=mongodb+srv://<demo-user>:<encoded-password>@<demo-cluster-host>/
MONGODB_DEMO_DATABASE=banking_management_demo
DEMO_ADMIN_PASSWORD=<private-admin-demo-password>
DEMO_STAFF_PASSWORD=<private-staff-demo-password>
DEMO_CUSTOMER_PASSWORD=<private-customer-demo-password>
DEMO_SEED_CONFIRMATION=<explicit-seed-confirmation>

# Integration tests must target a separate disposable test database.
MONGODB_TEST_DATABASE=<dedicated-test-database>
RUN_DB_INTEGRATION_TESTS=false

# Optional login rate-limit overrides.
LOGIN_RATE_LIMIT_WINDOW_SECONDS=900
LOGIN_ACCOUNT_MAX_ATTEMPTS=5
LOGIN_IP_MAX_ATTEMPTS=30
REGISTRATION_RATE_LIMIT_WINDOW_SECONDS=900
REGISTRATION_ACCOUNT_MAX_ATTEMPTS=3
REGISTRATION_IP_MAX_ATTEMPTS=10

# Optional profile image support.
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
~~~

### Environment separation

- **Application database:** set **MONGODB_DATABASE=banking_management** for this application. The checked-in template uses that database.
- **Demo seeding:** this optional workflow uses **MONGODB_DEMO_URI** and **MONGODB_DEMO_DATABASE=banking_management_demo**, plus a non-production environment and explicit confirmation. It does not change the application's database setting. Use a separate cluster or a database-restricted user; never point the seed connection at production.
- **Tests:** use a separate disposable test database and keep **RUN_DB_INTEGRATION_TESTS=false** unless that test environment has been checked.
- **Production and Preview:** configure separate protected environment values and separate database users/databases. Do not copy local/demo credentials into production or commit any environment file.
- **.env.example** contains placeholders. **.env.local** and real environment files are ignored by Git.

## Local Installation

### Prerequisites

- Node.js and npm. Node.js 24.11.1 was used for the latest recorded audit.
- A dedicated MongoDB development database for running the application.
- Cloudinary credentials only if testing persistent profile image uploads.

### Setup

1. Clone the project:

   ~~~bash
   git clone https://github.com/khaled1267/Advanced-Digital-Banking-Management-System.git
   cd Advanced-Digital-Banking-Management-System
   ~~~

2. Install dependencies:

   ~~~bash
   npm install
   ~~~

3. Copy the environment template:

   PowerShell:

   ~~~powershell
   Copy-Item .env.example .env.local
   ~~~

   macOS/Linux:

   ~~~bash
   cp .env.example .env.local
   ~~~

4. Set **MONGODB_URI**, **MONGODB_DATABASE**, and **JWT_SECRET** in **.env.local**. Use a dedicated local demo database and never production credentials.

5. Start the app:

   ~~~bash
   npm run dev
   ~~~

6. Visit **http://localhost:3000**. Public routes include **/**, **/login**, and **/register**. Role-specific pages require a matching authenticated account.

On Windows PowerShell, use **npm.cmd** instead of **npm** if script execution policy blocks the npm PowerShell shim.

## Testing

The latest verified results available for this README are:

| Check | Result |
|---|---|
| Automated tests | 90 passed |
| Failed tests | 0 |
| Skipped tests | 22 |
| TypeScript | Passed |
| ESLint | Passed |
| git diff --check | Passed |

The suite was run using a temporary, process-only Node.js compatibility preload because Node.js 24.11.1 reported **uv_os_get_passwd returned ENOMEM** during test startup. The preload was used for the test process and removed afterwards; it did not change application source.

All 22 skipped tests are database integration tests. **RUN_DB_INTEGRATION_TESTS=false** was kept during the run, and no demo or production database was accessed. Automated tests cover selected validation, authorization, security helpers, and operation logic; they do not prove all database-backed workflows.

The latest production build completed successfully in this audit and generated 63 static pages.

To run the checks locally:

~~~bash
npm test
npm run typecheck
npm run lint
npm run build
~~~

Only enable database integration tests after verifying that the configured connection uses a separate disposable test database. Never run database tests against production or the demo seed database.

## Demo Access

No demo accounts have been verified as provisioned for this submission, so this README does not publish application login credentials.

The application has Admin, Staff, and Customer roles. If an evaluator needs signed-in access, the project maintainer must first provision and verify fictional accounts in an isolated demo database, then share access through the course's approved channel. These are application accounts, not MongoDB database users.

An optional demo seed script exists. It is guarded to use the dedicated **banking_management_demo** database through **MONGODB_DEMO_URI** and **MONGODB_DEMO_DATABASE**, requires three different private role passwords and explicit confirmation, and is disabled in production. Its configuration is independent of the app's **banking_management** database. This README does not claim that the accounts exist, and the script must never be run against production data.

## Deployment

The source configures `https://advanced-digital-banking-management.vercel.app` as its production canonical host. The live deployment and the correspondence between that deployment and this checkout have not been independently verified.

Before deployment:

1. Import the supplied GitHub repository into Vercel.
2. Configure environment values separately for Preview and Production.
3. Use a transaction-capable MongoDB deployment and a database/user isolated for each environment.
4. Configure Cloudinary only if profile image upload is required.
5. Deploy a Preview environment and verify public pages, authentication, each role, and supported workflows using fictional test data.
6. Add a Live Demo URL here only after deployment and access have been verified.

Do not test banking actions using real customer accounts or production financial data.
