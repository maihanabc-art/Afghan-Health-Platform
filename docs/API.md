# API overview

Base path: `/api/v1`

Authentication: `Authorization: Bearer <JWT>`

Swagger: `/api/docs`

Main groups:
- auth: login and current user
- hospitals: list and create hospitals
- patients: create, search, retrieve
- clinical: visits, diagnoses, prescriptions, dispensing
- health-cards: issue and validate opaque QR credentials
- sync: receive idempotent operation submissions and list accepted operations
- audit: restricted audit listing

All IDs are UUIDs unless stated otherwise. Dates are ISO-8601 strings.
