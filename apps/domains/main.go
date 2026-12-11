package main

import (
	"context"
	"log"

	"github.com/abaldeweg/services/apps/domains/internal/handlers"
	"github.com/abaldeweg/services/apps/domains/internal/store"
	"github.com/abaldeweg/services/packages/http_api/pkg/config"
	"github.com/abaldeweg/services/packages/http_api/pkg/server"
)

// dataFile is the path of the JSON file holding the domain list.
const dataFile = "data/domain.json"

// main loads the configuration, prepares the data file and starts the HTTP server.
func main() {
	cfg := config.NewConfig()
	cfg.LoadEnv()
	cfg.Viper.SetDefault("PORT", 8080)

	mode := cfg.Viper.GetString("MODE")

	s := store.New(dataFile)
	if err := s.Init(); err != nil {
		log.Fatalf("Error initializing data file: %v", err)
	}

	srv, err := server.NewServer(cfg.Viper.GetInt("PORT"), mode)
	if err != nil {
		log.Fatalf("Error creating server: %v", err)
	}

	handlers.NewDomainHandler(s).RegisterRoutes(srv.Router)

	if err := srv.Run(context.Background()); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
