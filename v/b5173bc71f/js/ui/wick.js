// A folded page stays unread until the player chooses to open it. Once
// returned, only pages actually read can be revisited, just as in the book.
UI.wickLog = function () {
  const count = Logbook.count(),
    entry = leaf => {
      const id = 'page.' + leaf.key,
        returned = Story.F['page.back.' + leaf.key],
        held = Story.F[id],
        read = Story.H[id];
      if (returned) return { status: 'Given back', hint: read ? 'You gave it back to Wick. There’s a copy of it in your book.' : 'You gave it back to Wick without reading it.', read };
      if (held) return {
        status: read ? 'Found and read' : 'Found',
        hint: 'Take it to Wick. One of his tables is at ' + Rooms.get(leaf.refuge).name + ', and any of them will do.',
        read, open: !read,
      };
      const realm = World.realms[leaf.region],
        site = Logbook.site(realm);
      if (site && (site.been || site.slot >= 0)) return {
        status: site.been ? 'On your chart' : 'Not found yet',
        hint: (site.slot >= 0 ? 'It’s lying close to one of Wick’s own tables. ' : '') +
          'Look for a blue flame just inside ' + (Rooms.get(site.tpl).name || 'the clearing') + '.',
      };
      const fork = site ? realm.nodes[site.from] : realm?.nodes.find(n => n.been && n.doors.some(o => !o.main && o.to < 0));
      if (fork?.been && Rooms.defs[fork.tpl]?.name) return {
        status: 'Not found yet',
        hint: 'Take the side road out of ' + Rooms.get(fork.tpl).name + '. Look for a blue flame in the next room.',
      };
      return {
        status: 'Not found yet',
        hint: (leaf.region === 'shoal' ? 'It’s on one of the side roads past Ondrel’s house. ' : 'It’s on one of the side roads in ' + leaf.name + '. You get there from the Sounding Stair. ') +
          'Look for a page that’s burning with a blue flame.',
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
    title: "Wick's lost pages",
    say: count === 3 ? 'You’ve given Wick all three pages, and he has sewn them back into the book.' : (count ? 'You’ve given back ' + count + ' of 3.' : 'You haven’t given him any of them yet.') + ' There’s one in the Shoal, one in the Parish and one in the Kelp.',
    build: m => {
      const s = Sinkers.defs.dividers;
      m.innerHTML = '<div class="lights">' + Logbook.leaves.map(leaf =>
        '<button>' + ico('last') + '<span>' + esc(leaf.name) + '</span><strong>' + entry(leaf).status + '</strong></button>'
      ).join('') + '</div><h4 class="reg">' + (count === 3 ? 'What Wick gave you' : 'What Wick gives you') + '</h4><p class="small">' +
        (count === 3 ? 'His brass dividers. ' + esc(s.rule) : 'Nacre for the first two pages, and his brass dividers for the third.') + '</p>';
      m.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
        this.tick();
        show(Logbook.leaves[i], b);
      }));
    },
  });
};

// The handbell is lowered at every landing, including the first one.
UI.ITEM.tinwhistle = ['breath', 'A tin whistle', 'Corrow, the ferryman, has been looking for this. Ring the bell wherever you see three amber lights.'];
