package app

import (
	"context"
	"fmt"

	"github.com/abaldeweg/services/apps/domains/internal/handlers"
	"github.com/abaldeweg/services/apps/domains/internal/store"
	"github.com/abaldeweg/services/packages/http_api/pkg/config"
	"github.com/abaldeweg/services/packages/http_api/pkg/server"
)

// dataFile is the path of the JSON file holding the domain list.
const dataFile = "data/domain.json"

// App holds the HTTP server of the domain service.
type App struct {
	Server *server.Server
}

// NewApp loads the configuration, prepares the data file and registers the routes.
func NewApp() (*App, error) {
	cfg := config.NewConfig()
	cfg.LoadEnv()
	cfg.Viper.SetDefault("PORT", 8080)

	s := store.New(dataFile)
	if err := s.Init(); err != nil {
		return nil, fmt.Errorf("initialize data file: %w", err)
	}

	srv, err := server.NewServer(cfg.Viper.GetInt("PORT"), cfg.Viper.GetString("MODE"))
	if err != nil {
		return nil, fmt.Errorf("create server: %w", err)
	}

	handlers.NewDomainHandler(s).RegisterRoutes(srv.Router())

	return &App{Server: srv}, nil
}

// Run starts the HTTP server and blocks until it stops.
func (a *App) Run() error {
	return a.Server.Run(context.Background())
}
