const numbers = document.querySelectorAll(".number");
const commands = document.querySelectorAll(".command");
const operators = document.querySelectorAll(".operator");
const equal = document.querySelector(".equal");
const output = document.getElementById("display-output");

let accumulator = 0;        // 計算結果の蓄積
let pendingOperator = null; // 待機中の演算子
let currentInput = "";      // 現在入力中の数字
let gt = 0;                 // 前回の計算結果

commands.forEach((cmd) => {
    cmd.addEventListener("click", () => {
        if (cmd.textContent === "AC") {
            accumulator = 0;
            pendingOperator = null;
            currentInput = "";
            gt = 0;
            output.textContent = "0";
        } else if (cmd.textContent === "BS") {
            currentInput = currentInput.slice(0, currentInput - 1);
            output.textContent = currentInput === "" ? "0" : currentInput;
        }
        else if (cmd.textContent === "GT") {
            currentInput = String(gt);
            output.textContent = currentInput;
        }
    });
});

numbers.forEach((num) => {
    num.addEventListener("click", () => {
        if (num.textContent === ".") {
            currentInput += currentInput.includes(".") ? "" : ".";
        } else {
            if (currentInput === "") {
                currentInput = num.textContent;
            } else {
                currentInput += num.textContent;
            }
        }

        output.textContent = currentInput;
    });
});

operators.forEach((ope) => {
    ope.addEventListener("click", () => {
        if (currentInput === "") {
            pendingOperator = ope;
        } else {
            if (pendingOperator === null) {
                accumulator = currentInput === "" ? "0" : Number(currentInput);
            } else {
                accumulator = calculate(accumulator, Number(currentInput), pendingOperator.textContent);
            }
            pendingOperator = ope;
            currentInput = "";
            output.textContent = accumulator;
        }
    });
});

equal.addEventListener("click", () => {
    if (pendingOperator === null) {
        accumulator = currentInput === "" ? "0" : Number(currentInput);
    } else {
        accumulator = calculate(accumulator, Number(currentInput), pendingOperator.textContent);
    }
    pendingOperator = null;
    currentInput = "";
    output.textContent = accumulator;
    gt = accumulator;
});

function calculate(a, b, ope) {
    switch (ope) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "×":
            return a * b;
        case "÷":
            return a / b;
    }
}
