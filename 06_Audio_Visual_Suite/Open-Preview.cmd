@echo off
title OBSCURA Interactive Audio & Visual Preview
echo Starting local preview server for OBSCURA Audio & Visual Suite...
start "" "http://127.0.0.1:8765/preview.html"
python -m http.server 8765 --directory "%~dp0" --bind 127.0.0.1
