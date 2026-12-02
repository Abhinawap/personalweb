// HTML checker component: paste a page, get instant pass/fail per rule.
// Usage: <div class="checker" data-rules="lesson1"></div> after defining window.CHECKER_RULES[name] = [{label, test(doc, raw)}].
window.CHECKER_RULES = window.CHECKER_RULES || {};

function mountChecker(root) {
  const rules = window.CHECKER_RULES[root.dataset.rules];
  root.innerHTML = `
    <label for="${root.dataset.rules}-src" class="kicker">Paste your whole file here</label>
    <textarea id="${root.dataset.rules}-src" spellcheck="false"></textarea>
    <button type="button">Check my page</button>
    <p class="score" aria-live="polite"></p>
    <ul></ul>`;
  const [area, button, score, list] = [root.querySelector("textarea"), root.querySelector("button"), root.querySelector(".score"), root.querySelector("ul")];
  button.addEventListener("click", () => {
    const raw = area.value;
    const doc = new DOMParser().parseFromString(raw, "text/html");
    list.innerHTML = "";
    let passed = 0;
    rules.forEach((rule) => {
      let ok = false;
      try { ok = Boolean(rule.test(doc, raw)); } catch { ok = false; }
      if (ok) passed++;
      const li = document.createElement("li");
      li.className = ok ? "pass" : "fail";
      li.textContent = rule.label;
      list.append(li);
    });
    score.textContent = passed === rules.length
      ? `All ${rules.length} checks pass. Lesson complete. Tell your teacher.`
      : `${passed} of ${rules.length} checks pass. Fix the ✗ lines and check again.`;
  });
}

document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".checker").forEach(mountChecker));
