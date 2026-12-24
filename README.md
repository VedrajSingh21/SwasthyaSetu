# SwasthyaSetu

**Rural healthcare referral and care-continuity coordination prototype**

SwasthyaSetu explores how a fictional patient's referral can progress across a sequence of healthcare facilities, capacity checks, appointments and follow-ups. The project is a developer demonstration, not a medical device, clinical decision support system, authenticated health-record service, or telemedicine service.

**Demo only.** Use synthetic data. Do not enter real patient details, credentials, prescriptions, medical images, or health records. The repository has not been certified for ABDM or validated for clinical use. It does not connect to live ABHA/HFR/HPR, ABDM UHI, eSanjeevani, hospital booking or clinical systems.

## What's in this repository

- `apps/web`: React/Vite role-oriented dashboards with sample data and selected local API workflows, IndexedDB queue scaffolding. Demo roles are explicitly not authenticated.
- `services/api`: NestJS/Drizzle referral and journey state logic, simulated capacity, sample FHIR-shaped mapping and Beckn-shaped endpoints, mock AI and simulated notifications. These are not conformance-tested integrations; output is illustrative only.
- `apps/worker`: Expo scaffold; working ASHA mobile workflows and offline end-to-end validation remain future work.
- `packages/types`, `packages/ui`, `packages/config`: shared monorepo modules.

The architecture and original research documents describe both implementation prototypes and proposed features; they are not evidence of production readiness or live integrations. [Current architecture and limitations](TECHSTACK.md).

## Quick start (web-only sample)

Use Node.js 24.24.0 (see `.node-version`) and npm 11.17+.

```bash
npm ci
npm run dev --workspace web
```

Open http://localhost:5173. Some pages use sample data; API-backed actions require the local API and a disposable demo database. There are no real login forms.

For local API setup with fictional fixtures, see [Development setup](docs/DEVELOPMENT_SETUP.md). Server is loopback-only and rejects non-local databases, non-demo DB names, and live AI/SMS/translation keys.

## Verify

```bash
npm run verify
```

This verifies web/API builds, lint, type checks (including the Expo scaffold), unit tests, mocked-DB HTTP tests and actual built entry-point liveness, without provider keys or a database. A separate CI job initializes and seeds disposable PostgreSQL 17, checks fictional fixture counts and selected actual HTTP reads, and verifies repeated initialization/seeding fails. Neither job establishes clinical accuracy, production security, all referral workflows, mobile runtime functionality, or interoperability conformance.

## Before any real-world pilot

Implement and independently verify secure authentication, per-record authorization, privacy/consent, deletion, audit, operational monitoring, clinical safety and human oversight. Complete official interoperability onboarding and validation. Keep testing entirely separate from any real healthcare system and obtain appropriate institutional approval before handling real records.
