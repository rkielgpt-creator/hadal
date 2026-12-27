// what the script says, for tools/voice/record.py:   node tools/dry.mjs tools/voice/script.js
// raw is the line as it is written, say the same with every {shown|spoken} as it is spoken
const row = l => ({ id: l.id, who: l.who || '', raw: l.raw, say: Story.spoken(l.raw), how: l.how || '', on: l.on || '', needs: [].concat(l.needs || []).join(' ') });
console.log('SCRIPT ' + JSON.stringify(Object.values(Story.L).map(row)));
