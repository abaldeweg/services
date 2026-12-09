#!/bin/sh

set -e

CUSTOM_BASH_FILE="/usr/local/etc/bash_custom.sh"

cat << 'EOF' > "$CUSTOM_BASH_FILE"
#!/bin/bash

git config --global pull.rebase false

alias ll='ls -alF'

echo "source $CUSTOM_BASH_FILE" >> /etc/bash.bashrc
