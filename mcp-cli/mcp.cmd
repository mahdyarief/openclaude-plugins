@echo off
REM Thin cmd launcher for mcp-cli.mjs: mcp.cmd call <server> <tool> "{...}"
node "%~dp0mcp-cli.mjs" %*
