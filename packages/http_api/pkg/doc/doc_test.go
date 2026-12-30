package doc_test

import (
	"net/http"
	"testing"

	"github.com/abaldeweg/services/packages/http_api/pkg/doc"
	"github.com/abaldeweg/services/packages/http_api/pkg/mode"
	"github.com/gin-gonic/gin"
)

func init() {
	gin.SetMode(gin.TestMode)
}

func TestNewDoc(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		expected mode.Mode
	}{
		{
			name:     "dev mode",
			input:    "dev",
			expected: mode.Dev,
		},
		{
			name:     "prod mode",
			input:    "prod",
			expected: mode.Prod,
		},
		{
			name:     "test mode",
			input:    "test",
			expected: mode.Test,
		},
		{
			name:     "empty mode",
			input:    "",
			expected: mode.Default,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			m, err := mode.Parse(tt.input)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			d := doc.NewDoc(m)
			if d == nil {
				t.Fatal("expected NewDoc to return a non-nil Doc instance")
			}
			if d.Mode != tt.expected {
				t.Errorf("expected Mode %q, got %q", tt.expected, d.Mode)
			}
		})
	}
}

func TestGenerateCLIMessage(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		port     int
		expected string
	}{
		{
			name:     "dev mode returns message",
			input:    "dev",
			port:     8080,
			expected: "Swagger-Docs available at http://127.0.0.1:8080/swagger/index.html",
		},
		{
			name:     "empty mode is treated as dev and returns message",
			input:    "",
			port:     3000,
			expected: "Swagger-Docs available at http://127.0.0.1:3000/swagger/index.html",
		},
		{
			name:     "prod mode returns empty string",
			input:    "prod",
			port:     8080,
			expected: "",
		},
		{
			name:     "test mode returns empty string",
			input:    "test",
			port:     8080,
			expected: "",
		},
		{
			name:     "unknown mode returns empty string",
			input:    "production",
			port:     8080,
			expected: "",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			m, err := mode.Parse(tt.input)
			if err != nil {
				m = mode.Mode(tt.input)
			}
			d := doc.NewDoc(m)
			got := d.GenerateCLIMessage(tt.port)
			if got != tt.expected {
				t.Errorf("expected %q, got %q", tt.expected, got)
			}
		})
	}
}

func TestRegisterRoutes(t *testing.T) {
	tests := []struct {
		name          string
		input         string
		routeExpected bool
	}{
		{
			name:          "dev mode registers swagger route",
			input:         "dev",
			routeExpected: true,
		},
		{
			name:          "empty mode registers swagger route",
			input:         "",
			routeExpected: true,
		},
		{
			name:          "prod mode does not register swagger route",
			input:         "prod",
			routeExpected: false,
		},
		{
			name:          "test mode does not register swagger route",
			input:         "test",
			routeExpected: false,
		},
		{
			name:          "unknown mode does not register swagger route",
			input:         "production",
			routeExpected: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := gin.New()
			m, err := mode.Parse(tt.input)
			if err != nil {
				m = mode.Mode(tt.input)
			}
			d := doc.NewDoc(m)
			d.RegisterRoutes(router)

			hasRoute := false
			for _, r := range router.Routes() {
				if r.Path == "/swagger/*any" && r.Method == http.MethodGet {
					hasRoute = true
					break
				}
			}

			if hasRoute != tt.routeExpected {
				t.Errorf("expected route registration to be %v, got %v", tt.routeExpected, hasRoute)
			}
		})
	}
}
