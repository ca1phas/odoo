#!/bin/bash
# confirm.sh <order row id>: presses Confirm over the API
hap --profile nocoly worksheet record run-action 6ab09897e43d174ab3752d7b -b "Confirm" --row-ids "$1" -y -a 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9 2>&1 | tail -2 | cut -c1-200
