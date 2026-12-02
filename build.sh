#!/usr/bin/env bash
set -euo pipefail

# Builds a multi-arch image from ./Dockerfile and pushes it to a registry.
#
# This file is the same in every cp0x interface repository: copy it as is,
# together with .github/workflows/docker-image.yml and .github/CODEOWNERS.
#
#   ./build.sh <version>
#
# Environment overrides (all optional):
#   IMAGE             image name without tag   (default: the repository's Docker Hub image, see below)
#   EXTRA_TAGS        extra tags, space-separated, e.g. "latest main"
#   PLATFORMS         target platforms         (default: linux/amd64,linux/arm64)
#   EXTRA_BUILD_ARGS  anything else to pass to `docker buildx build` (e.g. cache flags in CI)
#
# Examples:
#   ./build.sh 0.1.3
#   PLATFORMS=linux/amd64 ./build.sh 0.1.3
#   IMAGE=ghcr.io/cp0x-org/pi-sky-interface EXTRA_TAGS=latest ./build.sh 0.1.3

if [ $# -ne 1 ]; then
    echo "Usage: $0 <version>"
    echo "Example: $0 0.1.3"
    exit 1
fi

VERSION="$1"
cd "$(dirname "$0")"

# Repository name: from GitHub Actions, else from the origin remote, else the folder name.
REPO="${GITHUB_REPOSITORY:-$(git remote get-url origin 2>/dev/null || true)}"
REPO="${REPO%.git}"
REPO="${REPO##*/}"
REPO="${REPO##*:}"
[ -n "$REPO" ] || REPO="$(basename "$PWD")"
REPO="$(printf '%s' "$REPO" | tr '[:upper:]' '[:lower:]')"

# Docker Hub image: cp0x/<repository>, except for images that were named differently before.
case "$REPO" in
    pi-cp0x-com)              DEFAULT_IMAGE="cp0x/pi-main" ;;
    pi-restricted-interfaces) DEFAULT_IMAGE="cp0x/pi-restricted-interface" ;;
    pi-spark-fi-interface)    DEFAULT_IMAGE="cp0x/pi-sparkfi-interface" ;;
    pi-tornado-cash)          DEFAULT_IMAGE="cp0x/pi-tornadomini-interface" ;;
    *)                        DEFAULT_IMAGE="cp0x/$REPO" ;;
esac

IMAGE="${IMAGE:-$DEFAULT_IMAGE}"
PLATFORMS="${PLATFORMS:-linux/amd64,linux/arm64}"

TAG_ARGS=(-t "$IMAGE:$VERSION")
for tag in ${EXTRA_TAGS:-}; do
    TAG_ARGS+=(-t "$IMAGE:$tag")
done

# shellcheck disable=SC2206 # intentional word splitting of extra args
EXTRA_ARGS=(${EXTRA_BUILD_ARGS:-})

echo "Building $IMAGE:$VERSION (${EXTRA_TAGS:-no extra tags}) for $PLATFORMS..."

docker buildx build \
  --platform "$PLATFORMS" \
  "${TAG_ARGS[@]}" \
  ${EXTRA_ARGS[@]+"${EXTRA_ARGS[@]}"} \
  --push \
  .

echo "✅ Successfully built and pushed $IMAGE:$VERSION"
