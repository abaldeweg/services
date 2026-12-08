package sqlite

import (
	"context"
	"database/sql"
	"fmt"
	"io/fs"
	"strings"

	"github.com/abaldeweg/services/packages/http_api/pkg/database/migration"

	_ "modernc.org/sqlite"
)

const migrationsDir = "migrations"

// DB struct holds the configuration and internal state for the SQLite database connection.
type DB struct {
	URI    string
	client *sql.DB
}

// NewSQLite initializes a new SQLite database instance with URI.
func NewSQLite(uri string) *DB {
	return &DB{
		URI: uri,
	}
}

// Connect establishes the connection to the SQLite database.
func (db *DB) Connect(ctx context.Context) error {
	if db.client != nil {
		return fmt.Errorf("sqlite: connection already established")
	}

	conn, err := sql.Open("sqlite", db.URI)
	if err != nil {
		return fmt.Errorf("sqlite open failed: %w", err)
	}

	if isInMemory(db.URI) {
		conn.SetMaxOpenConns(1)
	}

	if err := conn.PingContext(ctx); err != nil {
		_ = conn.Close()
		return fmt.Errorf("sqlite ping failed: %w", err)
	}

	db.client = conn

	return nil
}

// Client returns the underlying *sql.DB, or nil if not connected.
func (db *DB) Client() *sql.DB {
	return db.client
}

// ConnectAndMigrate establishes the connection to the SQLite database
// and applies any pending migrations.
func (db *DB) ConnectAndMigrate(SQLiteMigrations fs.FS) error {
	ctx := context.Background()
	if err := db.Connect(ctx); err != nil {
		return fmt.Errorf("database connection failed: %w", err)
	}
	if err := db.Migrate(ctx, SQLiteMigrations); err != nil {
		_ = db.Close()
		return fmt.Errorf("database migration failed: %w", err)
	}
	return nil
}

// Migrate applies the migrations loaded from the provided filesystem
// that have not yet been applied.
func (db *DB) Migrate(ctx context.Context, fsys fs.FS) error {
	if db.client == nil {
		return fmt.Errorf("sqlite client is not connected")
	}

	info, err := fs.Stat(fsys, migrationsDir)
	if err != nil {
		return fmt.Errorf("migrations directory %q not found: %w", migrationsDir, err)
	}
	if !info.IsDir() {
		return fmt.Errorf("migrations path %q is not a directory", migrationsDir)
	}

	migrationsFS, err := fs.Sub(fsys, migrationsDir)
	if err != nil {
		return fmt.Errorf("failed to open migrations directory %q: %w", migrationsDir, err)
	}

	migrations, err := migration.Load(migrationsFS, ".sql")
	if err != nil {
		return fmt.Errorf("failed to load migrations: %w", err)
	}

	if len(migrations) == 0 {
		return nil
	}

	if err := db.ensureMigrationsTable(ctx); err != nil {
		return fmt.Errorf("sqlite migrations table setup failed: %w", err)
	}

	applied, err := db.appliedMigrations(ctx)
	if err != nil {
		return fmt.Errorf("sqlite applied migrations lookup failed: %w", err)
	}

	pending := filterPending(migrations, applied)

	for _, m := range pending {
		if err := db.applyMigration(ctx, m); err != nil {
			return fmt.Errorf("sqlite migration %d failed: %w", m.Version, err)
		}
	}

	return nil
}

// Close closes the database connection.
func (db *DB) Close() error {
	if db.client != nil {
		err := db.client.Close()
		db.client = nil
		return err
	}
	return nil
}

// isInMemory reports whether the URI refers to an in-memory database.
func isInMemory(uri string) bool {
	return strings.Contains(uri, ":memory:") || strings.Contains(uri, "mode=memory")
}

// filterPending returns the subset of migrations whose Version is not yet present in applied.
func filterPending(migrations []migration.Migration, applied map[int64]bool) []migration.Migration {
	pending := make([]migration.Migration, 0, len(migrations))
	for _, m := range migrations {
		if !applied[m.Version] {
			pending = append(pending, m)
		}
	}
	return pending
}

// ensureMigrationsTable creates the schema_migrations table if it does not already exist.
func (db *DB) ensureMigrationsTable(ctx context.Context) error {
	const stmt = `CREATE TABLE IF NOT EXISTS schema_migrations (
	version    INTEGER PRIMARY KEY,
	applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`

	_, err := db.client.ExecContext(ctx, stmt)
	return err
}

// appliedMigrations returns the set of migration versions already recorded in schema_migrations.
func (db *DB) appliedMigrations(ctx context.Context) (map[int64]bool, error) {
	rows, err := db.client.QueryContext(ctx, "SELECT version FROM schema_migrations")
	if err != nil {
		return nil, err
	}
	defer func() {
		_ = rows.Close()
	}()

	applied := make(map[int64]bool)
	for rows.Next() {
		var version int64
		if err := rows.Scan(&version); err != nil {
			return nil, err
		}
		applied[version] = true
	}

	return applied, rows.Err()
}

// applyMigration runs a single migration's statements and records it in
// schema_migrations. On any failure the transaction is rolled back.
func (db *DB) applyMigration(ctx context.Context, m migration.Migration) error {
	tx, err := db.client.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin transaction failed: %w", err)
	}
	defer func() {
		_ = tx.Rollback()
	}()

	if _, err := tx.ExecContext(ctx, m.Script); err != nil {
		return fmt.Errorf("statement execution failed: %w", err)
	}

	if _, err := tx.ExecContext(ctx, "INSERT INTO schema_migrations (version) VALUES (?)", m.Version); err != nil {
		return fmt.Errorf("recording migration failed: %w", err)
	}

	return tx.Commit()
}
