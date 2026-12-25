# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.2.0] - 2026-12-25

### Added

- A settings page where people can delete their account and all their data, after typing their password. A wrong password returns 403 `wrong-password` and counts toward `LOGIN_FAILURE_LIMIT`. See [Decision 008](docs/decisions/008-delete-accounts-at-once.md).
- A test that fails when a foreign key to `users` would stop someone from deleting their account.

### Changed

- The 429 for `LOGIN_FAILURE_LIMIT` says "Too many wrong passwords" instead of "Too many failed logins".

## [0.1.1] - 2026-12-24

### Fixed

- The checks in `pik.yaml` install the test browser before the tests that need it.

## [0.1.0] - 2026-12-24

### Added

- React web app and Hono API in one repo, with types shared straight from the API's code.
- One dev command that runs both apps with their own Postgres, without Docker.
- One Docker image that serves the web app and the API from one address.
- Sign-up, login, and notes as the sample feature, with tests for both apps.
- Dev container, CI, security scans, and image releases.
