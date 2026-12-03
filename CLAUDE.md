# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

- ops-dashboard: Spring Boot 3.2 / Java 17 read-only JSON API under `/api` (Spring JDBC, plain SQL, Flyway) + vanilla JS/CSS page in `src/main/resources/static/` (no build step, inline SVG charts).
- Run: `docker compose up -d db` then `./mvnw spring-boot:run` → http://localhost:8080. No DB: `SPRING_PROFILES_ACTIVE=demo`. No JDK: `docker compose up -d --build`. Windows: `.\mvnw.cmd`.
- Test: `./mvnw test` (Java, H2 `demo` profile, `-Dtest=Class#method` for one) and `npm test` (Jest + jsdom, `npx jest <file> -t "<name>"` for one).
- "Today" is pinned to 2026-09-21 (`ops.today`, `ClockConfig`): use the injected `Clock`, never `LocalDate.now()`. SQL must run on both PostgreSQL and H2.
- Seed data comes from `tools/make_seed.py`; regenerate, don't hand-edit `V2__seed.sql`.
- Frontend: `app.js` exposes `initApp(document, fetchImpl)`; tests load it through `src/test/javascript/setup/loadApp.js` with a fake API.
- Every new element `id` in `index.html` must be added to `REGISTERED_IDS` in `loadApp.js`, or `harness.test.js` fails.
- Tickets live in `docs/tickets/`; the ticket file wins over chat. Missing input validation is TODO-232, not a drive-by fix.
- pom.xml dependencies are frozen. Any change needs a CHG ticket.
