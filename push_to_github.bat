@echo off
cd /d "%~dp0"
git init || exit /b 1
git branch -M main || exit /b 1
git add . || exit /b 1
git commit -m "feat: add KhatFarar racing prototype" || exit /b 1
gh repo create miladmahmoudinia-prog/KhatFarar --private --source=. --remote=origin --push || exit /b 1
