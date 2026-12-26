package server_test

import (
	"context"
	"testing"
	"time"

	"github.com/abaldeweg/services/packages/http_api/pkg/mode"
	"github.com/abaldeweg/services/packages/http_api/pkg/server"
	"github.com/gin-gonic/gin"
)

func TestNewServer(t *testing.T) {
	t.Run("valid configuration", func(t *testing.T) {
		s, err := server.NewServer(8080, mode.Test)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if s == nil {
			t.Fatal("expected server instance, got nil")
		}
		if s.HTTPServer.Addr != ":8080" {
			t.Errorf("expected addr %q, got %q", ":8080", s.HTTPServer.Addr)
		}
	})

	t.Run("invalid port", func(t *testing.T) {
		_, err := server.NewServer(0, mode.Test)
		if err == nil {
			t.Fatal("expected error for port 0, got nil")
		}

		_, err = server.NewServer(70000, mode.Test)
		if err == nil {
			t.Fatal("expected error for port > 65535, got nil")
		}
	})

	t.Run("invalid mode", func(t *testing.T) {
		s, err := server.NewServer(8080, mode.Mode("production"))
		if err == nil {
			t.Fatal("expected error for invalid mode, got nil")
		}
		if s != nil {
			t.Errorf("expected nil server for invalid mode, got %v", s)
		}
	})

	t.Run("gin mode", func(t *testing.T) {
		previous := gin.Mode()
		t.Cleanup(func() { gin.SetMode(previous) })

		tests := []struct {
			name     string
			mode     mode.Mode
			expected string
		}{
			{name: "dev", mode: mode.Dev, expected: gin.DebugMode},
			{name: "prod", mode: mode.Prod, expected: gin.ReleaseMode},
			{name: "test", mode: mode.Test, expected: gin.TestMode},
		}

		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				if _, err := server.NewServer(8080, tt.mode); err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				if got := gin.Mode(); got != tt.expected {
					t.Errorf("expected gin mode %q, got %q", tt.expected, got)
				}
			})
		}
	})
}

func TestServer_AddMessage(t *testing.T) {
	s, err := server.NewServer(8080, mode.Test)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	initialLen := len(s.Messages())
	s.AddMessage("Test message")
	if len(s.Messages()) != initialLen+1 {
		t.Errorf("expected %d messages, got %d", initialLen+1, len(s.Messages()))
	}

	s.AddMessage("")
	if len(s.Messages()) != initialLen+1 {
		t.Errorf("expected empty message to not be added, got %d messages", len(s.Messages()))
	}
}

func TestServer_RunWithContext(t *testing.T) {
	s, err := server.NewServer(8091, mode.Test)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	s.AddMessage("Test Startup Message")

	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()

	err = s.RunWithContext(ctx)
	if err != nil && err.Error() != "server error: context deadline exceeded" {
		t.Fatalf("unexpected server run error: %v", err)
	}
}
