#!/bin/sh
# four.sh TEST [arguments…]: run one test in four parts at the same time and show what each part found.
#   ./four.sh pages.py 390x780 dark      ./four.sh monkey.py      ./four.sh shots.py 1366x768 light bear,sequoia
here=$(cd "$(dirname "$0")" && pwd)
out=${OUT:-/tmp/guide_tests}
mkdir -p "$out"
test=$1
shift
for k in 0 1 2 3; do
  timeout 170 python3 "$here/$test" $k 4 "$@" >"$out/part$k.txt" 2>&1 &
done
wait
for k in 0 1 2 3; do tail -n 40 "$out/part$k.txt" | cut -c1-500; done
