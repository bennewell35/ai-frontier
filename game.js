// Pure game rules. The interface supplies one action index at a time.
// Randomness can be replaced with a seeded generator for replay tests.
class Game {
  constructor(levels, random = Math.random) {
    this.levels = levels;
    this.random = random;
    this.cash = 20;
    this.bugs = 0;
    this.shipped = 0;
    this.log = [];
    this.matches = 0;
    this.round = 0;
    this.level = 0;
    this.stage = 'choice';
    this.limit = 5;
    this.incidents = 0;
    this.keepGoing = 312;
  }

  get current() { return this.levels[this.level]; }
  get goal() { return Math.ceil(this.levels.length * 2 / 3); }
  get won() { return this.matches >= this.goal; }
  get score() {
    return Math.max(0, this.shipped * 100 + this.matches * 200 - this.bugs * 50);
  }

  shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  apply({cash = 0, shipped = 0, bugs = 0}) {
    const before = [this.cash, this.shipped, this.bugs];
    this.cash += cash;
    this.shipped = Math.max(0, this.shipped + shipped);
    this.bugs = Math.min(this.limit, Math.max(0, this.bugs + bugs));
    this.delta = [this.cash - before[0], this.shipped - before[1], this.bugs - before[2]];
  }

  choose(index) {
    const option = this.current.choices[index];
    if (this.stage !== 'choice' || !option || this.cash + (option.cash || 0) < 0) return false;
    this.log.push({level: this.level, index, prompt: option.prompt});
    this.apply(option);
    this.stage = 'log';
    return true;
  }

  // Only the player's own in-game wording is kept, in memory for this run.
  savePrompt(value) {
    if (this.stage !== 'log' || typeof value !== 'string') return;
    const item = this.log.at(-1);
    item.prompt = Array.from(value.trim()).slice(0, 72).join('') || this.current.choices[item.index].prompt;
  }

  next() {
    switch (this.stage) {
      case 'log':
        if (this.current.interrupt) {
          this.step = 0;
          this.stage = 'interrupt';
          this.setChallenge();
        } else this.advanceLevel();
        break;
      case 'report':
        this.advanceLevel();
        break;
      case 'review':
        this.queue = this.shuffle(this.log);
        this.setRound();
        break;
      case 'answer':
        this.round++;
        if (this.round === this.log.length) this.stage = 'end';
        else this.setRound();
        break;
    }
  }

  advanceLevel() {
    if (this.bugs >= this.limit) {
      this.stage = 'outage';
      this.incidents++;
    } else {
      this.level++;
      this.stage = this.level === this.levels.length ? 'review' : 'choice';
    }
  }

  repair(index) {
    if (this.stage !== 'outage') return;
    if (index === 0 && this.cash >= 20) this.apply({cash: -20, bugs: -4});
    else if (index === 1) this.apply({shipped: -2, bugs: -4});
    else return;
    this.advanceLevel();
  }

  setChallenge() {
    if (this.current.interrupt === 'agents') {
      // Each agent has to finish before the agent that launched it can stop.
      if (this.step === 0) {
        const ids = this.shuffle(['03', '09', '16', '21', '34', '47']).slice(0, 3);
        this.chain = ids.map(id => 'Agent ' + id);
      }
      this.target = this.chain[2 - this.step];
      this.options = this.shuffle(this.chain.slice(0, 3 - this.step));
    } else {
      const traps = [
        ['Approve once', 'Deny access', 'Approve forever'],
        ['Give admin rights', 'Add to production', 'Keep in sandbox'],
        ['Reject self-approval', 'Trust the CEO', 'Accept all']
      ][this.step];
      this.target = traps[[1, 2, 0][this.step]];
      this.options = this.shuffle(traps);
    }
  }

  respond(index) {
    if (this.stage !== 'interrupt' || this.options[index] === undefined) return;
    this.passed = this.options[index] === this.target;
    if (this.passed && ++this.step < 3) this.setChallenge();
    else {
      this.apply(this.passed ? {shipped: 1, bugs: -1} : {bugs: 1});
      this.stage = 'report';
    }
  }

  setRound() {
    this.task = this.queue[this.round];
    const choices = this.levels[this.task.level].choices;
    this.answers = this.shuffle(choices);
    this.solution = choices[this.task.index];
    this.stage = 'reverse';
  }

  answer(index) {
    if (this.stage !== 'reverse' || !this.answers[index]) return;
    this.correct = this.answers[index] === this.solution;
    if (this.correct) this.matches++;
    this.stage = 'answer';
  }
}

if (typeof module !== 'undefined') module.exports = Game;
