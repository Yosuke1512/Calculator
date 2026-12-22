const memories = document.querySelectorAll(".memory");
const commands = document.querySelectorAll(".command");
const numbers = document.querySelectorAll(".number");
const operators = document.querySelectorAll(".operator");
const equal = document.querySelector(".equal");

const output = document.getElementById("display-output");

const ERROR = document.getElementById("error");
const GT = document.getElementById("gt");
const MEMORY = document.getElementById("memory");

const MAX_DIGITS = 15;      // 入力・表示できる最大桁数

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
                currentInput = formatNumber(memory);
                startsNewInput = true;
                show(currentInput);
                break;
            case "M-":
                memory = calculate(memory, Number(output.textContent), "-");
                startsNewInput = true;
                break;
            case "M+":
                memory = calculate(memory, Number(output.textContent), "+");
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
                    currentInput = formatNumber(gt);
                    startsNewInput = true;
                    show(currentInput);
                }
                break;
            case "AC":
                accumulator = 0;
                pendingOperator = null;
                currentInput = "";
                show("0");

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
                    // 計算の途中でなければ、直前の計算結果も消す
                    if (pendingOperator === null) accumulator = 0;
                    show("0");
                }
                break;
            case "BS":
                if (!isError && currentInput !== "") {
                    // 末尾に残った符号や指数部（"-"、"1e+" など）も取り除く
                    currentInput = currentInput.slice(0, -1).replace(/(^-|e[+-]?)$/, "");
                    startsNewInput = false;
                    show(currentInput === "" ? "0" : currentInput);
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
                if (currentInput === "") currentInput = "0";
                currentInput += currentInput.includes(".") ? "" : ".";
            } else {
                if (currentInput === "" || currentInput === "0") {
                    currentInput = num.textContent;
                } else if (currentInput.replace(/\D/g, "").length < MAX_DIGITS) {
                    currentInput += num.textContent;
                }
            }

            show(currentInput);
        }
    });
});

operators.forEach((ope) => {
    ope.addEventListener("click", () => {
        if (!isError) {
            if (currentInput === "") {
                pendingOperator = ope;
            } else {
                const input = Number(currentInput);
                accumulator = pendingOperator === null
                    ? input
                    : calculate(accumulator, input, pendingOperator.textContent);
                pendingOperator = ope;
                if (!Number.isFinite(accumulator)) {
                    setError();
                }
                currentInput = "";
                show(formatNumber(accumulator));
            }
        }
    });
});

equal.addEventListener("click", () => {
    if (!isError) {
        // 演算子の直後の "=" は、演算子を無視して直前の値を結果とする
        if (pendingOperator !== null && currentInput !== "") {
            accumulator = calculate(accumulator, Number(currentInput), pendingOperator.textContent);
        } else if (currentInput !== "") {
            accumulator = Number(currentInput);
        }
        if (Number.isFinite(accumulator)) {
            gt = accumulator;
            GT.classList.toggle("active", true);
        } else {
            setError();
        }
        pendingOperator = null;
        currentInput = "";
        show(formatNumber(accumulator));
    }
});

// キーボードのキーと画面のボタンの対応
const keyToButton = {
    "*": "×",
    "/": "÷",
    ",": ".",
    "Enter": "=",
    "Backspace": "BS",
    "Delete": "C",
    "Escape": "AC",
};

document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const label = keyToButton[event.key] ?? event.key;
    const button = [...document.querySelectorAll(".btn")].find((btn) => btn.textContent === label);
    if (!button) return;
    event.preventDefault(); // フォーカス中のボタンの二重入力などを防ぐ
    const isRepeatable = button.classList.contains("number") || label === "BS";
    if (event.repeat && !isRepeatable) return;
    button.click();
});

function setError() {
    isError = true;
    ERROR.classList.toggle("active", true);
    accumulator = 0;
    pendingOperator = null;
}

function show(text) {
    output.textContent = text;
    output.classList.toggle("long", text.length > MAX_DIGITS + 2);
}

// 整数部が最大桁数を超える数は指数表記にする
function formatNumber(value) {
    if (Math.abs(value) < 10 ** MAX_DIGITS) return String(value);
    return value.toExponential(MAX_DIGITS - 1).replace(/\.?0+e/, "e");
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

// 小数計算の誤差（0.1 + 0.2 など）を有効数字の最大桁数で丸める
function roundResult(value) {
    return Number.isInteger(value) ? value : Number(value.toPrecision(MAX_DIGITS));
}
