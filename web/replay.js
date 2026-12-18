function setupReplay(finding) {
  const buttons = document.querySelectorAll("[data-trial]");
  let selected = "original";
  let index = Math.max(0, finding.original.steps.findIndex(step => step.state === "failed"));

  buttons.forEach((btn) => {
    btn.onclick = function () {
      if (this.dataset.trial !== selected) {
        selected = this.dataset.trial;
        index = Math.max(0, finding[selected].steps.findIndex(step => step.state === 'failed'));
      }
      render();
    };
  });

  const hintDict = {
    original: "Select a test below to see its recorded result.",
    reverse: "Starting with the availability check gives it a clean slate.",
    control: "The availability test starts with no earlier reservations.",
    reduced: "Skipping the test for seat B shows whether two tests are enough to cause the failure.",
    patched: "The same order runs again. Each test now gets a fresh booking list."
  };

  const render = () => {
    const currentTrial = finding[selected];

    document.querySelectorAll("[data-trial]").forEach((btn) => {
      const active = btn.dataset.trial === selected;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const steps = currentTrial.steps;
    const stepElement = document.getElementById("steps");
    stepElement.replaceChildren();

    steps.forEach((step, i) => {
      const li = document.createElement("li");
      const nameEl = document.createElement("strong");
      const name = step.name.replace("order fixture > ", "");
      const labels = { "prior booking": "Book seat A", "other seat": "Book seat B", "available seat": "Check that seat A is free" };
      nameEl.textContent = labels[name] || name;
      const stateEl = document.createElement("span");
      stateEl.className = "pill " + step.state;
      stateEl.textContent = step.state;
      const durationEl = document.createElement("code");
      durationEl.textContent = step.durationMs.toFixed(2) + " ms";

      const button = document.createElement("button");
      button.onclick = () => {
        index = i;
        render();
        document.querySelector("#steps .current button").focus();
      };
      button.appendChild(nameEl);
      button.appendChild(stateEl);
      button.appendChild(durationEl);
      button.setAttribute("aria-current", i === index ? "step" : "false");
      li.appendChild(button);
      li.classList.add(step.state);
      if (i === index) {
        li.classList.add("current");
      }
      stepElement.appendChild(li);
    });

    const assertion = document.getElementById("assertion");
    document.getElementById("hint").textContent = hintDict[selected];
    document.getElementById("explanation").textContent = steps[index].message?.includes("expected false to be true") ? "The test expected to book the seat, but the booking was refused." : "";
    assertion.className = steps[index].state;
    assertion.textContent = steps[index].message || (steps[index].state === "passed" ? "Passed" : "Failed");

    const command = document.getElementById("command");
    command.textContent = currentTrial.command;

    const position = document.getElementById("position");
    position.textContent = index + 1 + " of " + steps.length;

    const prevBtn = document.getElementById("prev");
    const nextBtn = document.getElementById("next");
    const copyBtn = document.getElementById("copy");

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === steps.length - 1;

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