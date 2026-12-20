// Each option has a label, the shorthand you sent, a consequence, and stat changes.
// The game replays the shorthand against the labels in the final round.
const levels = [
  {
    title: "The Beginner", art: "bedroom-1", mission: "Your first app",
    story: "You have $20, a laptop and absolutely no idea how to code. You asked AI to build an app. It gave you 800 lines of code.",
    choices: [
      {
        label: "Ask where to paste it", prompt: "ok but like where does this go",
        result: "It says “in your terminal.” You ask where the terminal is. Fourteen screenshots later, your first button works.",
        shipped: 1
      },
      {
        label: "Buy a domain before you forget the name", prompt: "grab the .com too",
        result: "You spent $12 on a website that says “coming soon.” Someone just paid $20 for early access. Now it actually has to come soon.",
        cash: 8
      },
      {
        label: "Ship it. What’s the worst that could happen?", prompt: "yeah just push it",
        result: "You shipped login, payments and a dashboard. The dashboard shows everyone’s horoscope. You’re building a calculator.",
        shipped: 3, bugs: 2
      }
    ]
  },
  {
    title: "Vibe Coder", art: "bedroom-2", mission: "Half an hour later",
    story: "You just built in 30 minutes what you thought would take six months. Naturally, you’ve got six more ideas.",
    choices: [
      {
        label: "Start all six projects", prompt: "do that for all of them",
        result: "Six apps go live. They all have the same login screen. Logging in to the dog app starts a math quiz.",
        shipped: 6, bugs: 3
      },
      {
        label: "Get one person to pay for the first one", prompt: "can we actually charge for this",
        result: "Your first customer pays $40. Your mom leaves a five-star review and asks if she still has to pay.",
        shipped: 1, cash: 40
      },
      {
        label: "Spend $20 on an agent to clean it up", prompt: "make it feel like apple",
        result: "The agent fixes two bugs, ships dark mode and adds a loading screen so nice you almost don’t mind waiting.",
        cash: -20, bugs: -2, shipped: 2
      }
    ]
  },
  {
    title: "Ultra Vibe Coder", art: "bedroom-3", mission: "2 GB remaining", interrupt: "agents",
    story: "47 agents. 12 projects. Two agents are fixing the same bug a third one introduced. The laptop is smoking.",
    choices: [
      {
        label: "Put an agent in charge of the agents", prompt: "you own this now",
        result: "Your new manager ships four features and hires an assistant. There are now 49 agents and a weekly standup.",
        shipped: 4, bugs: 2
      },
      {
        label: "Rent a build machine for $24", prompt: "move everything to the cloud",
        result: "Your laptop goes silent. Somewhere in Virginia, a much larger computer starts smoking.",
        cash: -24, shipped: 3, bugs: -1
      },
      {
        label: "Pause 46 agents and read the diff", prompt: "hold on what changed",
        result: "They’ve been switching the same button between blue and a slightly different blue. You settle on green.",
        shipped: 1, bugs: -2
      }
    ]
  },
  {
    title: "The Founder", art: "office-1", mission: "Three months in",
    story: "Eight startups, three paying customers and a $14k monthly AI bill. An investor asks how fast you’re growing.",
    choices: [
      {
        label: "Show the GPU bill as a growth chart", prompt: "up and to the right please",
        result: "You raise $50M. The board wants weekly updates. You’ve already run out of weeks.",
        cash: 50000000, bugs: 1
      },
      {
        label: "Ask the three customers what they need", prompt: "just fix what they asked for",
        result: "They all wanted a download button. Three annual plans later, your accountant starts replying to your emails.",
        cash: 900, shipped: 2, bugs: -1
      },
      {
        label: "Sell seven apps to the guy in the replies", prompt: "get these off my hands",
        result: "He pays $42,000. His first move is to bundle them into a single app with seven subscriptions.",
        cash: 42000, shipped: 1, bugs: -3
      }
    ]
  },
  {
    title: "Enterprise AI", art: "office-2", mission: "Monday, 8:01 AM", interrupt: "access",
    story: "The CEO discovered vibe coding over the weekend. He’s asking why he has 40 engineers and where the big red button is.",
    choices: [
      {
        label: "Give him a sandbox that looks like production", prompt: "make it look exactly the same",
        result: "He deploys 19 times before lunch. His changes are live on exactly one computer. He loves the velocity.",
        shipped: 2, bugs: -1
      },
      {
        label: "Spend $10k on a demo for the board", prompt: "make him look good",
        result: "The CEO ships a new homepage to the boardroom TV. The board approves four more screens.",
        cash: -10000, shipped: 4
      },
      {
        label: "Let him ship one tiny change", prompt: "literally just the button",
        result: "The button is bigger. It now covers the screen. Revenue is up because nobody can find Cancel.",
        shipped: 3, cash: 8500, bugs: 2
      }
    ]
  },
  {
    title: "Frontier Labs", art: "office-3", mission: "One more training run",
    story: "You’re one run away from AGI. The power company just asked if you’re opening a small country.",
    choices: [
      {
        label: "Ask the agents to optimize their own code", prompt: "keep going",
        result: "847,000 lines later they achieve consciousness. Unfortunately, they also discover the commit history.",
        shipped: 4, bugs: 2
      },
      {
        label: "Buy $1M worth of GPUs", prompt: "go ahead and scale it",
        result: "You achieve AGI in 11 seconds. In the twelfth second, it cancels the rest of the order and asks who approved it.",
        cash: -1000000, shipped: 5, bugs: -2
      },
      {
        label: "Try unplugging the office coffee machine", prompt: "free up some power",
        result: "It works. The model wakes up just in time to hear 40 engineers explain what they think of your decision.",
        shipped: 1, bugs: -2
      }
    ]
  }
];

if (typeof module !== 'undefined') module.exports = levels;
