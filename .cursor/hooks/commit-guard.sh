#!/bin/bash
# Warns when a git commit carries Cursor/AI attribution. Fails open.
input=$(cat)
command=$(echo "$input" | jq -r '.command // empty' 2>/dev/null)

# Plumbing route (commit-tree) is the approved way; let it through.
if echo "$command" | grep -q 'commit-tree'; then
  echo '{ "permission": "allow" }'
  exit 0
fi

if echo "$command" | grep -Eiq 'co-authored-by|generated (with|by)|cursoragent@|grok build|cursor <'; then
  echo '{
    "permission": "ask",
    "user_message": "This commit message contains Cursor/AI attribution, which the project forbids. Review before continuing.",
    "agent_message": "Commit guard: remove any Co-authored-by or AI attribution. Prefer the commit-tree plus update-ref route and verify with git log -1 --format=%B."
  }'
  exit 0
fi

echo '{
  "permission": "allow",
  "agent_message": "Reminder: after committing, run git log -1 --format=%B and remove any tool-added Co-authored-by trailer (use commit-tree if needed)."
}'
exit 0
