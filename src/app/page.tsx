"use client";

import { useState } from "react";

// -------------------- GCD --------------------
interface GCDResult {
  gcd: number;
  steps: string[];
  totalSteps: number;
}

const gcdWithSteps = (a: number, b: number): GCDResult => {
  let steps: string[] = [];
  let stepCount = 0;

  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    stepCount++;
    steps.push(`Step ${stepCount}: ${a} = ${b}*${q} + ${r}`);
    a = b;
    b = r;
  }

  steps.push(`Final GCD = ${a}`);
  return { gcd: a, steps, totalSteps: stepCount };
};

// -------------------- Extended Euclidean Algorithm --------------------
interface EEAResult {
  gcd: number;
  x: number;
  y: number;
  steps: string[];
  totalSteps: number;
}

const extendedEuclid = (A: number, B: number): EEAResult => {
  const eqs: { a: number; b: number; q: number; r: number }[] = [];
  let a = A;
  let b = B;

  let x = 0;
  let y = 0;

  // ---------------- Forward Euclidean Algorithm ----------------
  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    eqs.push({ a, b, q, r });
    a = b;
    b = r;
  }

  const gcd = a;
  const steps: string[] = [];

  // ---------------- Backward Substitution ----------------
  if (eqs.length >= 2) {
    const backwardSteps: string[] = [];

    // Step 1: Show all forward equations
    for (let i = 0; i < eqs.length; i++) {
      const eq = eqs[i];
      if (eq.r > 0) {
        backwardSteps.push(`${eq.r} = ${eq.a} - ${eq.b}*${eq.q}`);
      }
    }

    // Step 2: Perform backward substitutions with algebraic simplification
    // Start from the second-to-last equation (the one that gives us the gcd)
    if (eqs.length >= 3) {
      const gcdEq = eqs[eqs.length - 2]; // 18 = 54 - 36*1
      const prev1 = eqs[eqs.length - 3]; // 36 = 198 - 54*3
      const prev2 = eqs.length >= 4 ? eqs[eqs.length - 4] : null; // 54 = 252 - 198*1

      // Substitute 36 into 18 equation
      backwardSteps.push(`${gcdEq.r} = ${gcdEq.a} - (${prev1.a} - ${prev1.b}*${prev1.q})`);
      backwardSteps.push(`${gcdEq.r} = ${gcdEq.a} - ${prev1.a} + ${prev1.b}*${prev1.q}`);
      
      // Simplify: 18 = 54 - 198 + 54*3 = 54*(1+3) - 198 = 54*4 - 198
      const simplified1 = `${gcdEq.r} = ${gcdEq.a}*${1 + prev1.q} - ${prev1.a}`;
      backwardSteps.push(`${gcdEq.r} = ${gcdEq.a} - ${prev1.a} + ${gcdEq.a}*${prev1.q} ===> ${simplified1}`);

      // If we have one more equation back, substitute further
      if (prev2) {
        // Now we have: 18 = 54*4 - 198
        // But 54 = 252 - 198*1, so substitute
        backwardSteps.push(`${gcdEq.r} = (${prev2.a} - ${prev2.b}*${prev2.q})*${1 + prev1.q} - ${prev1.a}`);
        backwardSteps.push(`${gcdEq.r} = ${prev2.a}*${1 + prev1.q} - ${prev2.b}*${prev2.q}*${1 + prev1.q} - ${prev1.a}`);
        
        // Since prev2.b = prev1.a (198 in your example)
        // 18 = 252*4 - 198*1*4 - 198
        backwardSteps.push(`${gcdEq.r} = ${prev2.a}*${1 + prev1.q} - ${prev1.a}*${prev2.q}*${1 + prev1.q} - ${prev1.a}`);
        
        // Combine the 198 terms: -198*4 - 198 = -198*5
        const combinedCoeff = prev2.q * (1 + prev1.q) + 1;
        const finalForm = `${gcdEq.r} = ${prev2.a}*${1 + prev1.q} - ${prev1.a}*${combinedCoeff}`;
        backwardSteps.push(`${gcdEq.r} = ${prev2.a}*${1 + prev1.q} - ${prev1.a}*(${prev2.q}*${1 + prev1.q} + 1) ===> ${finalForm}`);
      }
    }

    // Also show the intermediate step for 36
    if (eqs.length >= 3) {
      const prev1 = eqs[eqs.length - 3]; // 36 = 198 - 54*3
      const prev2 = eqs.length >= 4 ? eqs[eqs.length - 4] : null; // 54 = 252 - 198*1
      
      if (prev2) {
        backwardSteps.push(`${prev1.r} = ${prev1.a} - (${prev2.a} - ${prev2.b}*${prev2.q})*${prev1.q}`);
        backwardSteps.push(`${prev1.r} = ${prev1.a} - ${prev2.a}*${prev1.q} + ${prev2.b}*${prev2.q}*${prev1.q}`);
        
        // Since prev2.b = prev1.a (198 in your example)
        // 36 = 198 - 252*3 + 198*1*3
        const simplified36 = `${prev1.r} = ${prev1.a}*${prev2.q * prev1.q + 1} - ${prev2.a}*${prev1.q}`;
        backwardSteps.push(`${prev1.r} = ${prev1.a} - ${prev2.a}*${prev1.q} + ${prev1.a}*${prev2.q}*${prev1.q} ===> ${simplified36}`);
      }
    }

    // Step 3: compute x, y using the extended algorithm
    let sPrev = 1,
      tPrev = 0,
      sCurr = 0,
      tCurr = 1;
    a = A;
    b = B;

    while (b !== 0) {
      const q = Math.floor(a / b);
      const r = a % b;

      const sNext = sPrev - q * sCurr;
      const tNext = tPrev - q * tCurr;

      sPrev = sCurr;
      tPrev = tCurr;
      sCurr = sNext;
      tCurr = tNext;

      a = b;
      b = r;
    }

    x = sPrev;
    y = tPrev;

    backwardSteps.push(`Final: ${gcd} = (${A}*${x}) + (${B}*${y})`);
    backwardSteps.push(`x = ${x}, y = ${y}`);

    steps.push(...backwardSteps);
  } else {
    // Handle simple cases
    if (eqs.length === 1) {
      const eq = eqs[0];
      steps.push(`${eq.r} = ${eq.a} - ${eq.b}*${eq.q}`);
      x = 1;
      y = -eq.q;
      steps.push(`${gcd} = ${A}*${x} + ${B}*${y}`);
      steps.push(`x = ${x}, y = ${y}`);
    } else {
      steps.push(`${gcd} = ${A}*1 + ${B}*0`);
      steps.push(`x = 1, y = 0`);
      x = 1;
      y = 0;
    }
  }

  return { gcd, x, y, steps, totalSteps: steps.length };
};


// -------------------- Main Component --------------------
export default function Home() {
  const [mode, setMode] = useState<"GCD" | "EEA">("GCD");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [gcdData, setGcdData] = useState<GCDResult | null>(null);
  const [eeaData, setEeaData] = useState<EEAResult | null>(null);

  const handleCalculate = () => {
    const A = parseInt(a);
    const B = parseInt(b);

    if (isNaN(A) || isNaN(B)) {
      alert("Please enter valid integers for A and B");
      return;
    }

    if (mode === "GCD") {
      setGcdData(gcdWithSteps(A, B));
      setEeaData(null);
    } else {
      setEeaData(extendedEuclid(A, B));
      setGcdData(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-center">GCD & EEA Calculator</h1>

        {/* Mode Selector */}
        <div className="flex justify-center space-x-4">
          <button
            className={`px-4 py-2 rounded ${
              mode === "GCD" ? "bg-blue-600" : "bg-gray-800 hover:bg-gray-700"
            }`}
            onClick={() => setMode("GCD")}
          >
            GCD
          </button>
          <button
            className={`px-4 py-2 rounded ${
              mode === "EEA" ? "bg-blue-600" : "bg-gray-800 hover:bg-gray-700"
            }`}
            onClick={() => setMode("EEA")}
          >
            EEA
          </button>
        </div>

        {/* Inputs */}
        <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
          <input
            type="number"
            placeholder="Enter A"
            className="flex-1 p-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-blue-500"
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
          <input
            type="number"
            placeholder="Enter B"
            className="flex-1 p-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-blue-500"
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
        </div>

        <div className="flex justify-center">
          <button
            className="px-6 py-2 bg-blue-600 rounded hover:bg-blue-500"
            onClick={handleCalculate}
          >
            Calculate
          </button>
        </div>

        {/* GCD Result */}
        {gcdData && (
          <div className="p-4 bg-gray-800 rounded border border-gray-700 space-y-2">
            <h2 className="text-xl font-bold">GCD Result</h2>
            <p className="text-lg">
              gcd({a}, {b}) = <b>{gcdData.gcd}</b>
            </p>
            <p>Total steps: <b>{gcdData.totalSteps}</b></p>

            <h3 className="font-semibold">Steps:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {gcdData.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            <p className="mt-3 text-green-400">
              ✔ Each step: A = B*q + r. Last non-zero remainder is gcd.
            </p>
          </div>
        )}

        {/* EEA Result */}
        {eeaData && (
          <div className="p-4 bg-gray-800 rounded border border-gray-700 space-y-2">
            <h2 className="text-xl font-bold">Extended Euclidean Algorithm</h2>
            <p>
              gcd({a}, {b}) = <b>{eeaData.gcd}</b>
            </p>
            <p>
              x = <b>{eeaData.x}</b>, y = <b>{eeaData.y}</b>
            </p>
            <p>
              Equation:{" "}
              <code className="text-green-400">
                {eeaData.gcd} = {a}*{eeaData.x} + {b}*{eeaData.y}
              </code>
            </p>

            <h3 className="font-semibold">Backward Steps:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm whitespace-pre-wrap">
              {eeaData.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            <p className="mt-3 text-green-400">
              ✔ Backward substitution: start from one step before last and move backward to express gcd as A*x + B*y.
            </p>
          </div>
        )}
          <div className="max-w-7xl mx-auto px-3 sm:px-4">
            <div className="border-t border-gray-800 pt-4 sm:pt-6 text-center text-gray-500 text-xs sm:text-sm">
              <p>© {new Date().getFullYear()} All rights reserved.</p>
              <p className="mt-1">~ Alex .D Mekhail ~</p>
            </div>
          </div>
        
      </div>
      
    </div>
    
  );
}
