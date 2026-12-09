package store

import (
	"os"
	"path/filepath"
	"testing"
)

func TestInitCreatesEmptyFileAndKeepsExisting(t *testing.T) {
	path := filepath.Join(t.TempDir(), "nested", "domain.json")
	s := New(path)

	if err := s.Init(); err != nil {
		t.Fatalf("Init() on missing file: %v", err)
	}
	domains, err := s.List()
	if err != nil {
		t.Fatalf("List() after init: %v", err)
	}
	if domains == nil || len(domains) != 0 {
		t.Fatalf("expected empty list, got %+v", domains)
	}

	custom := []byte(`[{"name":"example.org","location":"Home"}]`)
	if err := os.WriteFile(path, custom, 0o644); err != nil {
		t.Fatalf("write custom file: %v", err)
	}
	if err := s.Init(); err != nil {
		t.Fatalf("Init() on existing file: %v", err)
	}
	domains, err = s.List()
	if err != nil {
		t.Fatalf("List() after re-init: %v", err)
	}
	if len(domains) != 1 || domains[0].Name != "example.org" {
		t.Fatalf("existing file was overwritten: %+v", domains)
	}
}

func TestListFailsOnInvalidJSON(t *testing.T) {
	path := filepath.Join(t.TempDir(), "domain.json")
	if err := os.WriteFile(path, []byte("{not json"), 0o644); err != nil {
		t.Fatalf("write invalid file: %v", err)
	}

	if _, err := New(path).List(); err == nil {
		t.Fatal("List() returned no error for invalid JSON")
	}
}
