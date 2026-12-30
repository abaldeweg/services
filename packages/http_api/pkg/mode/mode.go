package mode

import (
	"fmt"
	"strings"
)

// Mode is the operating mode of the application.
type Mode string

const (
	Dev  Mode = "dev"
	Prod Mode = "prod"
	Test Mode = "test"
)

// Default is the mode used when no mode is configured.
const Default = Dev

// Parse converts a configuration value into a Mode.
func Parse(s string) (Mode, error) {
	normalized := strings.ToLower(strings.TrimSpace(s))
	if normalized == "" {
		return Default, nil
	}

	m := Mode(normalized)
	if !m.valid() {
		return "", fmt.Errorf("invalid mode: %q (valid: dev, prod, test)", s)
	}
	return m, nil
}

// valid reports whether m is one of the known modes.
func (m Mode) valid() bool {
	switch m {
	case Dev, Prod, Test:
		return true
	}
	return false
}
