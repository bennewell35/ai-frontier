# The AI Frontier

You have $20, a laptop and absolutely no idea how to code. In a few minutes, you'll have 47 agents, a smoking computer and a CEO asking for production access.

**[The original pitch by Ben Newell](https://x.com/ben_ai_eng/status/2134468196048556542)** · [Nader's game challenge](https://x.com/dabit3/status/2134324657268682811) · [Add a level](CONTRIBUTING.md)

An independent, single-player browser comedy. Pick a move, log what you told your agent and remember what you meant. Your performance review gets weird.

![Three stages of a coding career at the same increasingly chaotic desk](art/bedroom.png)

## Play locally

Download and unzip this repository. Open `index.html` in your browser. No package install, backend or API key.

- Tap an option, press 1–3, or use the arrow keys and Enter. Open **?** to restart or turn off the shortcuts. Sound is optional.
- Every move has a scripted outcome. Spend cash to unlock better moves. End a level with five bugs and you'll owe $20 for a hotfix or give up two releases.
- Keep the suggested one-liners or rewrite them. The game uses your wording later. Everything stays in memory until you refresh or restart.
- Ship as much as you can. Your score is 100 per release, plus 200 per correct match, minus 50 per open bug. Match at least four of the six prompts to keep your job.
- Copy score shares only the score summary to your clipboard. You decide where to paste it.

## Build your own level

The story lives in [levels.js](levels.js), the rules in [game.js](game.js) and the screens in [ui.js](ui.js). The game runs directly from those files. Run `node --test tests/*.test.js` with Node 20 or later to check the rules.

Fork the repo and send a small pull request with your level. What's the funniest thing your agent has taken literally? Keep the details fictional.

## License and credits

[MIT](LICENSE) covers the code, story and the rights we can grant in the original game artwork. The illustrations were generated for this project. The bundled [Jersey 10](fonts/jersey10-OFL.txt), [Space Mono](fonts/spacemono-OFL.txt) and [Outfit](fonts/outfit-OFL.txt) fonts come from [Google Fonts](https://github.com/google/fonts) under their respective SIL Open Font Licenses.

This is an independent implementation of the idea posted on X. It isn't an official FeatureCreep release.
