# Current SwasthyaSetu architecture

This is a **synthetic local referral-coordination prototype**. The original PRD, phase plans, research reports and other historical documents contain proposed targets, not verified results.

| Layer | Current code | Limits |
| --- | --- | --- |
| Web | React, Vite, Tailwind, router, sample dashboards, IndexedDB queue helpers | UI role switching is not authentication. Offline behavior has not been validated end to end. |
| Mobile | Expo/React Native scaffold | No finished mobile ASHA workflow or device testing. |
| API | NestJS controllers and services, TypeScript, input validation, Drizzle | Many endpoints are prototype-only; no demonstrated record-level authorization or production privacy controls. |
| Data | PostgreSQL schema and fictional seed | Only a disposable local database is permitted. No real provider connection or real patient data. |
| Referrals | Journey stage transitions, priority fields, availability rules, follow-up records | Rules and sample capacity are illustrative. No verified hospital booking, medical diagnosis or treatment. |
| AI, voice, OCR | Mock AI provider, lexical sample transcript/extracted-text processing, local simulation only | The demo has no live provider activation and rejects live keys. No accuracy or clinical safety validation, no live Bhashini or Gemini. OCR accepts text but is not a validated medical document reader. |
| Notifications | Local simulation | No SMS is sent or claimed delivered. |
| Interoperability | FHIR-shaped JSON and Beckn-shaped search/init/confirm examples | No certification or official integration with ABDM, UHI, ABHA, HFR, HPR, eSanjeevani or Beckn networks. No conformance claim. |

## Verification

Root scripts use the npm lockfile and Turbo workspaces. CI builds the web and API, checks types and lint, runs API unit tests and HTTP tests with a fake database provider, and checks the actual built API health and web preview. The separate synthetic database CI job initializes and seeds PostgreSQL 17, checks fixture counts and selected real HTTP reads, and rejects repeated initialization/seeding. These are still bounded tests: not verification of every database-backed workflow, mobile runtime availability, clinical usefulness or compliance.
