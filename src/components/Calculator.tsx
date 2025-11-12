"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

type Operator = "+" | "-" | "×" | "÷";

function round(n: number) {
  return Math.round((n + Number.EPSILON) * 1e12) / 1e12;
}

function toDisplay(value: number) {
  const s = String(round(value));
  return s.length > 16 ? Number(value).toExponential(6) : s;
}

export default function Calculator() {
  const [display, setDisplay] = useState<string>("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Operator | null>(null);
  const [waiting, setWaiting] = useState<boolean>(false);
  const [lastOperand, setLastOperand] = useState<number | null>(null);
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);
  const [memory, setMemory] = useState<number>(0);

  const hasMemory = useMemo(() => memory !== 0, [memory]);

  const inputDigit = useCallback((d: string) => {
    if (waiting) {
      setDisplay(d);
      setWaiting(false);
      return;
    }
    setDisplay((prev) => (prev === "0" ? d : prev + d));
  }, [waiting]);

  const inputDot = useCallback(() => {
    setDisplay((prev) => (prev.includes(".") ? prev : prev + "."));
  }, []);

  const clearAll = useCallback(() => {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setWaiting(false);
    setLastOperand(null);
  }, []);

  const backspace = useCallback(() => {
    setDisplay((prev) => {
      if (waiting) return prev;
      const next = prev.length > 1 ? prev.slice(0, -1) : "0";
      return next;
    });
  }, [waiting]);

  const toggleSign = useCallback(() => {
    const v = parseFloat(display);
    setDisplay(toDisplay(-v));
  }, [display]);

  const inputPercent = useCallback(() => {
    const v = parseFloat(display);
    setDisplay(toDisplay(v / 100));
  }, [display]);

  function applyOperator(currentOp: Operator, a: number, b: number) {
    switch (currentOp) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? NaN : a / b;
    }
  }

  const chooseOperator = useCallback((nextOp: Operator) => {
    const v = parseFloat(display);
    if (acc === null) {
      setAcc(v);
    } else if (op && !waiting) {
      const r = applyOperator(op, acc, v);
      setAcc(r);
      setDisplay(Number.isNaN(r) ? "Error" : toDisplay(r));
    }
    setOp(nextOp);
    setWaiting(true);
  }, [display, acc, op, waiting]);

  const equals = useCallback(() => {
    const v = parseFloat(display);
    if (op && acc !== null) {
      const operand = waiting && lastOperand !== null ? lastOperand : v;
      const r = applyOperator(op, acc, operand);
      const resultStr = Number.isNaN(r) ? "Error" : toDisplay(r);
      const expr = `${toDisplay(acc)} ${op} ${toDisplay(operand)} = ${resultStr}`;
      setHistory((h) => [{ expression: expr, result: resultStr }, ...h].slice(0, 10));
      setDisplay(resultStr);
      setAcc(Number.isNaN(r) ? null : r);
      setLastOperand(operand);
      setWaiting(true);
    }
  }, [display, op, acc, waiting, lastOperand]);

  const memClear = useCallback(() => {
    setMemory(0);
  }, []);

  const memRecall = useCallback(() => {
    setDisplay(toDisplay(memory));
    setWaiting(false);
  }, [memory]);

  const memAdd = useCallback(() => {
    const v = parseFloat(display);
    setMemory((m) => round(m + v));
  }, [display]);

  const memSubtract = useCallback(() => {
    const v = parseFloat(display);
    setMemory((m) => round(m - v));
  }, [display]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key >= "0" && e.key <= "9") {
        inputDigit(e.key);
        return;
      }
      if (e.key === ".") {
        inputDot();
        return;
      }
      if (e.key === "+") {
        chooseOperator("+");
        return;
      }
      if (e.key === "-") {
        chooseOperator("-");
        return;
      }
      if (e.key === "*") {
        chooseOperator("×");
        return;
      }
      if (e.key === "/") {
        chooseOperator("÷");
        return;
      }
      if (e.key === "Enter" || e.key === "=") {
        equals();
        return;
      }
      if (e.key === "Backspace") {
        backspace();
        return;
      }
      if (e.key.toLowerCase() === "c" || e.key === "Escape") {
        clearAll();
        return;
      }
      if (e.key === "%") {
        inputPercent();
        return;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inputDigit, inputDot, chooseOperator, equals, backspace, clearAll, inputPercent]);

  return (
    <div className="mx-auto w-full max-w-md p-4">
      <div className="rounded-2xl bg-zinc-100 p-4 shadow-sm dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Calculadora</div>
          <div className={`text-xs ${hasMemory ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400"}`}>M</div>
        </div>
        <div className="mb-4 min-h-[64px] rounded-xl bg-white px-3 py-4 text-right text-3xl font-semibold tracking-wider text-zinc-900 shadow-inner dark:bg-black dark:text-zinc-50">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button onClick={memClear} className="rounded-xl bg-zinc-200 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700">MC</button>
          <button onClick={memRecall} className="rounded-xl bg-zinc-200 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700">MR</button>
          <button onClick={memAdd} className="rounded-xl bg-zinc-200 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700">M+</button>
          <button onClick={memSubtract} className="rounded-xl bg-zinc-200 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700">M-</button>

          <button onClick={clearAll} className="rounded-xl bg-zinc-300 py-3 font-semibold text-zinc-900 hover:bg-zinc-400 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600">AC</button>
          <button onClick={toggleSign} className="rounded-xl bg-zinc-300 py-3 font-semibold text-zinc-900 hover:bg-zinc-400 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600">±</button>
          <button onClick={inputPercent} className="rounded-xl bg-zinc-300 py-3 font-semibold text-zinc-900 hover:bg-zinc-400 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600">%</button>
          <button onClick={() => chooseOperator("÷")} className="rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-600">÷</button>

          <button onClick={() => inputDigit("7")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">7</button>
          <button onClick={() => inputDigit("8")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">8</button>
          <button onClick={() => inputDigit("9")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">9</button>
          <button onClick={() => chooseOperator("×")} className="rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-600">×</button>

          <button onClick={() => inputDigit("4")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">4</button>
          <button onClick={() => inputDigit("5")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">5</button>
          <button onClick={() => inputDigit("6")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">6</button>
          <button onClick={() => chooseOperator("-")} className="rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-600">−</button>

          <button onClick={() => inputDigit("1")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">1</button>
          <button onClick={() => inputDigit("2")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">2</button>
          <button onClick={() => inputDigit("3")} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">3</button>
          <button onClick={() => chooseOperator("+")} className="rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-600">+</button>

          <button onClick={() => inputDigit("0")} className="col-span-2 rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">0</button>
          <button onClick={inputDot} className="rounded-xl bg-zinc-200 py-3 font-semibold hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">.</button>
          <button onClick={equals} className="rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700">=</button>

          <button onClick={backspace} className="col-span-4 rounded-xl bg-zinc-300 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-400 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600">⌫</button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-zinc-100 p-4 shadow-sm dark:bg-zinc-900">
        <div className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Historial</div>
        <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
          {history.length === 0 && <li className="text-zinc-400">Vacío</li>}
          {history.map((h, i) => (
            <li key={i} className="flex justify-between">
              <span>{h.expression}</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">{h.result}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}