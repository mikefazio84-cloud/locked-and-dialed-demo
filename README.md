# Locked & Dialed

[Open the interactive demo](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/) · [Read the case study](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#case-study) · [Inspect the decision rules](engine.js)

[![Your stream has a memory. Open the Locked and Dialed interactive demo.](assets/stream.jpg)](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/)

Luna comes back into chat halfway through a stream. Last time, you promised her the first spot in your next co-op run. Can your stream companion find the promise, show you exactly what you said, and get out of the way?

I designed Locked & Dialed to carry context from one stream to the next. The same idea helps protect discoveries during a blind playthrough and recover a moment after the broadcast ends.

## Try three things in under a minute

1. On [Live Companion](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/), choose “Show the conversation.” Compare last stream’s promise with Luna’s message tonight. Mark the invitation handled and check [Community](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#community).
2. Choose “Test a spoiler.” Mark the hidden passage as discovered. The same chat line now passes. The crown inside is still protected. Undo a discovery in [Continuity](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#memory) or switch playthroughs to see the boundary change.
3. Choose “Find a highlight.” In the [Editorial Desk](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#editorial), compare your words with chat, adjust the time range, and keep or dismiss the moment.

You can also ask who you promised to invite, check the four messages behind an audio warning, or [allow movement tips](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#moderation) while keeping story details protected.

The public demo uses fictional broadcasts and local rules. It illustrates the broader product design. The real tests below covered moderation.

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
- [app.js](app.js) implements the inspector, two playthroughs, reversible discoveries, rule settings and history.
- [session.js](session.js) supplies the fictional events and sample answers. [workspaces.js](workspaces.js) connects those events to notices, community profiles, editable memories and the editorial queue. The sample transcript needs confirmation. No video is captured or edited.
- Discoveries, preferences, memories, notes and clip choices stay in browser storage when available. Typed chat and questions disappear on reload. Reset demo clears the saved demo state.
- [ui.js](ui.js) and [style.css](style.css) provide the responsive interface and pixel portraits. The fantasy landscape was generated for this demo. Inter is distributed under the [SIL Open Font License](assets/Inter-OFL.txt).
- [engine.test.js](engine.test.js) exercises the public rules independently of the historical Twitch results.

## Run locally

Open `index.html` in a modern browser. No installation, sign-in or API key is needed. For consistent browser storage across reloads, serve this directory over localhost.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000). Run the rule tests with Node.js 20 or newer.

```sh
node --test engine.test.js companion.test.js
```

The public repository contains only the simulator, its assets and tests. The Twitch integration, original project archive and private test records are excluded.
