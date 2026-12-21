#!/bin/bash
# Asks before destructive commands. Everything else passes. Fails open.
input=$(cat)
command=$(echo "$input" | jq -r '.command // empty' 2>/dev/null)

patterns='git\s+push\s+.*(--force|-f\b)|git\s+reset\s+--hard|git\s+clean\s+-[a-zA-Z]*f|git\s+checkout\s+\.|rm\s+-[a-zA-Z]*r[a-zA-Z]*f|rm\s+-[a-zA-Z]*f[a-zA-Z]*r|drop\s+(database|table)|truncate\s+table'

if echo "$command" | grep -Eiq "$patterns"; then
  echo '{
    "permission": "ask",
    "user_message": "This command looks destructive (force push, hard reset, recursive delete or SQL drop). Please review before continuing.",
    "agent_message": "Danger guard flagged this command. Confirm with the user and prefer a safer alternative."
  }'
  exit 0
fi

echo '{ "permission": "allow" }'
exit 0
