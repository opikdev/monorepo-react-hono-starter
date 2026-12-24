# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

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
