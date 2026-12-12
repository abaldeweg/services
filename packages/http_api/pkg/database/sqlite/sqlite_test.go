package sqlite_test

import (
	"context"
	"path/filepath"
	"sync"
	"testing"
	"testing/fstest"

	"github.com/abaldeweg/services/packages/http_api/pkg/database/sqlite"
)

func TestSQLite_Connect(t *testing.T) {
	tmpDir := t.TempDir()
	dbPath := filepath.Join(tmpDir, "test.db")

	db := sqlite.NewSQLite("file:" + dbPath)
	ctx := context.Background()

	if err := db.Connect(ctx); err != nil {
		t.Fatalf("failed to connect: %v", err)
	}
	defer func() {
		_ = db.Close()
	}()

	if db.Client() == nil {
		t.Fatal("expected Client to be initialized")
	}

	if err := db.Client().PingContext(ctx); err != nil {
		t.Fatalf("failed to ping connected database: %v", err)
	}
}

func TestSQLite_Connect_AlreadyConnected(t *testing.T) {
	tmpDir := t.TempDir()
	dbPath := filepath.Join(tmpDir, "test.db")

	db := sqlite.NewSQLite("file:" + dbPath)
	ctx := context.Background()

	if err := db.Connect(ctx); err != nil {
		t.Fatalf("failed to connect: %v", err)
	}
	defer func() {
		_ = db.Close()
	}()

	if err := db.Connect(ctx); err == nil {
		t.Fatal("expected error when calling Connect on an already established connection")
	}
}

func TestSQLite_Migrate(t *testing.T) {
	tmpDir := t.TempDir()
	dbPath := filepath.Join(tmpDir, "test.db")

	db := sqlite.NewSQLite("file:" + dbPath)
	ctx := context.Background()

	if err := db.Connect(ctx); err != nil {
		t.Fatalf("failed to connect: %v", err)
	}
	defer func() {
		_ = db.Close()
	}()

	mockFS := fstest.MapFS{
		"migrations/1.sql": &fstest.MapFile{
			Data: []byte("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);"),
		},
		"migrations/2.sql": &fstest.MapFile{
			Data: []byte("INSERT INTO users (name) VALUES ('Jane');"),
		},
	}

	if err := db.Migrate(ctx, mockFS); err != nil {
		t.Fatalf("migration failed: %v", err)
	}

	if err := db.Migrate(ctx, mockFS); err != nil {
		t.Fatalf("second migration run failed: %v", err)
	}

	var name string
	if err := db.Client().QueryRowContext(ctx, "SELECT name FROM users WHERE id = 1").Scan(&name); err != nil {
		t.Fatalf("failed to query migrated data: %v", err)
	}
	if name != "Jane" {
		t.Fatalf("expected Jane, got %q", name)
	}
}

func TestSQLite_MigrateWithoutConnection(t *testing.T) {
	db := sqlite.NewSQLite(":memory:")
	ctx := context.Background()

	fsys := fstest.MapFS{
		"1.sql": &fstest.MapFile{Data: []byte("CREATE TABLE test (id INT);")},
	}

	err := db.Migrate(ctx, fsys)
	if err == nil {
		t.Error("expected error when migrating without an active connection, got nil")
	}
}

func TestSQLite_Connect_AppliesPragmasFromDSN(t *testing.T) {
	tmpDir := t.TempDir()
	dbPath := filepath.Join(tmpDir, "pragma.db")

	db := sqlite.NewSQLite("file:" + dbPath + "?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)")
	ctx := context.Background()

	if err := db.Connect(ctx); err != nil {
		t.Fatalf("failed to connect: %v", err)
	}
	defer func() {
		_ = db.Close()
	}()

	var journalMode string
	if err := db.Client().QueryRowContext(ctx, "PRAGMA journal_mode").Scan(&journalMode); err != nil {
		t.Fatalf("failed to query journal_mode: %v", err)
	}
	if journalMode != "wal" {
		t.Errorf("journal_mode = %q, want %q", journalMode, "wal")
	}

	var busyTimeout int
	if err := db.Client().QueryRowContext(ctx, "PRAGMA busy_timeout").Scan(&busyTimeout); err != nil {
		t.Fatalf("failed to query busy_timeout: %v", err)
	}
	if busyTimeout != 5000 {
		t.Errorf("busy_timeout = %d, want 5000", busyTimeout)
	}
}

func TestSQLite_InMemory_SharesSingleConnection(t *testing.T) {
	db := sqlite.NewSQLite(":memory:")
	ctx := context.Background()

	if err := db.Connect(ctx); err != nil {
		t.Fatalf("failed to connect: %v", err)
	}
	defer func() {
		_ = db.Close()
	}()

	if _, err := db.Client().ExecContext(ctx, "CREATE TABLE t (id INT)"); err != nil {
		t.Fatalf("failed to create table: %v", err)
	}

	var wg sync.WaitGroup
	errs := make(chan error, 8)
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			var n int
			if err := db.Client().QueryRowContext(ctx, "SELECT COUNT(*) FROM t").Scan(&n); err != nil {
				errs <- err
			}
		}()
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		t.Errorf("concurrent query failed, pool opened a separate in-memory database: %v", err)
	}
}

func TestSQLite_ConnectAndMigrate_EmbedFS(t *testing.T) {
	db := sqlite.NewSQLite("file::memory:?cache=shared")

	fsys := fstest.MapFS{
		"migrations/1.sql": &fstest.MapFile{Data: []byte("CREATE TABLE items (id INT);")},
	}

	err := db.ConnectAndMigrate(fsys)
	if err != nil {
		t.Fatalf("unexpected error during ConnectAndMigrate with embed.FS: %v", err)
	}

	_ = db.Close()
}
