# Build stage
FROM golang:1.27 AS builder

ENV CGO_ENABLED=0

WORKDIR /app

COPY . .
RUN go mod download && go mod verify
RUN go build -v -o /app/dist/domains .

# Production stage
FROM alpine:3.24 AS prod

RUN adduser -D -u 10001 appuser

WORKDIR /app

COPY --from=builder --chown=appuser:appuser /app/dist/domains .

USER appuser

EXPOSE 8080

CMD ["./domains"]
