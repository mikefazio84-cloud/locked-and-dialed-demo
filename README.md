# Locked & Dialed

[Open the interactive demo](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/) · [Read the case study](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#case-study) · [Inspect the decision rules](engine.js)

[![Locked and Dialed. When does a spoiler stop being a spoiler? Open the interactive simulator.](assets/preview.jpg)](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/)

A viewer says, “There’s a hidden passage behind the waterfall.” At the start of a game that line could ruin a discovery. Five minutes later it could be harmless. How should a moderator know the difference?

This interactive portfolio project demonstrates how a stream companion can track individual discoveries, explain a decision and let a human correct it.

## Try it in 30 seconds

1. Start in [Live Companion](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/). The streamer knows the waterfall. The passage is still a secret.
2. Select “Mark as discovered.” The same message changes from held to allowed.
3. Select “Test next spoiler.” The crown inside the passage is still protected.
4. Open Game Memory and undo the discovery, or switch to Playthrough 2 and inspect the original message. Each playthrough has its own history.

[Moderation](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#moderation) explores a separate question. Change the sensitivity setting. The advice score stays fixed while the decision can change. Requesting tips still protects spoilers.

## How I evaluated the Twitch prototype

I’m Michael Fazio. I defined the product requirements and acceptance criteria, directed development with Claude and ChatGPT, and reviewed the results of three controlled rehearsals on my own Twitch channel in August 2026. The prototype logged decisions in observation mode and took zero actions on viewers.

| Planned messages | What the test revealed |
| ---: | --- |
| 100 | The AI classified all 79 messages routed to it as safe, including intentional violations. We changed the response format to classify the category and topic before producing a verdict. |
| 57 | The retest produced both safe and flagged decisions. We also identified a settings problem. Sensitivity could change the model’s assessment, so we moved the cutoff to a separate decision step. |
| 24 | Across two settings, all nine paired model requests and scores matched. This checked consistency under a policy change. |

These 181 planned messages were controlled tests. The paired result does not establish an accuracy rate, production readiness or performance on other channels.

## How the public demo works

The browser runs a small independent simulation with fictional chat and an original game scene. You can type a test line or choose an example with the plus button. The demo has no live model, Twitch connection, microphone access or analytics. It cannot moderate a real viewer.

- [engine.js](engine.js) separates message assessment from policy. Rules match a short list of phrases. A message containing several recognized facts stays protected until all are known. These rules can miss paraphrases and misread negations.
- [app.js](app.js) implements the inspector, two playthroughs, reversible discoveries, rule settings and history. The browser saves discoveries and settings locally. Typed chat is discarded on reload.
- [ui.js](ui.js) and [style.css](style.css) provide the responsive interface and pixel portraits. The fantasy landscape was generated for this demo. Inter is distributed under the [SIL Open Font License](assets/Inter-OFL.txt).
- [engine.test.js](engine.test.js) exercises the public rules independently of the historical Twitch results.

## Run locally

Open `index.html` in a modern browser. No installation, sign-in or API key is needed. For consistent browser storage across reloads, serve this directory over localhost.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000). Run the rule tests with Node.js 20 or newer.

```sh
node --test engine.test.js
```

The public repository contains only the simulator, its assets and tests. The Twitch integration, original project archive and private test records are excluded.
