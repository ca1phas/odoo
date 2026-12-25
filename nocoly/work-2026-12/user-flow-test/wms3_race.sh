L=$1; A=${2:-9dd88428-f9f4-457d-802c-d6aeb46d67f1}; B=${3:-be07ed9f-fb6b-4df0-adfe-701c965d0727}
u(){ hap --profile nocoly worksheet record update 6ac323960e590eb436fe2dd9 $1 --ignore-rules -f 6ac327555e337edf2bf1bfaa='[]' -f "6ac3239c0e590eb436fe2de9=$L" 2>&1 | head -c 150; }
u $A & u $B & wait
