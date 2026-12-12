# NexDrive-AI

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)

## Overview

NexDrive-AI is an industrial control and monitoring system that combines an Express API, hardware diagnostics, real-time status communication, and AI-oriented service modules.

## Features

- JWT-based authentication
- Hardware and sensor status monitoring
- Diagnostic health and connection checks
- Maintenance and alert management
- WebSocket communication support
- MongoDB-backed models and history records
- Automated API and system tests

## Tech Stack

- Node.js and Express
- MongoDB and Mongoose
- WebSockets
- Python AI and communication modules
- Vitest and Node test runner

## Getting Started

### Requirements

- Node.js 18+
- MongoDB
- Python 3.10+

### Installation

```bash
npm install
cp .env.example .env
```

Update the environment values in `.env`, then start the server:

```bash
npm start
```

For development with automatic restart:

```bash
npm run dev
```

## Available Scripts

```bash
npm start          # Start the server
npm run dev        # Start with nodemon
npm run seed       # Seed initial database data
npm test           # Run system tests
npm run test:e2e   # Run end-to-end tests
npm run test:watch # Run tests in watch mode
```

## Project Structure

```text
ai/                 # AI and communication modules
database/           # Local database and seed data
src/
  config/           # Database and hardware configuration
  controllers/      # Request handlers
  diagnostics/      # Diagnostic engines and checks
  hardware/         # Hardware interfaces
  middleware/       # Authentication, logging, validation
  models/           # Mongoose models
  routes/           # API routes
tests/              # System and end-to-end tests
```

## Author

Created by [Nithish Kumar](https://github.com/nithish-173).
