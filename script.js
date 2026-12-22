const memories = document.querySelectorAll(".memory");
const commands = document.querySelectorAll(".command");
const numbers = document.querySelectorAll(".number");
const operators = document.querySelectorAll(".operator");
const equal = document.querySelector(".equal");

const output = document.getElementById("display-output");

const ERROR = document.getElementById("error");
const GT = document.getElementById("gt");
const MEMORY = document.getElementById("memory");

let accumulator = 0;        // 計算結果の蓄積
let pendingOperator = null; // 待機中の演算子
let currentInput = "";      // 現在入力中の数字

let isError = false;        // エラー状態
let gt = 0;                 // 前回の計算結果
let memory = 0;             // メモリ

memories.forEach((mem) => {
    mem.addEventListener("click", () => {
        switch (mem.textContent) {
            case "MC":
                memory = 0;
                break;
            case "MR":
                currentInput = String(memory);
                output.textContent = currentInput;
                break;
            case "M-":
                memory -= Number(currentInput);
                currentInput = "";
                break;
            case "M+":
                memory += Number(currentInput);
                currentInput = "";
                break;
            default:
                break;
        }
        if (memory === 0) {
            MEMORY.classList.toggle("active", false);
        } else {
            MEMORY.classList.toggle("active", true);
        }
    });
});

commands.forEach((cmd) => {
    cmd.addEventListener("click", () => {
        switch (cmd.textContent) {
            case "GT":
                if (!isError) {
                    currentInput = String(gt);
                    output.textContent = currentInput;
                }
                break;
            case "AC":
                accumulator = 0;
                pendingOperator = null;
                currentInput = "";
                output.textContent = "0";

                isError = false;
                ERROR.classList.toggle("active", false);
                gt = 0;
                GT.classList.toggle("active", false);
                memory = 0;
                MEMORY.classList.toggle("active", false);
                break;
            case "C":
                if (!isError) {
                    currentInput = "";
                    output.textContent = "0";
                }
                break;
            case "BS":
                if (!isError) {
                    currentInput = currentInput.slice(0, -1);
                    if (currentInput === "-") currentInput = "";
                    output.textContent = currentInput === "" ? "0" : currentInput;
                }
                break;
            default:
                break;
        }
    });
});

numbers.forEach((num) => {
    num.addEventListener("click", () => {
        if (!isError) {
            if (num.textContent === ".") {
                currentInput += currentInput.includes(".") ? "" : ".";
            } else {
                if (currentInput === ""
                    || ((currentInput === "" || currentInput === "0") && num.textContent === "0")) {
                    currentInput = num.textContent;
                } else {
                    currentInput += num.textContent;
                }
            }

            output.textContent = currentInput;
        }
    });
});

operators.forEach((ope) => {
    ope.addEventListener("click", () => {
        if (!isError) {
            if (currentInput === "") {
                pendingOperator = ope;
            } else {
                if (pendingOperator === null) {
                    accumulator = currentInput === "" ? "0" : Number(currentInput);
                    pendingOperator = ope;
                } else {
                    accumulator = calculate(accumulator, Number(currentInput), pendingOperator.textContent);
                    if (accumulator === Infinity || Number.isNaN(accumulator)) {
                        isError = true;
                        ERROR.classList.toggle("active", true);
                        accumulator = 0;
                        pendingOperator = null;
                    } else {
                        pendingOperator = ope;
                    }
                }
                currentInput = "";
                output.textContent = accumulator;
            }
        }
    });
});

equal.addEventListener("click", () => {
    if (!isError) {
        if (pendingOperator === null) {
            accumulator = currentInput === "" ? "0" : Number(currentInput);
            gt = accumulator;
            GT.classList.toggle("active", true);
        } else {
            accumulator = calculate(accumulator, Number(currentInput), pendingOperator.textContent);
            if (accumulator === Infinity || Number.isNaN(accumulator)) {
                ERROR.classList.toggle("active", true);
                accumulator = 0;
            } else {
                gt = accumulator;
                GT.classList.toggle("active", true);
            }
        }
        pendingOperator = null;
        currentInput = "";
        output.textContent = accumulator;
    }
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
