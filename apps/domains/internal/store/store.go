package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sync"
)

// Domain describes a domain and the location where it is hosted.
type Domain struct {
	Name     string `json:"name"`
	Location string `json:"location"`
}

// Store persists the domain list as a JSON file on the filesystem.
type Store struct {
	path string
	mu   sync.RWMutex
}

// New returns a Store backed by the JSON file at path.
func New(path string) *Store {
	return &Store{path: path}
}

// Init creates an empty data file if it does not exist yet.
func (s *Store) Init() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, err := os.Stat(s.path); err == nil {
		return nil
	} else if !errors.Is(err, fs.ErrNotExist) {
		return fmt.Errorf("stat data file: %w", err)
	}

	return s.write([]Domain{})
}

// List reads all domains from the data file.
func (s *Store) List() ([]Domain, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	raw, err := os.ReadFile(s.path)
	if err != nil {
		return nil, fmt.Errorf("read data file: %w", err)
	}

	var domains []Domain
	if err := json.Unmarshal(raw, &domains); err != nil {
		return nil, fmt.Errorf("decode data file: %w", err)
	}
	if domains == nil {
		domains = []Domain{}
	}
	return domains, nil
}

// write stores domains in the data file, creating its directory if needed.
// The caller must hold the write lock.
func (s *Store) write(domains []Domain) error {
	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return fmt.Errorf("create data directory: %w", err)
	}

	data, err := json.MarshalIndent(domains, "", "    ")
	if err != nil {
		return fmt.Errorf("encode domains: %w", err)
	}

	if err := os.WriteFile(s.path, append(data, '\n'), 0o644); err != nil {
		return fmt.Errorf("write data file: %w", err)
	}
	return nil
}
