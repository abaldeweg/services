# Remote Desktop

Containerized remote desktop (Ubuntu, LXQt, GIMP, Inkscape) served via noVNC on port `6080`.

Data is located in `/home/ubuntu/data`.

The container has no authentication of its own.

## Docker Compose Example

```yaml
# docker-compose.yml
services:
    remote-desktop:
        image: [REGISTRY]/remote-desktop:[VERSION]
        restart: always
        volumes:
        - remote_desktop_data:/home/ubuntu/data
        healthcheck:
        test: ["CMD", "wget", "-q", "--spider", "http://localhost:6080/vnc.html"]
        interval: 10s
        timeout: 5s
        retries: 3
        start_period: 20s

volumes:
    remote_desktop_data:
```
