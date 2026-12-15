# Live demo script

**Length:** with everything in, this runs about 30 minutes. That's on purpose: it's a full menu you can click around in, and it's easier to cut than to add. "If you're running long" near the end lists what to cut first, to get to about 10–12 minutes.

**The story in one line:** "We start in VS Code and write our backlog as issues. Copilot builds the features in parallel while I fix a bug, I check the result live in a canvas with an accessibility review, and the work lands through pull requests, CI and Agent Merge."

**The backbone, if you only remember five things:**
1. VS Code basics: the chat panel, the model picker and Fusion, a good prompt.
2. The Copilot app running several agents in parallel.
3. The `.github` folder: instructions, agents and skills, and proof they were used.
4. Seeing the result: Playwright testing like a person, the app in a canvas, the accessibility agent.
5. Landing it: pull request, CI, Agent Merge.

**Two places, one Copilot:**
- **The GitHub Copilot app** to hand off whole tasks, run them in parallel, preview them and land them.
- **VS Code** to work hands-on and to show how we teach Copilot about our repo (the `.github` folder).

**Tests run through the whole demo:** every feature comes with tests, one agent only writes tests, Copilot writes tests in the editor, and CI runs them on every pull request.

| Part | Where | Shows |
|---|---|---|
| 0. *(Optional)* Onboard to scikit-learn | VS Code | Agent reads and explains unfamiliar code |
| 1. First steps in VS Code | VS Code | The Copilot Chat panel, the model picker, Auto vs Fusion and effort, modes, a first prompt, a vague vs a good prompt, creating the backlog as GitHub issues |
| 2. Build features in parallel | Copilot app | Sessions started from those issues, side by side, Plan / Autopilot, Fusion, a test-only session, each on its own branch |
| 3. Teach and work hands-on | VS Code | The `.github` tour (including the accessibility guardrails), editor basics, the toolbox with an MCP server, fixing issue #1 with instructions, skills and a custom agent, testing it in a real browser with Playwright MCP |
| 4. See the features in a canvas | Copilot app | How the agent worked, test results, `/create-canvas` with a live preview, changing a selected element, an accessibility review with `/agent accessibility-reviewer` |
| 5. Land it: pull requests, CI and Agent Merge | Copilot app | `make-contribution` skill, CI checks, Agent Merge fixing blockers, merge conflicts, review comments, merging |

**VS Code comes first on purpose:** it's the tool most of the audience will use every day, so the basics (the chat panel, the model picker, Fusion, modes and prompting) get a proper walkthrough before anything else.

**About mode names:** VS Code is moving to a new version of its chat. Depending on your version, the mode picker shows **Plan / Interactive / Autopilot** or the older **Ask / Agent / Plan**. This script uses **Interactive**. If your picker shows **Agent** instead, use that. The Copilot app always uses Plan / Interactive / Autopilot.

---

## One-time setup (do this days before)

### A. Your demo repo
1. Create a new **private** repo on GitHub called `copilot-demo-tasks`, then push this folder to it:
   ```
   git init
   git add .
   git commit -m "Initial version"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/copilot-demo-tasks.git
   git push -u origin main
   ```
2. On GitHub, open the **Actions** tab and check that the **CI** workflow ran on your push and passed.
3. **Recommended:** under Settings › Branches, add a rule for `main` that requires the **Quality checks and tests** check to pass before merging. Then nothing can merge with failing tests, and Agent Merge has a real gate to wait for.
4. Create **issue #1** on GitHub: copy the title, label and text from `demo/issue-1.md`. Check that it got number **#1**. If it didn't, use its real number everywhere in this script.
5. Tag the starting point so you can always reset:
   ```
   git tag demo-start
   git push origin demo-start
   ```
6. If GitHub asks you to approve workflow runs for pull requests made by Copilot ("Approve and run workflows"), either click it during the demo or change that setting in the repository's Copilot settings, so CI starts by itself.

### B. The Copilot app
1. The GitHub Copilot app is installed, signed in, and shows your `copilot-demo-tasks` repo.
2. Do one practice session and check that you can:
   - start a **new session** on the repo, and start several next to each other
   - choose a **cloud sandbox** (runs on GitHub's side, so your laptop stays free) or a local one. Use the cloud one if you can.
   - find the **mode picker** (Plan, Interactive, Autopilot) and the **model picker** with **Copilot Fusion** and the **effort** setting
   - see a session's **changes** and its **test results**
   - run `/create-canvas` (see Part 4), and see where the canvas opens
   - create a **pull request**, see its **checks**, and find **Agent Merge** and the merge button
3. **Build the preview canvas once in rehearsal** (Part 4) and save it at **project scope**, so it lands in `.github/extensions`. If it works well, commit it to `main` *before* you tag `demo-start`. Then on stage you can show `/create-canvas` live and still have a working canvas to fall back on.
4. Check whether the canvas lets you **select an element on the page** and ask for a change. If it doesn't in your version, use the fallback in Part 4: describe the element in words.
5. If the dark mode session runs in a **cloud sandbox** and the canvas can't show the running app, run that one session in a **local sandbox** instead.

### C. VS Code
1. Copilot can read GitHub issues. Check this in rehearsal: ask "What is issue #1 in this repo about?" If it can't, enable the GitHub MCP server in VS Code, or install and sign in to the GitHub CLI (`gh auth login`).
2. Open the mode picker and note whether you see **Interactive** or **Agent**.
3. Select some code, press Ctrl+I (Cmd+I on Mac) and type `/`. Check that `/tests` and `/explain` are in the list. Then type `/` in the Chat panel and check that all four skills show up: **changelog-entry**, **quality-check**, **make-contribution** and **add-task-field**.
4. Open the agent / mode picker and check that **code-reviewer**, **test-writer**, **feature-planner** and **accessibility-reviewer** show up. If one doesn't, open its file: VS Code underlines anything in the frontmatter it doesn't understand, such as a tool name. Remove that and check again.
5. Find the **Configure Tools** button in the chat input and open it. Then type `#` and note the exact tool names (newer: `#search/codebase`, older: `#codebase`).
6. Check that **Copilot Fusion** is in the model picker, and find the **effort** setting. Also find where VS Code shows **which model answered** (usually by hovering over an answer).
7. Check that Copilot can **create GitHub issues** from chat: in a test run, ask it to create one issue and see whether it asks for permission and succeeds. If it can't, create the three feature issues on github.com before the talk instead.
8. In the Copilot app, check whether you can **start a session from an issue**.
9. Run `npm run quality` once in the terminal and check that everything passes.
10. After the bug fix in rehearsal, find the **list of references** at the top of Copilot's answer and check that the instruction files are listed there. Note what it's called in your version.

### D. Playwright MCP and the accessibility agent
1. In a VS Code terminal, run `npm start` and open http://localhost:8080 in the browser. The app should look the same as `index.html`.
2. **VS Code:** the repo already configures the Playwright MCP server (`.mcp.json`, plus `.vscode/mcp.json` for older VS Code). Open **Configure Tools** in the chat and check that the **playwright** tools are listed. If VS Code asks whether to trust or start the server, say yes. The first start downloads Playwright, so do this well before the talk. If it complains that a browser is missing, run `npx playwright install chromium` once.
3. Do one test run: in Interactive mode, ask "Use Playwright to open http://localhost:8080 and take a screenshot." Check that a browser opens and a screenshot comes back.
4. **The Copilot app:** check that the Playwright tools are available there too (the app uses MCP servers configured for the repo or in your local Copilot settings; cloud sessions have Playwright by default). Type `/agent` in a session and check that **accessibility-reviewer** is in the list.
5. **VS Code:** check that **accessibility-reviewer** shows up in the agent picker. Its file lists Playwright tools as `playwright/*`. If VS Code underlines that, pick the Playwright tools in the tool list instead and remove the line.

### E. Optional: scikit-learn for Part 0
```
mkdir -p ~/demo
cd ~/demo
git clone --depth 1 https://github.com/scikit-learn/scikit-learn.git
```

### F. Rehearse, then reset
Do a full run-through with a timer, then follow **Reset after a rehearsal** at the bottom.

## 30 minutes before you present

- [ ] Reset the repo (see bottom). CI is green on `main`. Issue #1 is **open**.
- [ ] **Backups:** the sessions and pull requests from your last rehearsal are still there, including at least one feature pull request that's ready to merge.
- [ ] Run `npm start` in a VS Code terminal and open http://localhost:8080 in a browser tab. Use this tab wherever the script says "the browser".
- [ ] Start the Playwright MCP server once (ask for a screenshot of http://localhost:8080), so it's already downloaded and warm.
- [ ] Open the repo in VS Code. Close every tab except `tasks.js`. (For Part 0, also open scikit-learn in a second window.)
- [ ] In a browser tab, open issue #1 on GitHub.
- [ ] Open the Copilot app on your repo. Model **Fusion**, effort **Standard**.
- [ ] Zoom VS Code and the app to about 150%. Turn on Do Not Disturb.
- [ ] Have this file printed or on a second screen. Have your backup video ready.

---

## Part 0 (optional): Onboard to scikit-learn (VS Code, 2 min)

Use the VS Code window with **scikit-learn** open. Open Copilot Chat.

> "Imagine it's your first day on a new team and this is their codebase. It's scikit-learn. You all use it, but I'm guessing none of you has read its source code."

Paste:
```
I'm new to this codebase. In under 15 lines: what is this project, how are the main folders organized, and what happens step by step inside the library when I call fit() on a LogisticRegression? End with a small text diagram of that flow.
```

While it works:
> "Watch what it's doing: listing folders, opening files, following the code. That's the agent loop: look, think, use a tool, look again. An LLM with hands."

When the answer appears:
> "That would normally take me an afternoon. And everything it knows here, it collected itself. Context is key."

---

## Part 1: First steps in VS Code (4–5 min)

Use the VS Code window with **copilot-demo-tasks** open. Show the app at http://localhost:8080 in the browser for five seconds first:
> "This is our app, Team Tasks: a simple to-do list. Plain HTML and JavaScript. We'll build on it for the rest of the demo."

### The Copilot Chat panel (1 min)
Open the chat with **Ctrl+Alt+I** (Ctrl+Cmd+I on Mac), or click the Copilot icon at the top of the window.
> "Everything you need is in this one extension, GitHub Copilot Chat. It used to be two extensions; now it's one."

Walk through the prompt box from left to right. Point at each part:
- **The prompt box:** "Where you talk to it, in plain English."
- **The mode picker:** "Plan, Interactive and Autopilot: how much freedom I give it. We'll use all three today."
- **The model picker:** see below.
- **Add Context** (the paperclip) and the **tools** button: "What it can see and what it can do. We'll come back to these."
- **New chat** (the `+` at the top): "One task, one chat. A fresh chat means a clean context."

### The model picker, Auto and Fusion (1.5 min)
Open the **model picker**. Let people see the full list.
> "These are the models I can use: from OpenAI, Anthropic and Google. Which ones you see depends on your plan and what your company allows."

Point at **Auto**:
> "Auto picks one model for my request, and that model does the whole job."

Point at **Copilot Fusion** and select it:
> "Fusion goes further: for each task it decides whether to use one model or combine several. One builds, another checks the work, for example. I don't have to know which model is best at what."

Show the **effort** setting and leave it on **Standard**:
> "And I choose how hard it should think. Standard for everyday work. High or Max for hard, multi-step problems. More effort costs more, so I match it to the task."

> "Rule of thumb: start with Fusion Standard. Only pick a specific model when you need something particular from it."

### A first prompt (1 min)
Select **Plan** in the mode picker (or **Ask** on the older picker), so nothing changes, and paste:
```
What does this app do, how is the code organized, and how do I run it and its tests?
```
When the answer appears, hover over it (or look at the bottom of the answer) to show **which model answered**.
> "It read the files itself and answered from our actual code. And here's which model Fusion picked for this."

### A vague prompt vs a good prompt (1 min)
Paste this, and let people see the answer is generic:
```
make it better
```
> "Copilot has to guess what I mean. Now the same wish, written properly."

Then paste:
```
Look at #file:index.html and #file:styles.css. Suggest three small changes that would make the task list easier to use on a phone. Don't change any files yet.
```
> "One task, specific, short, and I gave it the context: the files to look at, and what not to do. That's the 4 Ss: single, specific, short, surround. The answer is so much more useful."

(If your VS Code doesn't support `#file:`, type `#` and pick the files from the list.)

### Create the backlog as GitHub issues (1 min)
Switch the mode to **Interactive** and paste:
```
Create three GitHub issues in this repo for our backlog:
1. Dark mode: a toggle in the top-right corner of the card that's remembered between visits.
2. Due dates: an optional due date per task, shown next to the title, with overdue tasks clearly marked.
3. Clear completed: a button under the list that removes all finished tasks, hidden when no tasks are done.
Each issue needs a short description, acceptance criteria, and a note that it needs tests. Label them "enhancement".
```
> "It uses the GitHub tools to create the issues. It asks before it does anything on GitHub. That's a permission prompt: I stay in control."

Approve when asked. Open the repo's **Issues** tab in the browser and show the three new issues next to bug **#1**. You'll pick them from the issue list in the app.
> "Our backlog. Now let's hand it to agents."

**Fallback:** if creating issues doesn't work, create them on github.com before the talk and just show them here.

Switch to the Copilot app.

---

## Part 2: Build features in parallel (Copilot app, 3 min)

> "Three features on the backlog. Let's hand them to Copilot, all at the same time."

**Starting from the issues:** in the app, open the issue list and start each session **from its issue**. The agent reads the issue, including the acceptance criteria. If starting from an issue isn't available in your version, start a new session and paste the prompt shown below.

### Session 1: dark mode, with a plan first (1.5 min)
Start a session from the **dark mode** issue. Point at the controls under the prompt box:
- **Mode: Plan.** "For this one I want to see the plan first."
- **Model: Fusion, effort Standard.** "The same model picker as in VS Code."
- If you can choose a **cloud sandbox**, pick it.

If you start from the issue, add this instruction. If you start blank, paste the whole thing:
```
Add a dark mode toggle in the top-right corner of the card. Remember the choice between visits. Write the tests first, then the code, and make sure all tests pass.
```

When the plan appears, point at it: which files, the tests it will write, and that it plans a `storage.js` file.
> "Notice it's planning a separate storage file with keys starting with `teamTasks.`. I didn't ask for that. That's our browser-storage instructions in the repo. I'll show you those in a minute."

Approve the plan and switch this session to **Autopilot**.
> "Plan approved. Now Autopilot: it builds, runs the tests and fixes what fails, without stopping to ask me."

### Sessions 2 and 3: two more features (45 s)
Start a session from the **due dates** issue, mode **Autopilot**. If you start blank, paste:
```
Add an optional due date to tasks. Show it next to the title and mark overdue tasks. Add tests for valid, missing and invalid dates.
```
> "Notice I don't explain how to add a field to a task. There's a skill for that in the repo, and we'll see if it uses it."

Start a session from the **clear completed** issue, mode **Autopilot**. If you start blank, paste:
```
Add a "Clear completed" button under the list that removes all finished tasks. Hide it when no tasks are done. Add tests.
```

### Session 4: a session that only writes tests (30 s)
Start a **fourth session**, mode **Autopilot**, and paste:
```
Act as our test-writer agent from .github/agents/test-writer.agent.md. Add edge-case tests for toggleTask, removeTask and countOpen: empty lists, unknown ids, and checking that the original list isn't changed. Don't change any app code.
```
> "Tests matter, so one agent does nothing else. It only touches the tests folder. If it finds a bug, it reports it instead of quietly changing the app."

### The pause (20 s)
Stop and look at the four sessions side by side. Don't rush this:
> "Four agents are now working at the same time. Each one has its own isolated copy of the code and its own branch, so they can't get in each other's way. Each writes code, writes tests, runs them, and comes back with something for me to review. While they work, let me show you how we taught Copilot about this repo."

Switch to VS Code.

---

## Part 3: Teach and work hands-on (VS Code, 8–10 min with everything)

### 3a. A tour of the `.github` folder (2–3 min)
This is where the team teaches Copilot how to work in this repo. In the Explorer, expand `.github` so everyone sees the whole tree:
```
.github/
├── copilot-instructions.md        ← always loaded
├── instructions/                  ← loaded for matching files
│   ├── task-logic.instructions.md
│   ├── ui.instructions.md
│   ├── tests.instructions.md
│   ├── browser-storage.instructions.md
│   └── accessibility.instructions.md   ← our accessibility guardrails
├── agents/                        ← specialist roles
│   ├── code-reviewer.agent.md
│   ├── test-writer.agent.md
│   ├── feature-planner.agent.md
│   └── accessibility-reviewer.agent.md
├── skills/                        ← recipes, loaded when needed
│   ├── changelog-entry/
│   ├── quality-check/
│   ├── make-contribution/
│   └── add-task-field/
├── workflows/
│   └── ci.yml                     ← CI: checks and tests on every pull request
└── pull_request_template.md

.mcp.json                          ← MCP servers: Playwright, so Copilot can use a real browser
```
> "Almost everything in here is plain Markdown, committed to the repo, so the whole team shares it, and the agents in the app use it too. It's the context we give Copilot."

1. **The main instructions file (30 s).** Open `.github/copilot-instructions.md`. Scroll through it.
   > "The handbook for the whole repo: what the app is, the tech stack, the commands, our architecture rules and our definition of done. Copilot reads it on every request. Remember a few rules: JSDoc on every function, errors go in `#error`, never `alert()`, and every change needs a test."

2. **Instructions per component (30 s).** Open `.github/instructions/browser-storage.instructions.md`. Point at the `applyTo` line at the top.
   > "This one only applies when Copilot works on the storage code. And this is exactly why the dark mode plan had a `storage.js` file with `teamTasks.` keys. There's one for the task logic, one for the UI and one for tests too."

3. **Custom agents (45 s).** Open `.github/agents/code-reviewer.agent.md`. Point at `tools: ['read', 'search']`.
   > "A custom agent is a specialist role. This reviewer can only read and search, so it can never change our code. The test-writer you saw in the app only touches tests."

   Open the **agent / mode picker** in Copilot Chat and show **code-reviewer**, **test-writer**, **feature-planner** and **accessibility-reviewer** next to the built-in modes.

   Open `.github/instructions/accessibility.instructions.md` for ten seconds:
   > "And these are our accessibility guardrails. Not just a link to a standard: rules for *this* app. Every checkbox names its task, every toggle says whether it's on, contrast in light *and* dark mode, everything works with the keyboard. They apply to every UI change automatically, and there's an accessibility agent that checks them. You'll see it in action later."

4. **Skills (45 s).** Expand `.github/skills/` and point at the four folders.
   > "Four recipes: writing a changelog entry, running our quality checks, making a contribution the way our team does it, and adding a new field to tasks, which the due-date agent should be using right now."

   Expand `quality-check/`: "A skill can carry its own scripts. This one checks our house rules." Then open `.github/workflows/ci.yml` for five seconds: "And CI runs the same checks on every pull request."

   > "Instructions are always on. Skills and agents are there when you need them."

### 3b. Copilot in the editor (2–3 min)
> "Now the bottom of the ladder: Copilot helping while I type."

**Comment to code (30 s).** In `tasks.js`, put the cursor on the empty line just above `const api = …` and type:
```
// Return only the tasks that are done
```
Press Enter. Press **Alt+]** (Option+] on Mac) once to show an alternative, then **Tab** to accept.

**Write tests with inline chat (1 min).** Select the whole `removeTask` function. Press **Ctrl+I** (Cmd+I on Mac) and type:
```
/tests
```
> "`/tests` writes unit tests for whatever I selected, following our test instructions."

Accept them, then run in the VS Code terminal:
```
npm test
```

**Where to find the commands (20 s).** In the Chat panel, type just `/`. Point at the commands and the four skills in the list.
> "You don't need to memorize anything. Type a slash and Copilot shows you what you can do here, including our skills."

**The agent's toolbox (1 min).** Click **Configure Tools** in the chat input.
> "These are the agent's hands. To fix issue #1 it'll need the GitHub tools to read the issue, the file tools to edit our code, and the terminal to run our tests."

Scroll to the **playwright** tools:
> "And these come from an MCP server. MCP is how you give Copilot access to more tools and outside services. This one is Playwright: it lets Copilot open a real browser and use our app like a person, clicking and typing. It's configured in one small file in the repo, `.mcp.json`, so the whole team gets it. [Teammate] goes deeper on MCP in their session; I'll just show you this one in a minute."

Close it. Type `#` in the chat box:
> "Slash gives you commands, hash gives you context and tools."

**Scout the bug (45 s, optional).** Paste:
```
#search/codebase Where are new tasks created in this app, and where would a check for empty task titles belong?
```
(Use `#codebase` if that's what your VS Code shows, or leave out the `#` part.)

**Clean up (10 s).** Undo the changes from this part, so the fix starts clean. In the terminal:
```
git checkout -- .
git clean -fd
```

### 3c. Fix issue #1 (4–5 min)
**The issue (20 s).** Show issue #1 in the browser, then reproduce it: click **Add** with an empty box and a blank row appears.

**The model (15 s).** Open the model picker again: still **Fusion**. Set the effort to **High**.
> "Remember the effort setting? For planning I turn it up, because that's where thinking pays off."

**Plan mode (45 s).** Select **Plan** and paste:
```
Fix issue #1 from this repo's GitHub issues.
```
> "I didn't explain the bug. It reads the issue itself. And in Plan mode, no files change."

**Interactive mode (1.5 min).** Set effort back to **Standard**, switch to **Interactive**, and paste the same prompt again:
```
Fix issue #1 from this repo's GitHub issues.
```
While it works:
> "Watch it use the toolbox: reading the issue with the GitHub tools, editing two files, and now it wants to run the tests. In Interactive mode it asks first. The agents in the app are on Autopilot, so they just keep going. One dial: how much freedom do I give it?"

Approve when asked.

**See which instructions it used (30 s).** At the top of the answer, expand the list of references (usually "Used n references"). Point at `copilot-instructions.md`, `task-logic.instructions.md`, `ui.instructions.md` and `tests.instructions.md`.
> "It edited `tasks.js`, so it pulled in the task-logic rules. It touched the UI, so the UI rules. Nobody told it to."

**Proof (30 s).** Point out the JSDoc comment, the trimmed title and friendly error in `tasks.js`, the error shown in `#error` instead of `alert()`, and tests for both a valid and an empty title. Click **Keep**.

**Test it like a person, with Playwright MCP (1.5 min).** Instead of reloading the browser yourself, let Copilot do it. Paste:
```
The app is running at http://localhost:8080. Use Playwright to test it like a user would: add a task called "Buy milk", tick it, delete it, then try to add a task with an empty title and then one with only spaces. Tell me what happened at each step and take a screenshot of the error message.
```
A real browser window opens and you can watch it click and type. Approve the Playwright tool calls when asked.
> "The unit tests check the logic. This checks the actual app, in a real browser, the way a person uses it. It clicks, it types, it reads what's on screen. That's what MCP adds: new hands."

Point at the screenshot with the error message.

**If Playwright is slow or won't start:** reload http://localhost:8080 yourself and show the error message, and say "Playwright would do exactly this for me."

**Skill: quality checks (30 s).** Paste:
```
Run our quality checks.
```
> "I didn't say which command or what to check. The skill knows our house rules."

**Custom agent: code review (45 s, optional).** Switch the agent picker to **code-reviewer** and paste:
```
Review my changes for issue #1.
```
Point at the verdict and the **Must fix** / **Nice to have** findings. Switch back to **Interactive**.

**Skill: make a contribution (45 s).** Paste:
```
Make a contribution for this fix that closes issue #1.
```
> "The make-contribution skill knows how our team works: a `fix/` branch, quality checks, a changelog entry, our pull request template with `Closes #1`. Then CI takes over."

Approve the git and GitHub steps. Don't wait for CI here: you'll see it in Part 5.

Switch to the Copilot app.

---

## Part 4: See the features in a canvas (Copilot app, 3–4 min)

> "Let's check on our four agents."

### How the agent worked (1 min)
Show the four sessions. Open **dark mode** (or whichever is furthest along) and scroll through its conversation:
- the plan you approved
- the files it changed, including `storage.js`
- the **tests it wrote**, and the **test run** with everything passing. If a test failed along the way and it fixed it, point that out: "It ran the tests, saw a failure, and fixed it, by itself."

Then open the **due date** session for ten seconds:
> "And here's the add-task-field skill at work: an optional field, an `isOverdue` helper, and the word 'Overdue', not just a red colour."

And the **test-writer** session:
> "And this one only added tests. If it found a bug, it would say so instead of changing the app."

### Open the app in a canvas (1.5 min)
Explain canvases first:
> "Chat is where you say what you want. But most work happens in a work surface: a plan, a kanban board, a checklist, or, in our case, the app itself. A canvas is a shared, interactive surface built around that real artifact. Both I and the agent can see it and work in it."

In the **dark mode** session, paste:
```
/create-canvas Create a live preview canvas for our Team Tasks app. Start the app from this session's branch with npm start and show http://localhost:8080, so I can click through it, and let me select an element on the page and ask you to change it.
```
The agent builds the canvas and opens it in the side panel. Click through the app in it:
- add a task
- click the **dark mode toggle**: the app switches to dark mode
- reload the canvas: dark mode is remembered

> "This isn't a screenshot. It's the real app, running from the agent's branch, right next to the conversation."

**If the canvas is slow or fails:** open the canvas you built in rehearsal instead ("Here's one I made earlier"), or check out the branch and open `index.html` in the browser.

### Change a selected element (1 min)
In the canvas, **select the dark mode toggle**, and ask:
```
Make this toggle a bit smaller and show a moon icon next to it in light mode and a sun icon in dark mode.
```
> "I didn't say which file or which line. I pointed at the thing on the page. Copilot finds it in the code, changes it, and the preview updates."

When the canvas refreshes, click the toggle again to show the change.

**Fallback if selecting isn't available:** describe it in words: "Make the dark mode toggle in the top-right corner a bit smaller…". It works the same way, it just doesn't look as magical.

**Optional:** do the same on the **due date** session's branch, and select an overdue task: "Make overdue tasks stand out a bit more."

### Accessibility guardrails, with a custom agent (2 min)
> "Dark mode looks great. But is it accessible? Can someone use it with only a keyboard? Is the contrast still good in dark mode? Let's ask a specialist."

In the **dark mode** session, type:
```
/agent
```
Pick **accessibility-reviewer** from the list. Then paste:
```
Check the dark mode feature, and the rest of the app, against our accessibility guardrails. Test it in the browser with the keyboard only, in light and dark mode.
```
While it works:
> "This agent works like an orchestrator. It reads our accessibility policy, reviews the code against every rule, then starts the app and uses Playwright to test it with the keyboard only, like a person who can't use a mouse. Then it reports back."

When the report appears, point at:
- the one-line verdict
- the table of checks with **Must fix** and **Should fix**
- findings that are specific to *our* app: a checkbox with no name, a delete button that doesn't say which task, the light grey titles of finished tasks, whether the dark mode toggle tells a screen reader if it's on

> "These aren't generic tips. It names the exact element and line, because our policy is written for this app. And it found things none of us noticed."

Then paste:
```
Fix the Must fix findings.
```
> "Same agent, now fixing what it found. Then it runs our quality checks again. Accessibility isn't a separate project at the end: it's a guardrail on every change."

**Tip for rehearsal:** the base app has a few real accessibility gaps on purpose (no name on the checkboxes, a generic "Delete task" label, light grey finished titles, no live region on the counter), so the agent always has something real to find. If an earlier agent already fixed some of them because the guardrails told it to, point that out: "Another agent already fixed this, because the guardrails apply to every change. That's the point."

---

## Part 5: Land it: pull requests, CI and Agent Merge (Copilot app, 3–4 min)

> "Working features are great, but nothing reaches `main` without going through our normal flow: a pull request, CI, review, merge."

### Pull request (45 s)
In the **dark mode** session, paste:
```
Make a contribution for this feature, and close its issue.
```
> "Same make-contribution skill as in VS Code: a `feat/` branch, quality checks, changelog, our pull request template, and `Closes` with the issue we created in VS Code. From issue to pull request."

Open the pull request in the app. Show the description filled in from the template, and the **checks**: the **CI** workflow running the quality checks and tests.
> "CI runs the same house rules and the same tests on GitHub. If anything fails, it can't merge."

### Agent Merge (1.5 min)
Open the pull request options and select **Agent Merge**. Show the choices: fix failing CI, resolve merge conflicts, address review comments.
> "Agent Merge watches the pull request for me. If CI fails, it fixes it. If there's a merge conflict, it resolves it. If a teammate leaves a review comment, it addresses it. And when everything is green, it merges, as soon as GitHub allows it."

**Show a review comment being addressed:** leave a review comment on the pull request, for example:
```
Please add a short section to the README that explains the dark mode toggle and that the choice is remembered.
```
> "A teammate's feedback. Agent Merge picks it up, makes the change, and CI runs again."

**Merge conflicts happen naturally here.** The bug fix and the features all touch `app.js`, so after the first pull request merges, the next ones often conflict:
> "Four agents changed the same files at the same time, so now there's a conflict. That's normal in a team. Agent Merge resolves it, CI runs again, and it merges."

Enable Agent Merge on the **bug fix** pull request from VS Code too. When it merges, refresh issue #1: it's **closed**.

**If Agent Merge takes too long:** that's expected, it's real CI. Say "It keeps working in the background, even if I close the app," and show a backup pull request from rehearsal that's already merged, or merge a ready one yourself.

### Close (30 s)
> "From a first prompt in VS Code to merged features: a backlog written as issues, four agents in parallel, every change with tests, checked live in a canvas, and landed through pull requests, CI and Agent Merge. And through all of it, the same instructions and skills from our `.github` folder. It all comes down to one thing: context is key."

---

## Take-home tip: where to find the commands
- **Type `/`** in the prompt box in VS Code chat or the Copilot app. You get the commands that work right there, including your repo's skills.
- **Type `#`** in VS Code chat to add context or ask for a specific tool.
- **The ones worth remembering:** `/explain`, `/fix`, `/tests` in VS Code, and `/create-canvas` in the Copilot app.
- **GitHub's official cheat sheet** for Copilot Chat: https://docs.github.com/en/copilot/reference/chat-cheat-sheet

## Optional extras
- **feature-planner agent:** in VS Code, switch to it and ask "Plan a priority field for tasks: low, normal or high." Paste the plan into a new app session.
- **More app shortcuts to click around with:** type `/` in an app session to show them. Handy ones: `/review` (review the session's changes), `/pr-open` (open a pull request), `/pr-fix-checks` (fix failing checks), `/pr-resolve-comments` (address review comments), `/pr-merge`, `/terminal` (a terminal in the side panel), `/fleet` (several agents in parallel on one task), and `/rubber-duck` (a second opinion from a different model).
- **accessibility-reviewer in VS Code:** switch to it in the agent picker and ask "Review the current app against our accessibility guardrails." On the untouched app it finds the checkbox names, the delete labels, the faint finished titles and the counter.
- **A guaranteed CI failure for Agent Merge:** before the talk, open a backup pull request and add a `console.log` line to `app.js` on its branch on github.com. CI fails on the house-rule check. On stage, turn on Agent Merge and let it fix it. Budget a few minutes: it's real CI.
- **A fifth feature:** "Add a search box above the list that filters tasks as you type. Add tests."

## If you're running long
Cut in this order:
1. Part 0 (scikit-learn).
2. The scouting prompt and `/explain` in Part 3b.
3. The code-reviewer step in Part 3c.
4. In the `.github` tour: don't open the agent file, just show the picker.
5. Plan mode in Part 3c: "Plan mode would show me the plan first," then straight to Interactive.
6. Creating issues in Part 1: show issues you created before the talk instead.
7. The due-date and test-writer sessions in Part 4: mention them in one sentence each.
8. "Fix the Must fix findings" after the accessibility review: show the report only.
9. The review comment in Part 5: just describe what Agent Merge can do.
10. Merging live: show a backup pull request that's already merged.

Keep: the Copilot Chat walkthrough with the model picker and Fusion, the vague vs good prompt, the four sessions and the 20-second pause, the `.github` tree, "see which instructions it used", Playwright testing the app like a person, the live canvas with the dark mode toggle, the accessibility review, and Agent Merge. They're the moments people remember.

## If something goes wrong
- **Copilot is slow:** keep narrating what it's doing. Silence feels longer than it is.
- **Copilot can't read the issue:** "Let me give it the issue directly," and paste the text from `demo/issue-1.md`.
- **Copilot does something odd:** "This is exactly why we review agent output." Undo it and move on.
- **Tests fail:** "The tests are failing, please fix them." A nice live example of the agent loop.
- **An app session fails or stalls:** show the backup sessions.
- **The canvas doesn't work:** use the rehearsal canvas, or open the branch's `index.html` in the browser.
- **Playwright doesn't start:** test the app by hand in the browser and say what Playwright would have done. Keep a screenshot from rehearsal ready.
- **The accessibility agent doesn't show up in `/agent`:** paste "Act as our accessibility-reviewer agent from .github/agents/accessibility-reviewer.agent.md" at the start of the prompt.
- **No network:** switch to the backup video.

## Reset after a rehearsal
In the `copilot-demo-tasks` folder:
```
git checkout main
git reset --hard demo-start
git clean -fd
git push --force origin main
```
Then on GitHub:
- **Reopen issue #1.**
- **Close the feature issues** created in Part 1, so the next run creates fresh ones. (Issue numbers keep counting up, so they'll get new numbers each time. That's fine: the script never relies on their numbers.)
- Close the pull requests from older rehearsals and delete their branches. Keep the ones from your **latest** rehearsal as backups.
- If you saved a canvas at project scope during a rehearsal *after* tagging `demo-start`, the reset removes it from `main`. Save it again, commit it, and move the tag (`git tag -f demo-start`, then `git push -f origin demo-start`), or keep it at user scope.
- If you set up a branch rule that blocks force pushes to `main`, switch it off for the reset and back on afterwards.
