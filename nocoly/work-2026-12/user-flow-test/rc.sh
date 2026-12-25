#!/bin/bash
cat work_project/rc.js - | ./e ${1:+-t $1} project
