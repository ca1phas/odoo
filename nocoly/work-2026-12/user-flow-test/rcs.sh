#!/bin/bash
cat work-sales/rc.js - | ./e -t ${1:-95} sales
