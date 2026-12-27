#!/bin/bash
# a clean copy of the working tree to test while the original is being edited
rm -rf /tmp/wt; mkdir -p /tmp/wt; cd /home/user/hadal; tar cf - --exclude=./.git --exclude=./dist --exclude=./site --exclude=./single --exclude=./v . | tar xf - -C /tmp/wt
ln -sfn /home/user/hadal/v /tmp/wt/v
