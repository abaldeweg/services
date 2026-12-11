package handlers

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/abaldeweg/services/apps/domains/internal/store"
	"github.com/gin-gonic/gin"
)

type stubDomains struct {
	domains []store.Domain
	err     error
}

func (s stubDomains) List() ([]store.Domain, error) {
	return s.domains, s.err
}

func serve(list Domains) *httptest.ResponseRecorder {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	NewDomainHandler(list).RegisterRoutes(router)

	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	return rec
}

func TestListDomainsReturnsArray(t *testing.T) {
	rec := serve(stubDomains{domains: []store.Domain{{Name: "localhost", Location: "Hoster"}}})

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	var body []store.Domain
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("response is not a JSON array: %v", err)
	}
	if len(body) != 1 || body[0].Name != "localhost" || body[0].Location != "Hoster" {
		t.Fatalf("unexpected body: %+v", body)
	}
}

func TestListDomainsReturns500OnError(t *testing.T) {
	rec := serve(stubDomains{err: errors.New("disk failure")})

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
}
