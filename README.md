# Locked & Dialed

[Experience L&D](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/) · [The idea](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#project) · [How I built it](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/#tests)

[![Locked & Dialed by Michael Fazio. Eight hours live. One spot left.](assets/stream-assistant.jpg)](https://mikefazio84-cloud.github.io/locked-and-dialed-demo/)

I started with a spoiler. By the time a streamer could ban someone, he’d already read it. I wanted a moderator that understood how far the player had gotten. Then I wondered if the same context could help a professional streamer know when to give a viewer their attention.

**Try the demo.** A crowd arrives just as you’re choosing a teammate. Open the private alert, check the original quote and decide when to respond. Under **Other stream moments**, try the spoiler and audio examples.

I tested the moderation prototype on my own channel. I never finished the private assistant. This walkthrough uses fictional chat and scripted examples. It has no live AI, Twitch connection or real moderation powers.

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

- [The walkthrough](guide.js) links the three moments to the [stream layout](hud.css), [session](session.js) and [artwork](cinema.js).
- [Story](story.js) and [message release](party.js) apply local rules that can miss paraphrases. The [audio check](producer.js) uses sample reports from fictional viewers.
- The [previous simulator](previous.html#stream) and [producer dashboard](previous.html#streamer) remain available. The companion tests exercise that edition.
- The simulation uses generated artwork. Inter is distributed under the [SIL Open Font License](assets/Inter-OFL.txt).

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
