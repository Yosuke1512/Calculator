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

let startsNewInput = false; // 次の数字キーで新しく入力を始めるか

let isError = false;        // エラー状態
let gt = 0;                 // 前回の計算結果
let memory = 0;             // メモリ

memories.forEach((mem) => {
    mem.addEventListener("click", () => {
        if (isError) return;
        switch (mem.textContent) {
            case "MC":
                memory = 0;
                break;
            case "MR":
                currentInput = String(memory);
                startsNewInput = true;
                output.textContent = currentInput;
                break;
            case "M-":
                memory = calculate(memory, toNumber(output.textContent), "-");
                startsNewInput = true;
                break;
            case "M+":
                memory = calculate(memory, toNumber(output.textContent), "+");
                startsNewInput = true;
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
                    startsNewInput = true;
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
                    // 末尾に残った符号や指数部（"-"、"1e+" など）も取り除く
                    currentInput = currentInput.slice(0, -1).replace(/(^-|e[+-]?)$/, "");
                    startsNewInput = false;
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
            if (startsNewInput) {
                currentInput = "";
                startsNewInput = false;
            }
            if (num.textContent === ".") {
                currentInput += currentInput.includes(".") ? "" : ".";
            } else {
                if (currentInput === "" || currentInput === "0") {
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
                const input = toNumber(currentInput);
                accumulator = pendingOperator === null
                    ? input
                    : calculate(accumulator, input, pendingOperator.textContent);
                pendingOperator = ope;
                if (!Number.isFinite(accumulator)) {
                    setError();
                }
                currentInput = "";
                output.textContent = accumulator;
            }
        }
    });
});

equal.addEventListener("click", () => {
    if (!isError) {
        if (pendingOperator !== null) {
            accumulator = calculate(accumulator, toNumber(currentInput), pendingOperator.textContent);
        } else if (currentInput !== "") {
            accumulator = toNumber(currentInput);
        }
        if (Number.isFinite(accumulator)) {
            gt = accumulator;
            GT.classList.toggle("active", true);
        } else {
            setError();
        }
        pendingOperator = null;
        currentInput = "";
        output.textContent = accumulator;
    }
});

function setError() {
    isError = true;
    ERROR.classList.toggle("active", true);
    accumulator = 0;
    pendingOperator = null;
}

function toNumber(text) {
    return text === "." ? 0 : Number(text);
}

function calculate(a, b, ope) {
    switch (ope) {
        case "+":
            return roundResult(a + b);
        case "-":
            return roundResult(a - b);
        case "×":
            return roundResult(a * b);
        case "÷":
            return roundResult(a / b);
    }
}

// 小数計算の誤差（0.1 + 0.2 など）を有効数字15桁で丸める
function roundResult(value) {
    return Number.isInteger(value) ? value : Number(value.toPrecision(15));
}
