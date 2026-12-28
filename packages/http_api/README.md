# http_api

`http_api` offers a thin abstraction around existing tools to run an HTTP API server with router, CORS, validation, database access and optional API documentation.

## Mode

Always set `MODE=prod` in production environments for best performance and security.

The mode is set via the environment variable `MODE`. Accepted values are `dev`, `prod` and `test`. Case and surrounding whitespace are ignored.

If `MODE` is not set, it defaults to `dev`. This is not intended for production use!

| `MODE`         | Gin mode  | Swagger |
|----------------|-----------|---------|
| `dev` or empty | Debug     | on      |
| `prod`         | Release   | off     |
| `test`         | Test      | off     |

Any other value (for example `production` or a typo) causes `mode.Parse` to return an error, so the app fails at startup instead of silently running in an unintended mode.

## App-Structure

### main.go (Example)

```go
package main

import (
 "log"

 "github.com/abaldeweg/services/packages/api/internal/app"
)

// main function initializes the application and starts the server.
//
// @title           API
// @version         1.0
// @description     HTTP API Service.

// @host            127.0.0.1:8080
// @BasePath        /api/v1
func main() {
 a, err := app.NewApp()
 if err != nil {
  log.Fatalf("Error initializing application: %v", err)
 }
 if err := a.Run(); err != nil {
  log.Fatalf("Failed to start server: %v", err)
 }
}
```

### app/app.go (Example)

```go
// app/app.go
package app

import (
 "context"
 "embed"
 "fmt"
 "log"

 _ "github.com/abaldeweg/services/packages/api/internal/docs"
 "github.com/abaldeweg/services/packages/api/internal/handlers"
 "github.com/abaldeweg/services/packages/api/internal/repositories"
 _ "github.com/abaldeweg/services/packages/api/internal/validators"
 "github.com/abaldeweg/services/packages/http_api/pkg/config"
 "github.com/abaldeweg/services/packages/http_api/pkg/database/sqlite"
 "github.com/abaldeweg/services/packages/http_api/pkg/doc"
 "github.com/abaldeweg/services/packages/http_api/pkg/server"
 "github.com/abaldeweg/services/packages/http_api/pkg/validation"
 "github.com/spf13/viper"
)

// App struct holds the application's handlers, configuration,
// database connection, and HTTP router.
type App struct {
 Config *viper.Viper
 DB     *sqlite.DB
 Server *server.Server
 Doc    *doc.Doc
}

//go:embed migrations/*.sql
var SQLiteMigrations embed.FS

// NewApp initializes the application.
func NewApp() (*App, error) {
 a := &App{}

 // Config
 cfg := config.NewConfig()
 cfg.LoadEnv()
 cfg.Viper.SetDefault("CORS_ALLOW_ORIGIN", "*")
 a.Config = cfg.Viper

 // Mode
 m, err := mode.Parse(a.Config.GetString("MODE"))
 if err != nil {
  return nil, err
 }

 // Doc
 a.Doc = doc.NewDoc(m)

 // DB
 a.DB = sqlite.NewSQLite("file:app.db?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)")
 if err := a.DB.ConnectAndMigrate(SQLiteMigrations); err != nil {
  return nil, err
 }

 // Server
 srv, err := server.NewServer(8080, m)
 if err != nil {
  _ = a.DB.Close()
  return nil, fmt.Errorf("failed to initialize server: %w", err)
 }
 if err = srv.SetCORS(
  a.Config.GetString("CORS_ALLOW_ORIGIN"),
  a.Config.GetString("CORS_ALLOW_HEADERS"),
 ); err != nil {
  _ = a.DB.Close()
  return nil, fmt.Errorf("failed to set CORS: %w", err)
 }
 srv.AddMessage(a.Doc.GenerateCLIMessage(8080))
 a.Server = srv

 // Validators
 v, err := validation.NewValidator()
 if err != nil {
  _ = a.DB.Close()
  return nil, fmt.Errorf("failed to create validator: %w", err)
 }
 if err := v.RegisterValidators(); err != nil {
  _ = a.DB.Close()
  return nil, fmt.Errorf("failed to register validators: %w", err)
 }

 // Router
 a.loadRoutes()

 return a, nil
}

// Run starts the HTTP server.
func (a *App) Run() error {
 defer func() {
  if a.DB != nil {
   if err := a.DB.Close(); err != nil {
    log.Printf("Error closing database: %v", err)
   }
  }
 }()

 ctx := context.Background()
 return a.Server.Run(ctx)
}

// loadRoutes sets up the application's routes for the documentation and book handler.
func (a *App) loadRoutes() {
 // Initialize repositories
 bookRepo := repositories.NewBookRepository(a.DB.Client)

 // Initialize handlers
 bookHandler := handlers.NewBookHandler(bookRepo)

 // Register routes
 a.Doc.RegisterRoutes(a.Server.Router)
 bookHandler.RegisterRoutes(a.Server.Router)
}
```

### Handler (Example)

```go
package handlers

import (
 "context"
 "net/http"

 "github.com/abaldeweg/services/packages/api/internal/models"
 "github.com/gin-gonic/gin"
)

type BookRepository interface {
 FindAll(ctx context.Context) ([]models.Book, error)
}

type BookHandler struct {
 repo BookRepository
}

// NewBookHandler creates a new instance of BookHandler with the provided BookRepository.
func NewBookHandler(repo BookRepository) *BookHandler {
 return &BookHandler{
  repo: repo,
 }
}

func (handler *BookHandler) RegisterRoutes(router *gin.Engine) {
 books := router.Group("/api/v1/books")
 {
  books.GET("", handler.GetBooks)
 }
}

// GetBooks handles the HTTP GET request to retrieve all books from the repository and returns them in JSON format.
//
// GetBooks godoc
// @Summary      Fetch a list of books
// @Description  Returns a list of all books
// @Tags         books
// @Produce      json
// @Success      200  {object}  models.Book
// @Failure      500  {object} map[string]string
// @Router       /books [get]
func (handler *BookHandler) GetBooks(c *gin.Context) {
 books, err := handler.repo.FindAll(c.Request.Context())
 if err != nil {
  c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load books."})
  return
 }

 c.JSON(http.StatusOK, gin.H{"data": books})
}
```

### Model (Example)

```go
package models

import (
 "time"
)

type Book struct {
 ID          string    `json:"id"`
 Title       string    `json:"title"`
 Author      string    `json:"author"`
 PublishedAt time.Time `json:"published_at"`
 CreatedAt   time.Time `json:"created_at"`
}

type BookRequest struct {
 Title       string    `json:"title" binding:"required,min=1,max=255"`
 Author      string    `json:"author" binding:"required,max=255,example"`
 PublishedAt time.Time `json:"published_at" binding:"required"`
}

type BookResponse struct {
 ID          string    `json:"id"`
 Title       string    `json:"title"`
 Author      string    `json:"author"`
 PublishedAt time.Time `json:"published_at"`
 CreatedAt   time.Time `json:"created_at"`
}
```

Note: `BookRequest` uses the custom validator `example`. Custom validators are only available if the package that defines them is imported (see [Validation](#validation)). Without that import, validating a `BookRequest` panics at runtime with `Undefined validation function 'example' on field 'Author'`.

### Repository (Example)

```go
package repositories

import (
 "context"
 "database/sql"

 "github.com/abaldeweg/services/packages/api/internal/models"
)

type BookRepository struct {
 db *sql.DB
}

// NewBookRepository creates a new instance of BookRepository with the provided database connection.
func NewBookRepository(db *sql.DB) *BookRepository {
 return &BookRepository{
  db: db,
 }
}

// FindAll retrieves all books from the database.
func (r *BookRepository) FindAll(ctx context.Context) ([]models.Book, error) {
 query := `SELECT id, title, author, published_at, created_at FROM books`
 rows, err := r.db.QueryContext(ctx, query)
 if err != nil {
  return nil, err
 }
 defer rows.Close()

 books := make([]models.Book, 0)
 for rows.Next() {
  var b models.Book
  if err := rows.Scan(&b.ID, &b.Title, &b.Author, &b.PublishedAt, &b.CreatedAt); err != nil {
   return nil, err
  }
  books = append(books, b)
 }

 if err = rows.Err(); err != nil {
  return nil, err
 }
 return books, nil
}
```

## Packages

### Config

Config is using [Viper](https://pkg.go.dev/github.com/spf13/viper).

The file must have a supported file extension.

```go
// Create a new instance
config := config.NewConfig()

// Optionally, load config file, e.g., ".env", "config.yaml"
config.SetConfigFile(".env")

// Optionally, use environment variables
config.LoadEnv()

// Read the configuration files
// This is only required if a config file is set.
if err := config.ReadConfig(); err != nil {
  return nil, fmt.Errorf("failed to read config: %w", err)
 }
```

### Database

#### SQLite

```go
import "github.com/abaldeweg/services/packages/http_api/pkg/database/sqlite"

db := sqlite.NewSQLite("file:app.db")

ctx := context.Background()
if err := db.Connect(ctx); err != nil {
  return nil, fmt.Errorf("database connection failed: %w", err)
}

// Optionally, run database migrations
if err := db.Migrate(ctx, SQLiteMigrations); err != nil {
  return nil, fmt.Errorf("database migration failed: %w", err)
}
```

This can also be written as:

```go
import "github.com/abaldeweg/services/packages/http_api/pkg/database/sqlite"

a.DB = sqlite.NewSQLite("file:app.db")
 if err := a.DB.ConnectAndMigrate(SQLiteMigrations); err != nil {
  return nil, err
 }
```

Migrations must be located in a dir named "migrations".

##### SQLite Configuration & Performance

Configure performance and concurrency pragmas directly on the connection DSN:

```go
dsn := "file:app.db?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)"
a.DB = sqlite.NewSQLite(dsn)
```

Parameters:

- `_pragma=busy_timeout(5000)`: Waiting up to 5000 milliseconds for lock release.
- `_pragma=journal_mode(WAL)`: Enables Write-Ahead Logging (WAL) for improved concurrent read and write operations.

#### MongoDB

```go
import "github.com/abaldeweg/services/packages/http_api/pkg/database/mdb"

db := mdb.NewMDB("mongodb://localhost:27017/my_database")

ctx := context.Background()
if err := db.Connect(ctx); err != nil {
  return nil, fmt.Errorf("database connection failed: %w", err)
}
```

### Doc

For using the swagger documentation, install the module `go install github.com/swaggo/swag/cmd/swag@latest` and then run `swag init -o ./internal/docs` in your project root to generate the Swagger docs.

```go
import (
    "github.com/abaldeweg/services/packages/http_api/pkg/doc"
    "github.com/abaldeweg/services/packages/http_api/pkg/mode"
)

d := doc.NewDoc(mode.Dev)

// Register the routes for the Swagger documentation
d.RegisterRoutes(router)

// Generate the CLI message for accessing the Swagger documentation
d.GenerateCLIMessage(8080)
```

### Server

`NewServer` validates the port (1-65535) and returns an error if it is invalid.

`AddMessage` must be called before `Run`.

`Run` blocks until the server stops. It listens for `SIGINT` and `SIGTERM` and shuts down gracefully.

```go
import (
    "context"
    "log"

    "github.com/abaldeweg/services/packages/http_api/pkg/mode"
    "github.com/abaldeweg/services/packages/http_api/pkg/server"
)

s, err := server.NewServer(8080, mode.Dev)
if err != nil {
    log.Fatalf("Failed to create server: %v", err)
}

s.AddMessage("Server is starting...")

if err := s.Run(context.Background()); err != nil {
    log.Fatalf("Failed to start server: %v", err)
}
```

### Validation

Create a new validator instance and register custom validators.

```go
import "github.com/abaldeweg/services/packages/http_api/pkg/validation"

v, err := validation.NewValidator()
if err != nil {
 _ = a.DB.Close()
 return nil, fmt.Errorf("failed to create validator: %w", err)
}
if err := v.RegisterValidators(); err != nil {
 _ = a.DB.Close()
 return nil, fmt.Errorf("failed to register validators: %w", err)
}
```

Create a new validator in a dedicated validators package. The package name can be defined individually based on the project structure.

```go
package validators

import (
 "github.com/abaldeweg/services/packages/http_api/pkg/validation"
 "github.com/go-playground/validator/v10"
)

// validateExample validates whether the content is non-empty.
func validateExample(fl validator.FieldLevel) bool {
 content := fl.Field().String()
 return len(content) > 0
}

// init registers the example validator.
func init() {
 validation.AddValidator("example", validateExample)
}
```

Important: Custom validators register themselves in `init()`, and Go only runs `init()` of packages that are imported. The validators package must therefore be imported in the application with a blank import. The compiler does not report a missing import. Without it, the first validation of a struct that uses the custom validator panics at runtime.

```go
import _ "github.com/abaldeweg/services/packages/api/internal/validators"
```

## Middlewares

### CORS

```go
import (
    "github.com/abaldeweg/services/packages/http_api/pkg/middlewares/cors"
    "github.com/gin-gonic/gin"
)

r := gin.Default()

// Pass allowed origins and allowed headers as comma-separated strings.
// Use "*" to allow all origins. An empty origin string returns an error.
corsHandler, err := cors.CORS("http://localhost:3000, https://localhost", "Authorization, Content-Type")
if err != nil {
    return err
}
r.Use(corsHandler)
```

`CORS` returns an error for an empty or invalid origin list (e.g. origins without an `http://` or `https://` scheme). Call it before registering routes.

Used in `NewApp`, the default for `CORS_ALLOW_ORIGIN` is `*` if the variable is not set:

```go
cfg.LoadEnv()
cfg.Viper.SetDefault("CORS_ALLOW_ORIGIN", "*")
```
