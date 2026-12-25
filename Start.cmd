@echo off
title Alphabetic local library
python "%~dp0serve.py"
if errorlevel 1 pause
