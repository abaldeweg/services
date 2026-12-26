package doc

import (
	"fmt"
	"net/http"

	"github.com/abaldeweg/services/packages/http_api/pkg/mode"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files/v2"
)

// Doc represents the documentation configuration for the API.
type Doc struct {
	Mode mode.Mode
}

// NewDoc creates a new instance of Doc with the specified mode.
func NewDoc(m mode.Mode) *Doc {
	return &Doc{
		Mode: m,
	}
}

// RegisterRoutes sets up the routes for the API documentation based on the mode.
func (d *Doc) RegisterRoutes(router *gin.Engine) {
	if d.isDevMode() {
		fileServer := http.StripPrefix("/swagger/", http.FileServer(http.FS(swaggerFiles.FS)))
		router.GET("/swagger/*any", gin.WrapH(fileServer))
	}
}

// GenerateCLIMessage returns the URL for accessing the Swagger documentation
// based on the mode and port.
func (d *Doc) GenerateCLIMessage(port int) string {
	if d.isDevMode() {
		return fmt.Sprintf("Swagger-Docs available at http://127.0.0.1:%d/swagger/index.html", port)
	}
	return ""
}

// isDevMode checks if the current mode is debug mode.
func (d *Doc) isDevMode() bool {
	return d.Mode == mode.Dev
}
