package main

import (
	"log"

	"github.com/abaldeweg/services/apps/domains/internal/app"
)

// main initializes the application and starts the server.
func main() {
	a, err := app.NewApp()
	if err != nil {
		log.Fatalf("Error initializing application: %v", err)
	}
	if err := a.Run(); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
