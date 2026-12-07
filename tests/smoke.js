const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class FakeElement {
  constructor(id = "") {
    this.id = id;
    this.value = "";
    this.textContent = "";
    this.innerHTML = "";
    this.dataset = {};
    this.handlers = {};
    this.className = "";
    this.attributes = {};
    const classes = new Set();
    this.classList = {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle: (name, force) => {
        const shouldAdd = force === undefined ? !classes.has(name) : Boolean(force);
        if (shouldAdd) classes.add(name); else classes.delete(name);
        return shouldAdd;
      }
    };
  }
  addEventListener(type, callback) { this.handlers[type] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
}

const html = fs.readFileSync(path.join(__dirname, "..", "automata.html"), "utf8");
const inlineScript = html.match(/<script>([\s\S]*)<\/script>/)?.[1];
assert.ok(inlineScript, "The app has an inline JavaScript bundle");
const elements = new Map();
const element = id => {
  if (!elements.has(id)) elements.set(id, new FakeElement(id));
  return elements.get(id);
};
element("machineName").value = "Binary strings ending in 01";
element("statesInput").value = "q0, q1, q2";
element("alphabetInput").value = "0, 1";
element("regexInput").value = "(0|1)*01";
element("inputString").value = "1101";
const chips = ["ends01", "even0", "contains101", "aStarBStar", "starts1", "no00", "onesDiv3"].map(key => {
  const chip = new FakeElement();
  chip.dataset.example = key;
  return chip;
});
const storage = new Map();
const context = vm.createContext({
  document: {
    getElementById: element,
    querySelectorAll: selector => selector === ".chip" ? chips : [],
    createElement: () => new FakeElement()
  },
  localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  setInterval: () => 1,
  clearInterval: () => {}
});
vm.runInContext(inlineScript, context, { filename: "automata.html" });
const lab = context.AutomataLab;
assert.ok(lab, "The simulator API initialized");
assert.equal(lab.getMachine().states.length, 0, "The app starts ready for a user-defined language");

function check(example, input, accepted, expectedFinalState) {
  lab.loadExample(example);
  const result = lab.runInput(input);
  assert.equal(result.accepted, accepted, `${example} should ${accepted ? "accept" : "reject"} ${JSON.stringify(input)}`);
  assert.equal(result.done, true, `${example} should finish ${JSON.stringify(input)}`);
  if (expectedFinalState) assert.equal(result.state, expectedFinalState);
  return result;
}

const generated = lab.compileRegex("(0|1)*01");
assert.equal(generated.alphabet.join(""), "01");
assert.ok(generated.accept.length > 0, "Pattern compilation marks accepting DFA states");
lab.loadExample("ends01");
element("compileRegex").handlers.click();
assert.equal((element("diagram").innerHTML.match(/<svg/g) || []).length, 1, "Compiling a pattern replaces the sample diagram instead of adding another");
assert.match(element("builderStatus").textContent, /replaces the current diagram/);
check("ends01", "1101", true, "q2");
check("ends01", "01", true, "q2");
check("ends01", "1010", false, "q1");
check("ends01", "", false, "q0");
const outside = check("ends01", "12", false);
assert.equal(outside.trace.at(-1).status, "invalid");
check("even0", "1010", true);
check("even0", "1000", false);
check("contains101", "00101", true);
check("contains101", "1100", false);
check("aStarBStar", "aabbb", true);
check("aStarBStar", "aba", false, "dead");
check("starts1", "1010", true);
check("starts1", "0110", false, "dead");
check("no00", "10101", true);
check("no00", "1001", false, "dead");
check("onesDiv3", "10101", true);
check("onesDiv3", "110", false, "r2");

for (const [pattern, acceptedInput, rejectedInput] of [
  ["1(0|1)*", "1001", "011"],
  ["(1|01)*(0|ε)", "1010", "1001"],
  ["0*(10*10*10*)*", "10101", "110"]
]) {
  lab.setMachine(lab.compileRegex(pattern));
  assert.equal(lab.runInput(acceptedInput).accepted, true, `${pattern} should accept ${acceptedInput}`);
  assert.equal(lab.runInput(rejectedInput).accepted, false, `${pattern} should reject ${rejectedInput}`);
}

const tokenMachine = {
  name: "Two-token word machine",
  states: ["s", "f", "dead"],
  alphabet: ["cat", "dog"],
  start: "s",
  accept: ["f"],
  transitions: { s: { cat: "f", dog: "s" }, f: { cat: "dead", dog: "f" }, dead: { cat: "dead", dog: "dead" } }
};
lab.setMachine(tokenMachine);
assert.equal(lab.runInput("catdog").accepted, true, "Unambiguous concatenated multi-character tokens are recognized");
const delimited = lab.runInput("cat cat");
assert.equal(delimited.accepted, false, `Delimited tokens are recognized: ${JSON.stringify(delimited)}`);
const incomplete = { ...tokenMachine, transitions: { ...tokenMachine.transitions, s: { cat: "f" } } };
lab.setMachine(incomplete);
const sinkRun = lab.runInput("dog");
assert.equal(sinkRun.accepted, false, "A missing transition rejects");
assert.equal(sinkRun.state, "⊥", "A missing transition enters the implicit rejecting sink");

console.log("Automata Lab smoke checks passed (26 input scenarios plus UI and language-builder checks).");

