# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Pomodoro timer web application built with React, TypeScript, and Vite. The app provides a simple timer interface with three session types: work, short break, and long break periods.

## Common Commands

### Development
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (runs TypeScript check then Vite build)
- `npm run preview` - Preview production build locally

### Testing
- `npm test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:ui` - Run tests with UI interface

### Code Quality
- `npm run lint` - Run ESLint on the codebase

## Architecture

### Core Logic
The main timer logic is encapsulated in `src/hooks/usePomodoroTimer.ts`, which provides:
- Timer state management (time remaining, running status, current session type)
- Session switching between work/break/longBreak modes
- Time setting controls with validation (1-999 minutes)
- Formatted time display utilities

### UI Components
- `src/components/PomodoroTimer.tsx` - Main timer component with session switching, time display, and controls
- Uses Tailwind CSS for styling with a clean, minimal design
- Icons provided by Lucide React

### Project Structure
- Uses `@/*` path alias for clean imports (configured in both vite.config.ts and tsconfig.json)
- shadcn/ui components setup available but not currently used in main timer
- Test files follow `__tests__` directory pattern alongside source files

### Testing Setup
- Vitest with jsdom environment for React component testing
- React Testing Library for component testing utilities
- Test setup file at `src/test/setup.ts` with jest-dom matchers
- Comprehensive test coverage for both hook logic and UI components

### TypeScript Configuration
- Uses verbatimModuleSyntax - import types with `type` keyword (e.g., `import { type SessionType }`)
- Strict type checking enabled
- Path resolution configured for `@/*` imports

### 구현
- 필요하다면 간단한 유닛 테스트는 만든다.
- 구현 후 항상 빌드로 에러가 없는지 확인한다.