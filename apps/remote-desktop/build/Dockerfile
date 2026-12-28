FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    RESOLUTION=1920x1080x24

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        xvfb \
        x11vnc \
        novnc \
        websockify \
        lxqt \
        qterminal \
        dbus-x11 \
        gimp \
        gimp-data \
        inkscape \
        librsvg2-common \
        adwaita-icon-theme \
        hicolor-icon-theme \
        fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /tmp/.X11-unix && chmod 1777 /tmp/.X11-unix

RUN mkdir -p /home/ubuntu/data && chown ubuntu:ubuntu /home/ubuntu/data

COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod 0755 /usr/local/bin/entrypoint.sh

USER ubuntu
WORKDIR /home/ubuntu

EXPOSE 6080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
