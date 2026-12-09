# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Alumni Bridges serves two equally important user groups through distinct role-based workspaces:

- Alumni use the product to find and reconnect with classmates, maintain their own records, manage visibility, request connections, and engage with their institution's community.
- Institution staff use the product to manage alumni data, administrators, giving, reporting, controlled reference data, and community moderation.

## Product Purpose

Alumni Bridges is an alumni relationship and engagement platform for colleges and universities. It combines an alumni directory, self-service profiles, institutional administration, donations, giving reports, and a privacy-conscious community experience.

Success means alumni can maintain trusted relationships with their institution and peers while staff can operate reliable records, fundraising workflows, and community governance without splitting work across disconnected systems.

## Positioning

Alumni Bridges is a trusted, institution-led bridge between alumni relationships and fundraising operations. Its meaningful difference is the connection of community participation, authoritative institutional data, giving history, and staff workflows in one platform rather than treating the directory, CRM, and public social network as separate products.

## Operating Context

The existing product began as a CodeIgniter application backed by MySQL and stored procedures. It is being migrated domain by domain into a Laravel JSON API and Next.js web application.

Staff work in administrative workflows such as alumni CRUD, bulk imports, reference-data maintenance, donations, reports, and moderation. Alumni work through first-party browser sessions to discover people, edit their own profile, manage privacy, and request connections.

The legacy and modern applications coexist during migration. Existing database records remain the initial source of truth, and new behavior must avoid disruptive schema or write-path changes until a domain is tested and explicitly cut over.

## Capabilities and Constraints

- The modern foundation includes a Laravel API, Next.js frontend, API health checks, MySQL-compatible legacy models, alumni directory search/filtering, and secure alumni sessions.
- Authentication uses first-party HTTP-only session cookies, CSRF protection, rate limiting, generic failures, and automatic upgrading of valid legacy MD5 passwords to Laravel's secure password hasher.
- Alumni sign-in should accept either student ID or email through one identifier field.
- The first community release focuses on enhanced directory profiles, connection or message requests, and privacy controls rather than a public feed.
- Administrative foundations must precede community tools so staff can moderate the community safely.
- Planned migrated domains include alumni profile writes, administration, donations, reporting, and community features.
- The existing CodeIgniter application remains available until migrated behavior is covered and production data is verified.

## Brand Commitments

- The product name is Alumni Bridges.
- The experience is institution-led, trustworthy, privacy-conscious, and suitable for both operational staff and alumni.
- Alumni control profile visibility and connection requests.
- The first community release does not include a public social-media-style feed.

## Evidence on Hand

- The existing legacy application is under `application/`, `system/`, and `_frontend/`.
- The modern Laravel API is under `backend/`.
- The modern Next.js application is under `frontend/`.
- The domain inventory and migration sequence are documented in `docs/MODERNIZATION.md`.
- `database_code.sql` contains the legacy stored-procedure and trigger definitions.
- No final institution-specific logo, production brand guide, accessibility standard, or real customer testimonials are currently provided. Future design work must not fabricate them.

## Product Principles

1. Preserve trust across data, identity, privacy, and institutional relationships.
2. Give alumni and staff role-specific experiences without splitting the product into disconnected systems.
3. Migrate in verifiable increments without losing legacy records or operational continuity.
4. Make community participation intentional and consent-based rather than optimized for public attention.
5. Prefer explicit, accessible, and operationally calm interactions over novelty for its own sake.

## Accessibility & Inclusion

No institution-specific accessibility standard has been established. The web product should follow common WCAG 2.2 AA expectations, preserve keyboard and screen-reader usability, and avoid relying on color alone. This remains a product requirement rather than a visual preference.
