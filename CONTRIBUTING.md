# Add a scene

1. Fork and clone the repo. Open `index.html` to check your starting point.
2. Append an object to the array in `levels.js`. The final review automatically picks up the new prompts. Reuse an existing illustration, such as `office-2`. Keep the story short enough to read on a phone.
3. Give the player three different moves, including one that works with zero cash. A **label** is what the player wants. The **prompt** is the absurd shorthand they might use. A **result** is the punchline. Optional cash, shipped and bugs fields are integer changes. Mention any price in the label.
4. Test with `node --test tests/*.test.js`. Play through your scene on a narrow screen and with a keyboard. Check what happens when you are broke or one bug from an outage. Make sure the final review can recover the original move.
5. Open a pull request with the joke, the tradeoff, and what you played through. A screenshot helps for visual changes.

For example, insert this object just before the closing bracket of the levels array, with a comma after the previous entry.

```js
{
  title: "Demo Day", art: "office-2", mission: "Live in 10 seconds",
  story: "The demo only works on your laptop. The investor asks if it scales.",
  choices: [
    {
      label: "Zoom the browser to 200%", prompt: "make it bigger",
      result: "The investor can finally read the pricing. He buys a subscription.", cash: 20
    },
    {
      label: "Spend $20 on a second laptop", prompt: "double our capacity",
      result: "You now support two simultaneous users.", cash: -20, shipped: 2
    },
    {
      label: "Open 80 tabs", prompt: "stress test it",
      result: "The fan drowns out the question. You ship anyway.", shipped: 3, bugs: 2
    }
  ]
}
```

Use original, all-ages material. Leave private workplace details, real client data, keys, trackers and network dependencies out of the game. Include redistribution terms for any new assets. Contributions use the project license.
