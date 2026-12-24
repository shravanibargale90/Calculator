const screen = document.getElementById("screen");
const expression = document.getElementById("expression");
const historyList = document.getElementById("history");

let current = "0";
let previous = null;
let operator = null;
let resetScreen = false;

function updateScreen() {
  screen.textContent = current;
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  resetScreen = false;
  expression.textContent = "";
  updateScreen();
}

function inputNumber(number) {
  if (current === "Error" || resetScreen) {
    current = number;
    resetScreen = false;
  } else {
    current = current === "0" ? number : current + number;
  }
  updateScreen();
}

function inputDot() {
  if (resetScreen || current === "Error") {
    current = "0.";
    resetScreen = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateScreen();
}

function chooseOperator(op) {
  if (current === "Error") return;

  if (operator && !resetScreen) calculate();

  previous = Number(current);
  operator = op;
  resetScreen = true;
  expression.textContent = `${previous} ${op}`;
}

function calculate() {
  if (operator === null || previous === null) return;

  const first = previous;
  const second = Number(current);
  let result;

  if (operator === "+") result = first + second;
  if (operator === "-") result = first - second;
  if (operator === "*") result = first * second;
  if (operator === "/") {
    if (second === 0) {
      current = "Error";
      expression.textContent = "Cannot divide by zero";
      previous = null;
      operator = null;
      resetScreen = true;
      updateScreen();
      return;
    }
    result = first / second;
  }
  if (operator === "%") {
    if (Math.trunc(second) === 0) {
      current = "Error";
      expression.textContent = "Cannot use modulus by zero";
      previous = null;
      operator = null;
      resetScreen = true;
      updateScreen();
      return;
    }
    result = Math.trunc(first) % Math.trunc(second);
  }

  const answer = Number(result.toFixed(9));
  const line = `${first} ${operator} ${second}`;
  expression.textContent = `${line} =`;
  current = String(answer);
  addHistory(line, answer);
  previous = null;
  operator = null;
  resetScreen = true;
  updateScreen();
}

function addHistory(line, answer) {
  const item = document.createElement("li");
  const left = document.createElement("span");
  const right = document.createElement("strong");
  left.textContent = line;
  right.textContent = `= ${answer}`;
  item.append(left, right);
  historyList.prepend(item);

  while (historyList.children.length > 5) {
    historyList.lastElementChild.remove();
  }
}

function toggleSign() {
  if (current !== "0" && current !== "Error") {
    current = String(Number(current) * -1);
    updateScreen();
  }
}

function percentage() {
  if (current !== "Error") {
    current = String(Number(current) / 100);
    updateScreen();
  }
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  if (button.dataset.op) chooseOperator(button.dataset.op);

  switch (button.dataset.action) {
    case "clear": clearAll(); break;
    case "dot": inputDot(); break;
    case "equals": calculate(); break;
    case "sign": toggleSign(); break;
    case "percent": percentage(); break;
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (event.key === ".") inputDot();
  else if (["+", "-", "*", "/", "%"].includes(event.key)) chooseOperator(event.key);
  else if (event.key === "Enter" || event.key === "=") calculate();
  else if (event.key === "Escape") clearAll();
  else if (event.key === "Backspace" && current !== "Error" && !resetScreen) {
    current = current.length > 1 ? current.slice(0, -1) : "0";
    updateScreen();
  }
});

updateScreen();
