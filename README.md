<p align="center"><img src="docs/cover.svg" alt="Academic Rubric Reviewer project banner" width="1080"></p>

<p align="center">
 <a href="#quick-start">Quick start</a> · <a href="docs/example-report.md">Example report</a> · <a href="#tests">Tests</a> · <a href="LICENSE">MIT license</a>
</p>

# Academic Rubric Reviewer

**Review the evidence before you submit.** A rubric is more useful as a checklist than as a final score. Review which criteria terms are visible in the draft and use missing matches as revision prompts.

> **At a glance:** Academic workflow · Node.js 22+ · zero npm dependencies · local browser UI, JSON API and CLI.

## Quick start

### Windows (PowerShell or File Explorer)

1. Install **Node.js 22 or newer**, then open a new PowerShell window. Check `node --version` and `npm --version`.
2. On GitHub choose **Code → Download ZIP**, then right-click the downloaded file and choose **Extract All**. Open the extracted folder that contains `package.json`.
3. Double-click `START-WINDOWS.cmd`, or open PowerShell in that folder and run `npm.cmd start`. No `npm install` is required.
4. Open **http://127.0.0.1:3092**, select **Load sample**, then **Run workflow**. Select **Export JSON** to save the result.
5. Press **Ctrl+C** in the terminal to stop the server.

### macOS / Linux (or Git on Windows)

```bash
git clone https://github.com/Madi007234/academic-rubric-reviewer.git
cd academic-rubric-reviewer
npm start
```

Open **http://127.0.0.1:3092**. The server listens only on localhost.

### Run without a browser

From the project folder:

```bash
node src/cli.js examples/input.json
node src/cli.js examples/input.json > my-report.json
node --test
```

To analyze your data, copy `examples/input.json`, edit the copy in a text editor, then pass its path to the same CLI command. In PowerShell, use `npm.cmd test` if script policy blocks `npm.ps1`.

### Если запускаешь впервые

Распакуй ZIP и открой папку с `package.json`. Запусти `START-WINDOWS.cmd` или `npm.cmd start`, открой **http://127.0.0.1:3092**, нажми **Load sample → Run workflow**. Для запуска без браузера: `node src/cli.js examples/input.json`.

### Troubleshooting

- **Node is not recognized:** verify the installation in a fresh terminal.
- **Cannot find package.json:** switch to the project folder, not the ZIP or its parent directory.
- **Port already in use:** stop the previous server with Ctrl+C, or choose a different localhost port: `$env:PORT='3190'; npm.cmd start` (PowerShell), or `PORT=3190 npm start` (macOS/Linux). Then open `http://127.0.0.1:3190`.
- **Invalid JSON:** use double quotes around keys and strings, and remove trailing commas.

## Use weighted criteria and inspect line evidence

The criteria editor still supports one criterion per line. For more control, paste a JSON array mixing simple strings (weight 1) and objects with a title, a positive weight from 0.01 to 100, and optional one-word keyword terms:

```json
[
  "Methodology",
  {"title":"Explain evaluation limits","weight":3,"terms":["bias","sample","limitations"]}
]
```

If terms are omitted, words from the title are used. The report lists matched and missing terms and shows up to four matching draft lines per criterion. **Weighted term coverage** averages the fraction of matched keywords for each criterion using its weight. This percentage is a revision signal, **not a grade or a judgment of quality**. Paste your draft with line breaks intact to get useful evidence numbers. The same structured format is supported in the [CLI example](examples/input.json).

## What the output looks like

The example flags missing ethics and reference keywords. It reports 44.44% weighted term coverage and points directly to the lines with matching terms. Open the [report walkthrough](docs/example-report.md) or compare the [sample input](examples/input.json) and [raw output](examples/report.json). From the browser, **Export JSON** saves the current result.

## Optional local AI explanation

The base report is deterministic and does not use a model. For a separate explanation, run Ollama locally, set `ATLAS_OLLAMA_MODEL` to a model you already installed, and restart the app. Then select **Explain with local Ollama** after running a report. The explanation is separate from the findings, and verify suggestions before relying on them.

## Boundaries and data

Matching is lexical, not semantic grading. A missing phrase is not proof a requirement was missed. The tool does not write submissions or predict grades. The Node server listens only on loopback. Reports are not automatically uploaded; labeled optional connectors are the exception and use only the inputs noted in the interface.

## Tests

```bash
npm test
npm run test:coverage
```

Tests cover the bundled report, invalid input, the CLI, browser assets, and the local API. Integration tests for optional providers use mocked responses; no credentials or outbound provider action are required. GitHub Actions runs on Windows and Linux with Node.js 22 and 24.

| Path | Purpose |
|:--|:--|
| `src/agents/rubric.js` | Deterministic analysis engine |
| `src/server.js`, `static/` | Loopback-only web workbench |
| `src/cli.js` | Scriptable JSON report |
| `examples/` | Reproducible input and output |
| `tests/` | Workflow tests and integration checks |

[MIT license](LICENSE)
