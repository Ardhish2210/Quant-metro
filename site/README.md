# Quant Metro

An interactive companion to `../src/trading_quant_roadmap.md`. Start with a simulated order book and work through nine phases of market basics, strategy research and portfolio construction. No broker connection or real trades.

## Run locally

Use Node.js 24 or newer with npm. From `site/`:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 43673 --strictPort
```

Open [the roadmap](http://127.0.0.1:43673/) or [the first lesson](http://127.0.0.1:43673/#/learn/spread). Use Ctrl+K or Cmd+K to search. All lessons are available from the start.

The roadmap's signal board uses simulated data. Switch between Trend, Rebound and Drawdown, then move the slider to inspect a point. Use the pause button in the command bar or **Less animation** in the footer to reduce motion. The site also respects your device's motion preference.

Use **Listen** (headphones on phones) for a steady, on-device female English reading of the page. The voice and its resources load from `public/reader/` on demand. The reader takes a snapshot including folded lesson explanations and skips private notes, editors and navigation. Pick a passage or pace to restart from there. Starting a film pauses narration; starting or resuming the reader pauses video.

The [video library](http://127.0.0.1:43673/#/videos) has nine animated recaps with English narration, captions and lesson chapters. Each phase overview, final lesson and mission also includes its film. The players request movies only on playback.

Open [Practice](http://127.0.0.1:43673/#/labs/simulator) for the paper trading simulator. Start with ₹1,00,000 of virtual cash. **Play** at 1× advances the synthetic feed once per second. **Step** advances a single tick while paused. Pick Range, Volatile or Gap shock to repeat the same sequence. Changing scenarios resets the simulated account. The original guided desk is still at **Labs → Paper trading desk**.

Compare candles, SMA, Bollinger bands, RSI and ATR. Try Market, Limit, Stop or Stop-limit. Sell Bracket links a target and stop for shares you already hold. The risk calculator sizes a planned loss; it does **not** submit a stop. The model uses five depth levels, charges 0.1% per fill rounded up to the next paisa, and does not model queue priority, borrowing, short selling or exchange-specific taxes. Prices, orders and balances are fictional.

Open **Buff** in the command bar to ask about a lesson, locate a module, or get help practicing. Choose Auto, English or हिन्दी. Buff uses local course search, bilingual explanations and rules, not a remote language model. For topics with no Hindi explanation, it points to the English source. In Practice it pauses the feed and reads a snapshot of simulated balances, positions and recent execution details, not your notes. It cannot trade or predict prices. Your questions are not sent to an external service.

Course progress and the original paper trading desk use local storage for this browser and origin. Export **Progress** and **Labs → Paper trading desk** separately before switching browsers. **Practice** uses tab session storage: it survives reload but ends when you close the tab. Use **Export transactions & journal** for a JSON report of recent fills and notes. The report cannot restore the simulator. CSV inputs are handled locally.

Python cells run in fresh Web Workers. The dev and production scripts copy the Pyodide core from npm. NumPy, pandas and Matplotlib may need network access to download packages from jsDelivr. Run only trusted code.

## Content and sources

`content/lessons/phase*.ts` contains lessons, reading suggestions, roadmap line numbers and exercises. `content/strategies.ts` defines the library. `content/reference.ts` and `content/sources/` keep credited CFTC and QuantEcon quotations separate from original teaching material. `content/rates.ts` contains historical ECB USD-per-EUR reference rates, not executable quotes.

Optional reading is not required to complete the course. QuantStart did not resolve and QuantInsti was under maintenance, so both were omitted. The coverage script warns about the missing QuantStart entries. Some readings restrict automated access or require an account.

## Build and maintain

`npm run build` produces `dist/`. Serve the entire folder over HTTP(S), including `films/`, `reader/` and `python-runtime/`. Use standard MP4, WebVTT, JavaScript and WebAssembly MIME types and byte ranges for video seeking. Hash routes work on static hosting without rewrite rules. `npm run preview` serves the production build locally.

The rendered media ships with the site. No model or video encoder is needed on the deployment host. To update the films after editing `content/filmScripts.ts` or the lesson diagrams, run the following from `site/` with Node 24+ and the site dependencies already installed:

```sh
cd scripts/film
npm ci
npm run voice
npm run render
npm run verify
```

The production scripts use Kokoro `af_heart` (Apache 2.0), Canvas, and FFmpeg. The first voice run downloads the model; synthesis is local. The renderer writes self-hosted MP4s, posters and English caption tracks under `public/films/`, plus `content/films.json` with the exact lesson order and start times. `npm run verify` decodes the films and validates duration, audio and caption coverage. Intermediate speech is cached in `scripts/film/.cache/`, not deployed. See `public/reader/NOTICE` for the separate page-reader credits.

```sh
npm run check:roadmap
npm run check:lessons
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

The parity tests use `python3` with the standard library. Browser tests start or reuse the development site on port 43673.

<details>
<summary>Vite template and tooling notes</summary>

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

</details>
