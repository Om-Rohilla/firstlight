function setupReplay(finding) {
  const buttons = document.querySelectorAll("[data-trial]");
  let selected = "original";
  let index = 0;

  buttons.forEach((btn) => {
    btn.onclick = function () {
      if (this.dataset.trial !== selected) {
        selected = this.dataset.trial;
        index = 0;
      }
      render();
    };
  });

  const render = () => {
    const currentTrial = finding[selected];

    document.querySelectorAll("[data-trial]").forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
      if (btn.dataset.trial === selected) {
        btn.classList.add("active");
        btn.setAttribute(
          "aria-pressed",
          String(btn.dataset.trial === selected),
        );
      }
    });

    const steps = currentTrial.steps;
    const stepElement = document.getElementById("steps");
    stepElement.replaceChildren();

    steps.forEach((step, i) => {
      const li = document.createElement("li");
      const nameEl = document.createElement("strong");
      nameEl.textContent = step.name;
      const stateEl = document.createElement("span");
      stateEl.textContent = step.state;
      const durationEl = document.createElement("code");
      durationEl.textContent = step.durationMs.toFixed(2) + " ms";

      li.append(nameEl, stateEl, durationEl);
      li.classList.add(step.state);
      if (i === index) {
        li.classList.add("current");
      }
      stepElement.appendChild(li);
    });

    const assertion = document.getElementById("assertion");
    assertion.textContent = currentTrial.steps[index].message || "Passed";

    const command = document.getElementById("command");
    command.textContent = currentTrial.command;

    const position = document.getElementById("position");
    position.textContent = index + 1 + " of " + steps.length;

    const prevBtn = document.getElementById("prev");
    const nextBtn = document.getElementById("next");
    const copyBtn = document.getElementById("copy");

    if (index === 0) {
      prevBtn.disabled = true;
    } else {
      prevBtn.disabled = false;
    }

    if (index === steps.length - 1) {
      nextBtn.disabled = true;
    } else {
      nextBtn.disabled = false;
    }

    prevBtn.onclick = () => {
      if (index > 0) {
        index--;
        render();
      }
    };

    nextBtn.onclick = () => {
      if (index < steps.length - 1) {
        index++;
        render();
      }
    };

    copyBtn.textContent = "Copy command";
    copyBtn.onclick = async function () {
      try {
        await navigator.clipboard.writeText(currentTrial.command);
        this.textContent = "Copied";
      } catch {
        const details = document.getElementById("command").closest("details");
        details.open = true;
        const range = document.createRange();
        range.selectNode(document.getElementById("command"));
        window.getSelection().addRange(range);
      }
    };
  };

  render();
}
