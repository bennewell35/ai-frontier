const test = require('node:test');
const assert = require('node:assert/strict');
const levels = require('../levels');
const Game = require('../game');

test('every story has three distinct playable choices, an affordable route and reversible prompts', () => {
  for (const entry of levels) {
    assert.ok(entry.title && entry.story && entry.mission);
    assert.match(entry.art, /^(bedroom|office|boss)-[123]$/);
    assert.ok([undefined, 'access', 'agents'].includes(entry.interrupt));
    assert.equal(entry.choices.length, 3);
    assert.ok(entry.choices.some(c => (c.cash ?? 0) >= 0));
    assert.equal(new Set(entry.choices.map(c => c.label)).size, 3);
    for (const choice of entry.choices) {
      assert.ok(choice.label && choice.prompt && choice.result);
      assert.ok(choice.prompt.length <= 72);
      for (const name of ['cash','bugs','shipped']) assert.ok(Number.isInteger(choice[name] ?? 0));
    }
  }
});

test('unaffordable actions and double taps do not debit a player twice', () => {
  const g = new Game(levels);
  assert.equal(g.choose(0), true);
  assert.equal(g.choose(0), false);
  assert.equal(g.log.length, 1);
  g.next();
  g.choose(2);
  assert.equal(g.cash, 0);
  assert.equal(g.bugs, 0);
  g.next();
  assert.equal(g.choose(1), false);
  assert.equal(g.stage, 'choice');
  assert.equal(g.log.length, 2);
});

test('a fifth bug costs money or two releases, then play resumes', () => {
  for (const pay of [true,false]) {
    const g = new Game(levels);
    g.choose(2);
    g.next();
    g.choose(0);
    g.next();
    assert.equal(g.stage, 'outage');
    assert.equal(g.bugs, 5);
    g.repair(pay ? 0 : 1);
    assert.equal(g.stage, 'choice');
    assert.equal(g.level, 2);
    assert.equal(g.bugs, 1);
    assert.equal(g.shipped, pay ? 9 : 7);
    assert.equal(g.cash, pay ? 0 : 20);
    g.repair(1);
    assert.equal(g.shipped, pay ? 9 : 7);
  }
});

function finishStory(pass, random = Math.random) {
  const g = new Game(levels, random);
  for (let i = 0; i < levels.length; i++) {
    const picked = [0,1,2,1,0,2][i] ?? 0;
    assert.ok(g.choose(picked));
    g.savePrompt(i === 0 ? '   ' : '  keep going  ');
    g.next();
    if (g.stage === 'interrupt') {
      const targets = g.current.interrupt === 'agents' ? [...g.chain].reverse() :
        ['Deny access', 'Keep in sandbox', 'Reject self-approval'];
      for (const target of targets) {
        assert.ok(g.options.includes(target));
        const index = g.options.findIndex(o => (o === target) === pass);
        g.respond(index);
        if (!pass) break;
      }
      assert.equal(g.stage, 'report');
      assert.equal(g.passed, pass);
      g.next();
    }
    if (g.stage === 'outage') g.repair(1);
  }
  assert.equal(g.stage, 'review');
  g.next();
  return g;
}

test('review uses each logged choice once, including duplicate shorthand and blank defaults', () => {
  const g = finishStory(true, () => 0);
  const seen = new Set();
  for (let i = 0; i < levels.length; i++) {
    assert.equal(g.stage, 'reverse');
    const task = g.task;
    assert.equal(task.prompt, task.level === 0 ? levels[0].choices[0].prompt : 'keep going');
    seen.add(task.level);
    const right = g.answers.indexOf(levels[task.level].choices[task.index]);
    assert.notEqual(right, -1);
    g.answer(right);
    g.answer(right);
    assert.equal(g.matches, i + 1);
    g.next();
  }
  assert.equal(seen.size, levels.length);
  assert.equal(g.stage, 'end');
  assert.equal(g.won, true);
  assert.equal(g.score, g.shipped * 100 + 200 * levels.length - 50 * g.bugs);
  assert.equal(new Game(levels).log.length, 0);
});

test('one below the threshold loses, exactly the threshold wins', () => {
  for (const pass of [true,false]) {
    const g = finishStory(false);
    const target = pass ? g.goal : g.goal - 1;
    for (let i = 0; i < levels.length; i++) {
      g.answer(g.answers.findIndex(c => (c === g.solution) === (i < target)));
      g.next();
    }
    assert.equal(g.stage, 'end');
    assert.equal(g.won, pass);
  }
});

test('all affordable story routes can reach review, even with failed incidents and no cash', () => {
  // Explore a representative pair of incident strategies on every combination.
  let paths = 0;
  function play(path, pass) {
    const g = new Game(levels);
    for (const index of path) {
      if (!g.choose(index)) return;
      g.next();
      for (let tries = 0; tries < 3 && g.stage === 'interrupt'; tries++) {
        g.respond(g.options.findIndex(o => (o === g.target) === pass));
      }
      if (g.stage === 'report') g.next();
      if (g.stage === 'outage') g.repair(1);
      assert.ok(g.cash >= 0 && g.bugs >= 0 && g.bugs < 5 && g.shipped >= 0);
    }
    if (path.length === levels.length) {
      assert.equal(g.stage, 'review');
      paths++;
    } else {
      assert.equal(g.stage, 'choice');
      for (const i of [0,1,2]) play([...path,i], pass);
    }
  }
  for (const pass of [true,false]) play([], pass);
  assert.ok(paths > 100);
});
