# Architecture and implementation notes

## Chosen architecture
A modular monolith: one NestJS deployment with independently organized modules,
one PostgreSQL database, Redis reserved for later background work, and Flutter
clients for mobile and web.

## MVP workflows
1. Staff login.
2. Hospital list and creation (platform administrator).
3. Patient registration and search.
4. Consultation and diagnosis.
5. Prescription creation.
6. QR credential issuance and validation.
7. Pharmacy dispensing.
8. Audit trail.
9. Synchronization operation receipt and idempotency foundation.

## Explicitly not production-complete
- Refresh-token rotation and MFA
- Fine-grained patient/care-relationship authorization across every endpoint
- National identity provider integration and field-level encryption/key management
- Payment provider integration and signed webhook verification
- Full FHIR server, profile validation and terminology services
- Clinical AI assistant and clinical safety evaluation
- Complete offline-first local persistence, conflict UI and background sync
- Pharmacy inventory and per-item partial dispensing
- Push notifications, reporting and national-scale operations

These are separate implementation and validation workstreams, not safe features
to simulate as if they were fully integrated.
