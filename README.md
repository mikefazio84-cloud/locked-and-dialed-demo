# Locked & Dialed

[Try anti-spoiler chat](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/) · [Watch the 60-second demo](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#tour) · [Read the Twitch case study](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#case-study) · [Inspect the decision rules](engine.js)

[![Play blind. Keep chat open. Anti-spoiler chat that follows your playthrough.](assets/spoilers.jpg)](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/)

I wanted to play a game for the first time and still talk to everyone watching. A viewer can ruin a discovery with one sentence. Five minutes later, the same sentence might be exactly what I want to talk about.

Locked & Dialed checks chat against what the streamer has discovered on this playthrough. It hides the details that would get ahead of the player while the rest of the conversation continues.

## Try one message twice

1. Open [Live Companion](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/). Emberfox’s message is hidden. You can still read the rest of chat.
2. Choose “Simulate discovery.” The original line appears. The next message gives away a different secret and stays covered.
3. Undo the discovery or switch to Playthrough 2. The same line is protected again. Try allowing movement tips and check which secrets stay hidden.

The same memory extends beyond the game. Check last stream’s promise to Luna, see the chat behind an audio warning, or [replay the win](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#editorial) and adjust the cut around the moment people asked for a clip.

The demo uses a fictional game, scripted viewers and local rules. The Twitch rehearsals below tested the moderation component separately.

## Comparing local models

In July 2026 I ran Qwen3 4B and 8B with Ollama on a 64 GB M2 Max. Across three warm passes over 98 messages, median response times were 1.41 and 2.24 seconds. Both scored 57.6% verdict accuracy on the 66 reserved cases and missed the same two severe cases on every pass. I kept 4B for further testing and left enforcement to a person.

In a separate five-setting test, reducing the 4B context window from 262,144 to 4,096 tokens cut resident memory from 42.55 to 3.17 GB. All 196 verdicts still matched the default, including errors. These tests measured the local model separately from the simulator and the later Twitch rehearsals.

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
- [session.js](session.js) supplies the fictional events and sample answers. [workspaces.js](workspaces.js) connects those events to notices, community profiles, editable memories and the editorial queue. The sample transcript needs confirmation. Ask L&D offers a fixed set of questions.
- [broadcast.js](broadcast.js) replays a separate first playthrough using those same rules. [emberfall.js](emberfall.js) draws the original animation for the tour and adjustable clip previews. The [24-second MP4](assets/bridge.mp4) is the original bridge sequence. Adjusting the preview range saves edit points locally and leaves the download unchanged.
- Discoveries, preferences, memories, notes and clip choices stay in browser storage when available. Typed chat disappears on reload. Reset demo clears the saved demo state.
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
