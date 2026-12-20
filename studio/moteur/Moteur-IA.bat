@echo off
setlocal
title Moteur IA - Studio ResoniX
set "DOSSIER=%LOCALAPPDATA%\StudioResoniX"
set "ACE=%DOSSIER%\ACE-Step"
set "VERSION_ACE=2e59c9d00d62c86ddb3d3b779203a20663f001f7"
set "SITE=https://groynounet.github.io/studio/moteur"
set "PATH=%USERPROFILE%\.local\bin;%PATH%"

echo.
echo   STUDIO RESONIX - MOTEUR IA
echo   --------------------------
echo   Dossier : %DOSSIER%
echo.

if not exist "%DOSSIER%" mkdir "%DOSSIER%"

if exist "%DOSSIER%\installe.txt" goto lancer

echo   Premiere fois : installation d'ACE-Step 1.5 (gratuit, licence MIT).
echo   Prevoir environ 25 Go libres et une bonne connexion.
echo   Ferme cette fenetre pour annuler.
echo.
pause

where uv >nul 2>&1
if errorlevel 1 (
  echo   [1/4] Installation de uv, qui gere Python...
  powershell -NoProfile -ExecutionPolicy ByPass -Command "irm https://astral.sh/uv/install.ps1 | iex"
)
where uv >nul 2>&1
if errorlevel 1 goto erreur

if exist "%ACE%\pyproject.toml" goto dependances
echo   [2/4] Telechargement d'ACE-Step...
curl.exe -L --fail --retry 3 -o "%DOSSIER%\ace.zip" "https://github.com/ace-step/ACE-Step-1.5/archive/%VERSION_ACE%.zip"
if errorlevel 1 goto erreur
powershell -NoProfile -Command "Expand-Archive -Force -LiteralPath '%DOSSIER%\ace.zip' -DestinationPath '%DOSSIER%\tmp'"
if errorlevel 1 goto erreur
move "%DOSSIER%\tmp\ACE-Step-1.5-%VERSION_ACE%" "%ACE%" >nul
if errorlevel 1 goto erreur
rmdir "%DOSSIER%\tmp" 2>nul
del "%DOSSIER%\ace.zip"

:dependances
echo   [3/4] Installation des composants (plusieurs Go)...
cd /d "%ACE%"
uv sync --python 3.12
if errorlevel 1 goto erreur
echo ok> "%DOSSIER%\installe.txt"
echo   [4/4] Les modeles se telechargent au premier lancement (environ 10 Go).

:lancer
cd /d "%ACE%"
curl.exe -sfL -o "%DOSSIER%\moteur.nouveau" "%SITE%/moteur.py"
if not errorlevel 1 move /y "%DOSSIER%\moteur.nouveau" "%DOSSIER%\moteur.py" >nul
if not exist "%DOSSIER%\moteur.py" goto erreur
uv run --no-sync python "%DOSSIER%\moteur.py"
echo.
echo   Le moteur s'est arrete.
pause
exit /b 0

:erreur
echo.
echo   L'installation s'est interrompue. Relance ce fichier : il reprendra ou il en etait.
echo   Si ca bloque encore, copie le texte ci-dessus et envoie-le a Claude.
pause
exit /b 1
