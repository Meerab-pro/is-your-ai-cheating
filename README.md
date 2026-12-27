# Is Your AI Cheating?

An AI can be right for the wrong reason. This site shows how, then lets you check with your own pictures.

**The problem.** Students, teachers and small teams can now train an image AI in minutes. It gets a high score and they trust it. But it may have learned a shortcut, like the background or a logo. It happens in serious places too: in [a 2018 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764/), AIs made to find pneumonia in X-rays could tell almost perfectly which hospital a picture came from, and did worse at other hospitals in 3 of 5 tests.

## What it does

1. **The wolf story** (`index.html`, 1 minute). An AI learns wolves and dogs live and gets 200 of 200 right. Put a dog in the snow and it says "wolf". Take the dog away and it still says "wolf". Then you fix it by changing what it learns from.
2. **The tool** (`check.html`). Add two groups of your own pictures. A small AI learns them and shows in red where it looked. There is an X-ray example too (drawings, not real X-rays).

## How the AI works

`js/ai.js` is a small neural network written from scratch, with no libraries: 32 x 32 dots, 8 filters, 16 filters, one answer. It starts from random numbers and learns in the browser with the Adam method. To see where it looks, we cover one small square at a time and measure how much the answer changes.

Pictures never leave the device. There is no server and no key.

## Results

| Dogs in snow and wolves on grass, 200 new pictures | Right |
|---|---|
| After the first lessons | 0 |
| After 200 more pictures of the same kind | 0 |
| After 200 mixed pictures | 199 |

    node --test tests/

## Limits

- The wolf, dog and X-ray pictures are drawings, so the trick is much cleaner than in real life.
- The AI is tiny. With few pictures, or hard ones, it may not learn. The page says so.
- It checks the small AI trained on your pictures, not an AI from another company.
- Never use it for real medical decisions.

## Who made what

Made for ForgeHacks, December 2026, by Meerab with Claude Code, an AI coding assistant. Claude Code suggested the idea and wrote the code, drawings, tests and text. Meerab asked for it to solve a real problem, which is why the checking tool exists.
