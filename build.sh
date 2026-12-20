#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/nui_source"
pnpm install
pnpm build
