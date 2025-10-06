.PHONY: prepare run clean help

# Default target
help:
	@echo "Available targets:"
	@echo "  prepare  - Install dependencies for both WebApp and ProxyServer"
	@echo "  run      - Start both WebApp and ProxyServer in parallel"
	@echo "  clean    - Clean build artifacts"
	@echo "  help     - Show this help message"

# Install dependencies for both projects
prepare:
	@echo "Installing WebApp dependencies..."
	cd WebApp && npm install
	@echo "Restoring ProxyServer dependencies..."
	cd ProxyServer && dotnet restore
	@echo "Dependencies installed successfully!"

# Start both applications
run:
	@echo "Starting ProxyServer and WebApp..."
	@echo "ProxyServer will run on http://localhost:3001"
	@echo "WebApp will run on http://localhost:3000"
	@echo "Press Ctrl+C to stop both services"
	@(cd ProxyServer && dotnet run --urls="http://localhost:3001") & \
	(cd WebApp && npm start) & \
	wait

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	cd WebApp && rm -rf node_modules build
	cd ProxyServer && dotnet clean && rm -rf bin obj
	@echo "Clean completed!"