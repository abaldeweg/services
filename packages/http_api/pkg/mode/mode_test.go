package mode_test

import (
	"testing"

	"github.com/abaldeweg/services/packages/http_api/pkg/mode"
)

func TestParse(t *testing.T) {
	tests := []struct {
		name    string
		input   string
		want    mode.Mode
		wantErr bool
	}{
		{name: "dev", input: "dev", want: mode.Dev},
		{name: "prod", input: "prod", want: mode.Prod},
		{name: "test", input: "test", want: mode.Test},
		{name: "upper case", input: "PROD", want: mode.Prod},
		{name: "surrounding whitespace", input: "  test \n", want: mode.Test},
		{name: "empty resolves to default", input: "", want: mode.Default},
		{name: "whitespace only resolves to default", input: "   ", want: mode.Default},
		{name: "production rejected", input: "production", wantErr: true},
		{name: "debug rejected", input: "debug", wantErr: true},
		{name: "release rejected", input: "release", wantErr: true},
		{name: "typo rejected", input: "prd", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := mode.Parse(tt.input)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected error for %q, got mode %q", tt.input, got)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Errorf("expected %q, got %q", tt.want, got)
			}
		})
	}
}

func TestDefaultIsDev(t *testing.T) {
	if mode.Default != mode.Dev {
		t.Errorf("expected default to be %q, got %q", mode.Dev, mode.Default)
	}
}
