# Domains

HTTP API that lists all domains and their hosting location. The domains are persisted as JSON in the filesystem.

## Configuration

| Variable    | Default              | Description                                          |
| ----------- | -------------------- | ---------------------------------------------------- |
| `PORT`      | `8080`               | HTTP port.                                           |
| `MODE`      | `dev`                | `prod`, `dev` or `test`. Use `prod` in production.   |

On start, an empty data file (`[]`) is created if it does not exist. An existing file is never overwritten.
