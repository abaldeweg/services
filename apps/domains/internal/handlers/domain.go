package handlers

import (
	"net/http"

	"github.com/abaldeweg/services/apps/domains/internal/store"
	"github.com/gin-gonic/gin"
)

// Domains provides the list of domains.
type Domains interface {
	List() ([]store.Domain, error)
}

// DomainHandler serves the domain list.
type DomainHandler struct {
	list Domains
}

// NewDomainHandler creates a DomainHandler backed by the given list.
func NewDomainHandler(list Domains) *DomainHandler {
	return &DomainHandler{list: list}
}

// RegisterRoutes registers the domain routes on the router.
func (d *DomainHandler) RegisterRoutes(router *gin.Engine) {
	router.GET("/", d.ListDomains)
}

// ListDomains handles GET / and returns all domains as a JSON array.
func (d *DomainHandler) ListDomains(c *gin.Context) {
	domains, err := d.list.List()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load domains."})
		return
	}

	c.JSON(http.StatusOK, domains)
}
