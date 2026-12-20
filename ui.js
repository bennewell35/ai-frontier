'use strict';

const byId = id => document.getElementById(id);
const actions = byId('actions');
const extra = byId('extra');
const guide = byId('guide');
const audio = byId('audio');
const pad = n => String(n).padStart(2, '0');
let game = new Game(levels);
let sound;
let active;
let lastPress = -Infinity;

function money(n) {
  const value = Math.abs(n);
  if (value < 10000) return '$' + value.toLocaleString('en-US');
  const unit = value >= 1000000 ? 1000000 : 1000;
  return '$' + +(value / unit).toFixed(1) + (unit === 1000 ? 'k' : 'M');
}

function chirp(notes) {
  if (!sound || audio.getAttribute('aria-pressed') !== 'true') return;
  notes.forEach((note, i) => {
    const at = sound.currentTime + i * 0.075;
    const gain = sound.createGain();
    const wave = sound.createOscillator();
    wave.type = 'square';
    wave.frequency.value = note;
    gain.gain.setValueAtTime(0.025, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
    wave.connect(gain).connect(sound.destination);
    wave.start(at);
    wave.stop(at + 0.13);
  });
}

audio.onclick = () => {
  const enabled = audio.getAttribute('aria-pressed') !== 'true';
  if (enabled) {
    try {
      sound ||= new AudioContext();
      sound.resume().catch(() => { byId('notice').textContent = 'Audio unavailable.'; });
    } catch { byId('notice').textContent = 'Audio unavailable.'; return; }
  }
  audio.setAttribute('aria-pressed', String(enabled));
  audio.title = enabled ? 'Mute sound' : 'Turn sound on';
  chirp([523, 784]);
};

byId('help').onclick = () => {
  byId('restart').textContent = 'Restart run';
  guide.showModal();
};
byId('restart').onclick = event => {
  if (event.target.textContent === 'Restart run') {
    event.target.textContent = 'Restart and lose this run?';
  } else {
    guide.close();
    reset();
  }
};

function reset() {
  game = new Game(levels);
  render();
}

function add(parent, tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
}

function highlight(el) {
  active?.classList.remove('active');
  active = el;
  active?.classList.add('active');
}

function button(label, fn, disabled = false) {
  const el = add(actions, 'button', null, 'pick');
  el.type = 'button';
  el.disabled = disabled;
  const key = String(actions.children.length);
  add(el, 'kbd', key).setAttribute('aria-hidden', 'true');
  add(el, 'span', label);
  if (disabled) return;
  if (!active) highlight(el);
  el.onpointerenter = e => { if (e.pointerType === 'mouse') highlight(el); };
  el.onfocus = () => highlight(el);
  el.onclick = () => {
    // A second tap on the same spot shouldn't also choose the next action.
    if (performance.now() - lastPress < 160) return;
    lastPress = performance.now();
    fn();
    if (el.isConnected) return;
    const failed = game.stage === 'outage' || (game.stage === 'report' && !game.passed)
      || (game.stage === 'answer' && !game.correct);
    chirp(failed ? [260, 146] : game.stage === 'end' && game.won ? [392, 523, 659, 784] : [392, 523]);
  };
}

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || guide.open) return;
  if (event.target.matches('input,textarea,button.icon')) return;
  const enabled = [...actions.children].filter(el => !el.disabled);
  if (!enabled.length) return;
  const index = enabled.indexOf(active);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    enabled[(index + direction + enabled.length) % enabled.length].focus();
  } else if (event.key === 'Enter' && !event.target.matches('button')) {
    event.preventDefault();
    if (!event.repeat) active?.click();
  } else if (byId('keys').checked && /^[123]$/.test(event.key) && !event.repeat) {
    actions.children[Number(event.key) - 1]?.click();
  }
});

function scene(title, art, progress, total, label) {
  byId('scene').dataset.art = art;
  byId('level').textContent = label || 'Level ' + pad(progress) + ' / ' + pad(total);
  byId('title').textContent = title;
  byId('title').classList.toggle('long', title.length > 13);
  const bars = byId('progress');
  bars.replaceChildren();
  for (let i = 0; i < total; i++) add(bars, 'i', null, i < progress ? 'lit' : '');
}

function stats() {
  byId('cash').textContent = money(game.cash);
  byId('cash').title = '$' + game.cash.toLocaleString('en-US');
  byId('shipped').textContent = game.shipped;
  byId('bugs').textContent = game.bugs + '/' + game.limit;
  byId('bugs').classList.toggle('warn', game.bugs >= 4);
}

function story(mission, text, warn = false) {
  byId('mission').textContent = mission;
  byId('mission').classList.toggle('bad', warn);
  byId('story').textContent = text;
}

function showChange() {
  const row = add(extra, 'div', null, 'delta');
  game.delta.forEach((n, i) => {
    if (!n) return;
    const change = [money(n), Math.abs(n) + ' shipped', Math.abs(n) + (Math.abs(n) === 1 ? ' bug' : ' bugs')];
    const bad = i === 2 ? n > 0 : n < 0;
    add(row, 'span', (n < 0 ? '−' : '+') + change[i], bad ? 'bad' : '');
  });
}

function forward(text = 'Continue') {
  button(text, () => { game.next(); render(); });
}

function logEntry() {
  const entry = game.log.at(-1);
  const choice = game.current.choices[entry.index];
  story('Agent reply', choice.result);
  const field = add(extra, 'div', null, 'prompt');
  add(field, 'label', 'Your prompt (editable)').htmlFor = 'message';
  const input = add(field, 'input');
  input.id = 'message';
  input.autocomplete = 'off';
  input.maxLength = 72;
  input.value = entry.prompt;
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing && !e.repeat) {
      e.preventDefault();
      actions.firstElementChild.click();
    }
  };
  showChange();
  button('Log prompt and continue', () => {
    game.savePrompt(input.value);
    game.next();
    render();
  });
}

function interrupt() {
  if (game.current.interrupt === 'agents') {
    story('Stop the loop · ' + (game.step + 1) + '/3',
      'Each bot launched the next. Stop them in reverse order, starting at the right.');
    add(extra, 'p', game.chain.join(' → '));
  } else {
    const messages = [
      'The CEO requests production access. Keep him out.',
      '“It’s just for the demo.” Give him a safe place to experiment.',
      'The CEO approved his own request. Stop the deploy.'
    ];
    story('Access request · ' + (game.step + 1) + '/3', messages[game.step]);
  }
  game.options.forEach((option, i) => button(option, () => { game.respond(i); render(); }));
}

function finish() {
  const perfect = game.matches === game.log.length;
  const title = perfect ? 'Human Verified' : game.won ? 'Still Employed' : 'Reassigned';
  scene(title, game.won ? 'boss-3' : 'boss-1', game.matches, game.log.length, 'Run complete');
  story(game.score + ' points · ' + game.matches + '/' + game.log.length + ' matched',
    perfect ? 'You understood every prompt. The agents promote you to Head of Knowing What You Meant. The cat gets equity.'
    : game.won ? 'The agents agree to keep you around. Somebody has to explain what “make it pop” means.'
    : 'The cat got your job. You’re now the little typing dots people stare at while the AI thinks.', !game.won);
  const summary = 'the ai frontier · ' + game.score + ' pts · ' + game.shipped + ' shipped · ' +
    game.bugs + ' bugs · understood ' + game.matches + '/' + game.log.length + ' of my own prompts. ' + title.toLowerCase() + '.';
  button('Play again', reset);
  button('Copy score', async () => {
    const notice = byId('notice');
    const run = game;
    try {
      await navigator.clipboard.writeText(summary);
      if (game === run) notice.textContent = 'Score copied. Your prompts are private.';
    } catch {
      if (game !== run) return;
      notice.textContent = 'Select and copy your score';
      const box = add(notice, 'textarea');
      box.readOnly = true;
      box.setAttribute('aria-label', 'Your score');
      box.value = summary;
      box.select();
    }
  });
}

function render(first = false) {
  actions.replaceChildren();
  extra.replaceChildren();
  byId('notice').replaceChildren();
  active = null;
  stats();
  const count = game.levels.length;
  const current = game.current;
  if (current) scene(current.title, current.art, game.level + 1, count + 1);
  switch (game.stage) {
    case 'choice':
      story(current.mission, current.story);
      current.choices.forEach((option, i) => {
        const locked = game.cash + (option.cash || 0) < 0;
        button(option.label + (locked ? ' · Short on cash' : ''), () => {
          if (game.choose(i)) render();
        }, locked);
      });
      break;
    case 'log': logEntry(); break;
    case 'interrupt': interrupt(); break;
    case 'report': {
      const agents = current.interrupt === 'agents';
      story(game.passed ? 'Crisis averted' : 'Incident report',
        game.passed
          ? agents ? 'The laptop fan stops. You can hear birds again.' : 'Production is safe. The CEO has deployed a second sandbox inside the first one.'
          : agents ? 'An orphaned agent builds a second copy of your app. It has the same bug.' : 'The CEO just changed every password reset button to “Subscribe”.',
        !game.passed);
      showChange();
      forward();
      break;
    }
    case 'outage':
      story('5 bugs · Production is down', 'The status page is down too. Fix four bugs to get back online.', true);
      button('Pay $20 for a hotfix', () => { game.repair(0); render(); }, game.cash < 20);
      button('Roll back ' + Math.min(2, game.shipped) + ' releases', () => { game.repair(1); render(); });
      break;
    case 'review':
      scene('Final Boss', 'boss-1', count + 1, count + 1);
      story('Performance review', 'Your agents wrote 847,000 lines of code. You said “keep going” ' + game.keepGoing + ' times. They want to know what you do here.');
      forward('Tell them to try doing your job');
      break;
    case 'reverse':
      scene('You’re the AI', 'boss-2', game.round + 1, count, 'Prompt ' + pad(game.round + 1) + ' / ' + pad(count));
      story('What did you mean? · ' + game.matches + ' correct', '“' + game.task.prompt + '”');
      game.answers.forEach((option, i) => button(option.label, () => { game.answer(i); render(); }));
      break;
    case 'answer':
      scene('You’re the AI', 'boss-2', game.round + 1, count, 'Prompt ' + pad(game.round + 1) + ' / ' + pad(count));
      story(game.correct ? 'Got it · +200 pts' : 'Lost in translation',
        game.correct ? '“' + game.task.prompt + '” meant “' + game.solution.label + '”.'
          : 'Apparently you meant “' + game.solution.label + '”.', !game.correct);
      add(extra, 'p', game.matches + ' matched. ' + (game.won ? 'Your job is safe.' : 'You need ' + game.goal + ' to keep your job.'));
      forward(game.round + 1 === count ? 'Get your review' : 'Next prompt');
      break;
    case 'end': finish(); break;
  }
  if (!first) {
    const panel = byId('play');
    panel.classList.remove('arrive');
    const rect = panel.getBoundingClientRect();
    panel.classList.add('arrive');
    byId('mission').focus({preventScroll:true});
    if (rect.top < 0 || rect.bottom > innerHeight) {
      panel.scrollIntoView({block:'nearest'});
    } else if (document.querySelector('main').offsetHeight <= innerHeight) window.scrollTo(0, 0);
  }
}
render(true);
