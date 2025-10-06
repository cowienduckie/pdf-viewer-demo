# PDF Viewer Demo

A PDF viewer application built with React frontend and .NET backend proxy server.

## Quick Start

1. **Install dependencies**:

   ```bash
   make prepare
   ```

2. **Start the application**:

   ```bash
   make run
   ```

   This will start both services:

   - ProxyServer: http://localhost:3001
   - WebApp: http://localhost:3000

3. **Open your browser** and navigate to http://localhost:3000

## Available Make Commands

- `make prepare` - Install dependencies for both projects
- `make run` - Start both services in parallel
- `make clean` - Clean build artifacts
- `make help` - Show available commands

Press `Ctrl+C` to stop both services when running with `make run`.
