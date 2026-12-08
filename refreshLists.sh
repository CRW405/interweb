#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

bash "$script_dir/createBlinksList.sh"
bash "$script_dir/createWallpapersList.sh"
bash "$script_dir/createAlbumsList.sh"
