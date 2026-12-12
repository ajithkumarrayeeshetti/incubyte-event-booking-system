# Test Strategy

## Overview
This project adheres to strict **Test-Driven Development (TDD)**. No production code is written without a preceding failing test.

## Testing Levels

### 1. Backend Unit Tests (Jest)
- **Focus**: Business logic in Services, utility functions, and domain entities.
- **Approach**: Mock repositories and external dependencies.
- **Goal**: 100% coverage of core business rules.

### 2. Backend Integration Tests (Jest + Supertest)
- **Focus**: API endpoints, authentication middleware, and database interactions.
- **Approach**: Use a dedicated PostgreSQL test database.
- **Goal**: Verify end-to-end API flows and database integrity.

### 3. Frontend Unit & Component Tests (Vitest + RTL)
- **Focus**: Component rendering, user interactions, and state transitions.
- **Approach**: Mock API calls using MSW (Mock Service Worker).
- **Goal**: Ensure UI components behave correctly in isolation.

### 4. End-to-End Tests (Playwright)
- **Focus**: Critical user journeys (Login -> Search -> Book -> Cancel).
- **Approach**: Test the full integrated system (Frontend + Backend + Database).
- **Goal**: High-confidence regression testing.

### 5. Concurrency & Stress Testing
- **Focus**: Overbooking prevention.
- **Approach**: Scripted concurrent booking requests to the same event.
- **Goal**: Zero overbooking instances under load.

## TDD Workflow
1. Write a failing test case in the appropriate test suite.
2. Commit the failing test: `test: <description> (failing)`
3. Write minimum code to pass.
4. Commit the implementation: `feat: <description> (passing)`
5. Refactor and commit: `refactor: <description>`
