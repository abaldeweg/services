package server

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/abaldeweg/services/packages/http_api/pkg/middlewares/cors"
	"github.com/abaldeweg/services/packages/http_api/pkg/mode"
	"github.com/fatih/color"
	"github.com/gin-gonic/gin"
)

// Server wraps http.Server with graceful shutdown support.
type Server struct {
	HTTPServer *http.Server
	router     *gin.Engine
	messages   []string
}

// NewServer creates a new Server instance.
func NewServer(port int, m mode.Mode) (*Server, error) {
	if port <= 0 || port > 65535 {
		return nil, fmt.Errorf("invalid port: %d", port)
	}

	srv := &Server{}

	switch m {
	case mode.Dev:
		gin.SetMode(gin.DebugMode)
	case mode.Prod:
		gin.SetMode(gin.ReleaseMode)
	case mode.Test:
		gin.SetMode(gin.TestMode)
	default:
		return nil, fmt.Errorf("invalid mode: %q", m)
	}

	srv.router = gin.Default()

	srv.HTTPServer = &http.Server{
		Addr:              fmt.Sprintf(":%d", port),
		Handler:           srv.router,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	srv.AddMessage(
		color.BlueString("Server running at http://localhost%s",
			srv.HTTPServer.Addr),
	)

	return srv, nil
}

// Run starts the server with default OS signal handling (SIGINT, SIGTERM)
// and gracefully shuts down.
func (s *Server) Run(ctx context.Context) error {
	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	return s.RunWithContext(ctx)
}

// RunWithContext starts the server and gracefully shuts down when ctx is done.
func (s *Server) RunWithContext(ctx context.Context) error {
	serverErrors := make(chan error, 1)
	go func() {
		if s.HTTPServer == nil || s.HTTPServer.Addr == "" {
			serverErrors <- errors.New("http server address is not configured")
			close(serverErrors)
			return
		}

		ln, err := net.Listen("tcp", s.HTTPServer.Addr)
		if err != nil {
			serverErrors <- err
			close(serverErrors)
			return
		}

		for i := range s.messages {
			fmt.Print(s.messages[i] + "\n")
		}

		if err := s.HTTPServer.Serve(ln); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serverErrors <- err
		}
		close(serverErrors)
	}()

	select {
	case err, ok := <-serverErrors:
		if !ok {
			return nil
		}
		return fmt.Errorf("server error: %w", err)
	case <-ctx.Done():
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		if err := s.HTTPServer.Shutdown(shutdownCtx); err != nil {
			_ = s.HTTPServer.Close()
			return fmt.Errorf("could not stop server gracefully: %w", err)
		}
	}

	return nil
}

// AddMessage adds a message to be displayed when the server starts.
func (s *Server) AddMessage(msg string) {
	if msg != "" {
		s.messages = append(s.messages, msg)
	}
}

// Messages returns a copy of the server startup messages.
func (s *Server) Messages() []string {
	return append([]string(nil), s.messages...)
}

// Router returns the gin engine, or nil if not initialized.
func (s *Server) Router() *gin.Engine {
	return s.router
}

// SetCORS configures the CORS middleware for the server
// with the specified allowed origins and headers.
func (s *Server) SetCORS(corsAllowOrigin, corsAllowHeaders string) error {
	if s.router == nil {
		return errors.New("server: router is not initialized")
	}
	handler, err := cors.CORS(corsAllowOrigin, corsAllowHeaders)
	if err != nil {
		return err
	}
	s.router.Use(handler)
	return nil
}
