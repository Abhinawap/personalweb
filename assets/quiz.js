// Quiz component: <div class="quiz" data-quiz='[{"q":"...","options":["a","b","c"],"answer":1,"why":"..."}]'></div>
// Immediate feedback per question; the explanation appears after the first click.
document.querySelectorAll(".quiz").forEach((root) => {
  JSON.parse(root.dataset.quiz).forEach((item, i) => {
    const box = document.createElement("div");
    box.className = "q";
    const prompt = document.createElement("p");
    prompt.textContent = `${i + 1}. ${item.q}`;
    box.append(prompt);
    const why = document.createElement("div");
    why.className = "why";
    why.setAttribute("aria-live", "polite");
    item.options.forEach((text, j) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.addEventListener("click", () => {
        b.classList.add(j === item.answer ? "right" : "wrong");
        why.textContent = (j === item.answer ? "Correct. " : "Not quite. ") + item.why;
      });
      box.append(b);
    });
    box.append(why);
    root.append(box);
  });
});
