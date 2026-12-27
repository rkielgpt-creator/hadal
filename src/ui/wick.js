// A folded page stays unread until the player chooses to open it. Once
// returned, only pages actually read can be revisited, just as in the book.
UI.wickLog = function () {
  const count = Logbook.count(),
    entry = leaf => {
      const id = 'page.' + leaf.key,
        returned = Story.F['page.back.' + leaf.key],
        held = Story.F[id],
        read = Story.H[id];
      if (returned) return { status: 'Returned', hint: read ? 'You kept a copy in the book.' : 'You gave it back with both folds still good.', read };
      if (held) return {
        status: read ? 'Read' : 'Folded',
        hint: 'Find Wick at ' + Rooms.get(leaf.refuge).name + '. He takes pages at any of his tables.',
        read, open: !read,
      };
      const realm = World.realms[leaf.region],
        site = Logbook.site(realm);
      if (site && (site.been || site.slot >= 0)) return {
        status: site.been ? 'On the chart' : 'Washed ashore',
        hint: (site.slot >= 0 ? 'The tide brought it to Wick’s doorstep. ' : '') +
          'Look for a blue flame just inside ' + (Rooms.get(site.tpl).name || 'the clearing') + '.',
      };
      const fork = site ? realm.nodes[site.from] : realm?.nodes.find(n => n.been && n.doors.some(o => !o.main && o.to < 0));
      if (fork?.been && Rooms.defs[fork.tpl]?.name) return {
        status: 'Missing',
        hint: 'Try the side road out of ' + Rooms.get(fork.tpl).name + '. Look for a blue flame in the next room.',
      };
      return {
        status: 'Missing',
        hint: (leaf.region === 'shoal' ? 'Follow the current at the first light. ' : 'Cross to ' + leaf.name + ' from the Sounding Stair. ') +
          'Explore the side roads. Look for a page burning blue.',
      };
    },
    show = (leaf, button) => {
      const q = entry(leaf), id = 'page.' + leaf.key;
      const open = async () => {
        if (q.read) await this.read(Story.get(id));
        else {
          await Story.read(id);
          button.querySelector('strong').textContent = entry(leaf).status;
          Save.soon('page');
        }
      };
      Layer.card({
        title: leaf.name,
        say: esc(q.hint),
        acts: [
          ...(q.read || q.open ? [{ t: q.read ? 'Read again' : 'Unfold and read', f: open }] : []),
          { t: 'Back' },
        ],
      });
    };
  this.screen({
    title: "Wick's log",
    say: count + ' of 3 returned. ' + (count === 3 ? 'The three leaves are sewn back in.' : 'One page washed up in each region.'),
    build: m => {
      const s = Sinkers.defs.dividers;
      m.innerHTML = '<div class="lights">' + Logbook.leaves.map(leaf =>
        '<button>' + ico('last') + '<span>' + esc(leaf.name) + '</span><strong>' + entry(leaf).status + '</strong></button>'
      ).join('') + '</div><h4 class="reg">' + (count === 3 ? 'Yours to tie' : 'In return') + '</h4><p class="small">' +
        (count === 3 ? 'Brass Dividers. ' + esc(s.rule) : 'Wick pays nacre for the first two pages. For the third, he gives you his brass dividers.') + '</p>';
      m.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
        this.tick();
        show(Logbook.leaves[i], b);
      }));
    },
  });
};

// The handbell is lowered at every landing, including the first one.
UI.ITEM.tinwhistle = ['breath', 'A tin whistle', 'It is Corrow’s. Ring his bell by the three amber lights at any landing.'];
