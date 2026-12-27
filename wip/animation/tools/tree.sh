# beftree.sh file[=source] ... : ${DEST:-/tmp/beftree} is the working tree by symlinks, with other versions of the files named (source, or origin/main's own)
rm -rf ${DEST:-/tmp/beftree}; mkdir -p ${DEST:-/tmp/beftree}/src
cd /home/user/hadal
for f in $(ls -A | grep -v '^\.git$' | grep -v '^src$'); do ln -s $PWD/$f ${DEST:-/tmp/beftree}/$f; done
(cd src; find . -type d) | while read d; do mkdir -p ${DEST:-/tmp/beftree}/src/$d; done
(cd src; find . -type f) | while read f; do ln -s $PWD/src/$f ${DEST:-/tmp/beftree}/src/$f; done
for a in "$@"; do f=${a%%=*}; rm -f ${DEST:-/tmp/beftree}/$f; if [ "$f" = "$a" ]; then git show ${REF:-origin/main}:$f > ${DEST:-/tmp/beftree}/$f; else cp ${a#*=} ${DEST:-/tmp/beftree}/$f; fi; done
