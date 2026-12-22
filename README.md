# Locked & Dialed

[Michael Fazio’s case study](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/) · [Try the simulation](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#stream) · [Open the producer view](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#streamer)

[![79 messages. All marked safe. How a Twitch test exposed an AI moderation failure.](assets/portfolio.jpg)](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/)

I wanted to play a game for the first time and still talk to everyone watching. A message that ruins a discovery now could be the start of a great conversation a minute later. How should a moderation tool tell the difference?

I tested a moderation prototype on my own Twitch channel. The model called every message it received in the first rehearsal safe, including deliberate violations. [See what I changed and how I tested it](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#case-study).

## Take the interactive walkthrough

The browser demo is a separate simulation. Rayux is playing Emberfall for the first time. Only you can see what happens next.

1. [Open the stream](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#stream) and choose **Send spoiler**. The waterfall message stays out of Rayux’s chat.
2. Choose **Watch the reveal**. At 00:34 Rayux finds the passage and the held messages appear together.
3. Choose **Replay Pete’s $25 tip**. Pete tips at 00:18 during a jump. Rayux’s alert waits until he lands at 00:24. **Compare rules** shows how a moderator can change that decision.
4. Choose **See Rayux’s view**, then **Next decision**. A raid brings 142 people into the stream. Open **Producer rules** and select **Welcome raids first** to see the welcome move ahead of the audio check.

To experiment with your own chat, [start a fresh run](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/demo.html). Type “You can go in that waterfall” before 00:34 and again after the discovery. The same words get a different decision.

[Try a subtler case](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#crown). Rayux has heard the name of the lost crown. Can you mention it without giving away where it is?

## How I evaluated the Twitch prototype

I’m Michael Fazio. I defined the product requirements and acceptance criteria, directed development with Claude and ChatGPT, and reviewed the results of three controlled rehearsals on my own Twitch channel in August 2026. The prototype logged decisions in observation mode and took zero actions on viewers.

| Planned messages | What the test revealed |
| ---: | --- |
| 100 | The AI classified all 79 messages routed to it as safe, including intentional violations. We changed the response format to classify the category and topic before producing a verdict. |
| 57 | The retest produced both safe and flagged decisions. We also identified a settings problem. Sensitivity could change the model’s assessment, so we moved the cutoff to a separate decision step. |
| 24 | Across two settings, all nine paired model requests and scores matched. This checked consistency under a policy change. |

These 181 planned messages were controlled tests. The paired result does not establish an accuracy rate, production readiness or performance on other channels.

## Comparing local models

In July 2026 I ran Qwen3 4B and 8B with Ollama on a 64 GB M2 Max. Across three warm passes over 98 messages, median response times were 1.41 and 2.24 seconds. Both scored 57.6% verdict accuracy on the 66 reserved cases and missed the same two severe cases on every pass. I kept 4B for further testing and left enforcement to a person.

In a separate five-setting test, reducing the 4B context window from 262,144 to 4,096 tokens cut resident memory from 42.55 to 3.17 GB. All 196 verdicts still matched the default, including errors. These tests measured the local model separately from the simulator and the later Twitch rehearsals.

## How the public demo works

The scenes, streamers and chat are fictional. The simulation uses local English phrase rules that can miss paraphrases or flag harmless comments. It has no live AI model, Twitch connection, camera or microphone access. No payments or real moderation actions take place.

- [Story](story.js) and [playthrough memory](mind.js) track what Rayux has heard or discovered at each point in the replay.
- [Chat safety](safety.js), [spoiler decisions](engine.js) and [the reveal](party.js) determine which messages reach the streamer and when.
- [Alert timing](direction.js), [producer rules](producer.js) and [the dashboard](dashboard.js) turn tips, chat reports and raids into prompts Rayux can act on.
- [The interactive stream](stream.js) connects these decisions to the viewer and producer screens. The scene uses generated artwork and canvas effects. Inter is distributed under the [SIL Open Font License](assets/Inter-OFL.txt).

The [earlier walkthrough](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#original-tour) and [companion workspaces](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#companion) are also available.

## Run locally

Open `index.html` in a modern browser. No installation, sign-in or API key is needed. For consistent browser storage across reloads, serve this directory over localhost.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000). Run the rule tests with Node.js 20 or newer.

```sh
node --test *.test.js
```

The public repository contains only the simulator, its assets and tests. The Twitch integration, original project archive and private test records are excluded.
