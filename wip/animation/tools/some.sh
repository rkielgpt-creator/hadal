# some.sh name...: these tests only, four at a time
cd /home/user/hadal; mkdir -p /tmp/t; run(){ n=$1; shift; timeout 550 "$@" >/tmp/t/$n 2>&1; echo "$n rc=$? $(tail -1 /tmp/t/$n | cut -c1-110)"; }; export -f run
printf '%s\n' "$@" | xargs -P4 -I{} bash -c 'case {} in SIM) run sim node tests/simulation.mjs 0;; ANI) run ani node tests/animation.mjs 60 0;; GEN) run gen node tools/tests/gen_names.mjs;; CON) run contacts node tools/dry.mjs tests/contacts.mjs --seed 112;; *) run {} node tools/dry.mjs tests/{}.js --seed 112;; esac'
