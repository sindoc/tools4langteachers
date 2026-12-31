@echo off
rem Starts the planner and opens it. The same as: python langlearning.py start
py -3 "%~dp0langlearning.py" start || pause
