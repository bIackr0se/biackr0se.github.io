---
title: "I Built a $7 App in 21 Lines of Bash"
date: 2026-04-11
draft: false
description: "Someone sells a clipboard cleaner for terminal users. Here is a free version in one shell script."
tags: ["tools", "macos", "terminal"]
---

## The problem

Text copied from a terminal rarely pastes cleanly into a document, a post or a Slack message. Trailing spaces come along, the indentation of the prompt stays, and ANSI colour codes show up as `[0m` fragments.

Someone built a macOS menu bar app that cleans this up, and it costs $7. However, the same cleanup fits in one shell script.

## The script

```bash
#!/bin/bash
# pasteclean - strip terminal formatting garbage from clipboard

text=$(pbpaste)

# Strip ANSI escape codes, trailing whitespace, trailing blank lines
cleaned=$(printf '%s' "$text" | \
  sed $'s/\x1b\\[[0-9;]*[a-zA-Z]//g' | \
  sed 's/[[:space:]]*$//' | \
  perl -0777 -pe 's/\n+\z/\n/')

# Dedent by the smallest indent; a first line at column 0 (a selection
# that started mid-line) does not count. Only spaces are stripped.
indent=$(printf '%s\n' "$cleaned" | grep -v '^$' | sed 's/[^ ].*//' | \
  awk '{ n = length } NR == 1 && n == 0 { next } min == "" || n < min { min = n } END { print min + 0 }')
if [ "$indent" -gt 0 ]; then
  cleaned=$(printf '%s' "$cleaned" | sed "s/^ \{1,$indent\}//")
fi

printf '%s\n' "$cleaned" | pbcopy
echo "Clipboard cleaned"
```

Save it in a folder on your `$PATH` and make it executable with `chmod +x pasteclean`.

## Usage

Copy something from the terminal, run `pasteclean`, then paste. For a hotkey, create a macOS Shortcut with a "Run Shell Script" action that calls the script, and bind it to a key such as `Cmd+Shift+V`.

## What it does

- Strips ANSI escape codes, so terminal colours and bold text disappear.
- Removes trailing whitespace from every line.
- Removes blank lines at the end.
- Removes the indentation that all lines share and keeps the indentation of nested lines.

The dedent measures the smallest indent among the copied lines. A selection often starts in the middle of a line, so its first line sits at column 0 while the rest keeps the prompt's indentation; for that reason, a first line at column 0 is left out of the count. Only leading spaces are counted and stripped; tabs stay as they are.

## Before and after

```
Before (copied):                   After (pasted):
    def hello():                   def hello():
        print("world")                 print("world")
        return True                    return True
```

The copied block also carried trailing spaces and two blank lines at the end; both are gone after the cleanup. In short: 21 lines, no cost, and nothing to update.
