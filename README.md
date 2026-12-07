# Automata Lab

A general-purpose DFA builder and string simulator. Enter a regular expression for a regular language or define a DFA directly in the transition table. The optional examples are learning aids; the app starts with no language selected.

## What is Streamlit?

Streamlit is a Python framework for running an app as a web page. Streamlit Community Cloud hosts the app and gives it a shareable `streamlit.app` address. GitHub stores the source code; Community Cloud reads the repository and deploys `app.py`. In this project, the Python file is a small launcher for the interactive `automata.html` simulator.

## Run locally

Install Python, open a terminal in this folder, and run:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
streamlit run app.py
```

Streamlit opens the app at `http://localhost:8501`.

## Publish with GitHub and Streamlit Community Cloud

1. Create a GitHub repository and upload `app.py`, `automata.html`, `requirements.txt`, `README.md`, `.gitignore`, and `tests/smoke.js`.
2. Sign in to [Streamlit Community Cloud](https://share.streamlit.io/) with GitHub.
3. Choose **Create app**, then select your repository, the `main` branch, and `app.py` as the entry point.
4. Deploy. Community Cloud gives you a public `*.streamlit.app` URL that you can submit as proof. Later GitHub pushes update the deployed app.

See Streamlit's [deployment guide](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy) for the current screen-by-screen process.

## Use the simulator

1. **Form a pattern:** enter a regular expression and choose **Create DFA**. The pattern defines the language.
2. **Design a DFA:** alternatively, define states, alphabet, start state, accepting states, and transitions yourself. This lets you enter any DFA directly.
3. Enter a string and choose **Run string**, **Step**, or **Auto** to see the trace.
4. Export or import a machine as JSON from the designer.

The optional example list contains seven sample languages. Selecting one loads a ready-made DFA and its pattern. **Create DFA** then replaces that diagram with the equivalent machine built from the pattern; the state names or layout may differ. A plain-English description is not translated automatically: provide its pattern or enter its DFA.

A blank transition goes to a rejecting sink. One-character alphabets are read character by character. Separate multi-character symbols with spaces or commas; an unambiguous concatenation also works.

### Pattern notation

Supported operators are `|` (choice), `*` (zero or more), `+` (one or more), `?` (optional), parentheses, and implicit concatenation. Use `ε` for the empty string and backslash to escape special symbols. Pattern symbols are single characters; use the DFA designer for multi-character alphabet symbols.

## Example strings

| Language | Pattern | Accept | Reject |
|---|---|---|---|
| Binary strings ending in `01` | `(0\|1)*01` | `1101` | `1010` |
| Binary strings containing `101` | `(0\|1)*101(0\|1)*` | `00101` | `1100` |
| Even number of `0`s | `(1*01*0)*1*` | `1010` | `1000` |
| Strings in `a*b*` | `a*b*` | `aabbb` | `aba` |
| Starts with `1` | `1(0\|1)*` | `1010` | `0110` |
| No consecutive `0`s | `(1\|01)*(0\|ε)` | `10101` | `1001` |
| Number of `1`s divisible by 3 | `0*(10*10*10*)*` | `10101` | `110` |

Run the included smoke checks with `node tests/smoke.js`.

[Open the live Automata Lab app](https://automata-lab-ceufppjxpurzwfhvhroiyr.streamlit.app/)

