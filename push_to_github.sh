#!/bin/sh
set -eu
cd "$(dirname "$0")"
git init
git branch -M main
git add .
git commit -m "feat: add KhatFarar racing prototype"
gh repo create miladmahmoudinia-prog/KhatFarar --private --source=. --remote=origin --push
