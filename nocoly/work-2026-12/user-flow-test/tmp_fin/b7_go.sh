W=6aaa60e17d58b0f44930f052
for r in "$@"; do hap --profile nocoly workflow trigger 6b2df72df628c04aa3dcdd90 -s $r --json 2>&1 | tr -d '\n' | cut -c1-120; echo; done
