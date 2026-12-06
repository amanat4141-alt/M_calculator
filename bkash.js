/* =========================
   AUTH GUARD
========================= */
if (typeof checkAuth === "function") {
  checkAuth();
}
/* =========================
   FORMAT FUNCTIONS
========================= */
function formatTK(value) {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) {
    return value.toLocaleString("en-IN");
  }
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatEuro(value) {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ?
    value.toString() :
    value.toFixed(2);
}
/* =========================
   INPUTS
========================= */
const euroInput = document.getElementById("euro");
const tkInput = document.getElementById("tk");
const rateInput = document.getElementById("rate");
/* =========================
   SAFE NUMBER PARSER
========================= */
function parseInput(value) {
  if (!value) return 0;
  return Number(
    value.toString().replace(/,/g, "")
  ) || 0;
}

function getEuro() {
  return parseInput(euroInput?.value);
}

function getTK() {
  return parseInput(tkInput?.value);
}

function getRate() {
  return parseInput(rateInput?.value.replace(/,/g, "."));
}
/* =========================
   EURO FORMATTER
========================= */
function setupDecimalFormatter(input, maxDecimals = 2) {
  if (!input) return;
  input.addEventListener("input", function() {
    let value = this.value.replace(/,/g, ".");
    value = value.replace(/[^0-9.]/g, "");
    const firstDot = value.indexOf(".");
    if (firstDot !== -1) {
      const intPart = value.substring(0, firstDot);
      const decPart = value.substring(firstDot + 1)
        .replace(/\./g, "")
        .substring(0, maxDecimals);
      const formattedInt = intPart ?
        Number(intPart).toLocaleString("en-IN") :
        "0";
      this.value = formattedInt + "." + decPart;
    } else {
      this.value = value ?
        Number(value).toLocaleString("en-IN") :
        "";
    }
  });
}
/* =========================
   TK FORMATTER
========================= */
function setupIntegerFormatter(input) {
  if (!input) return;
  input.addEventListener("input", function() {
    const digits = this.value.replace(/\D/g, "");
    this.value = digits ?
      Number(digits).toLocaleString("en-IN") :
      "";
  });
}
setupDecimalFormatter(euroInput);
setupIntegerFormatter(tkInput);
/* =========================
   RATE FILTER
========================= */
if (rateInput) {
  rateInput.addEventListener("input", function() {
    let value = this.value.replace(/,/g, ".");
    value = value.replace(/[^0-9.]/g, "");
    const parts = value.split(".");
    this.value = parts.length > 1 ?
      parts[0] + "." + parts.slice(1).join("") :
      value;
  });
}
/* =========================
   CHARGE TIERS
========================= */
function getCharge(euro) {
  if (euro >= 1 && euro <= 12) return 1;
  if (euro >= 13 && euro <= 23) return 2;
  if (euro >= 24 && euro <= 59) return 3;
  if (euro >= 60 && euro <= 149) return 4;
  if (euro >= 150) return 5;
  return 0;
}
/* =========================
   BUTTON 1
   EURO → TK
========================= */
function calculateEuro() {
  const euro = getEuro();
  const rate = getRate();
  const resultBox = document.getElementById("euroResult");
  if (!resultBox) return;
  if (euro <= 0 || rate <= 0) {
    resultBox.innerText = "৳ —";
    return;
  }
  const charge = getCharge(euro);
  const euroAfterCharge = euro - charge;
  const bdAmount = euroAfterCharge * rate;
  resultBox.innerText = "৳ " + formatTK(bdAmount);
}
/* =========================
   LIVE TK CALCULATION
   2% ADD
========================= */
function showTKCalculation() {
  const tk = getTK();
  const calculationBox = document.getElementById("tkCalculation");
  if (!calculationBox) return;
  if (tk <= 0) {
    calculationBox.innerText = "পাঠাবো যত টাকা";
    return;
  }
  const totalTK = tk * 1.02;
  calculationBox.innerHTML =
    '<span class="sym-black">৳</span> ' + formatTK(totalTK);
}
/* =========================
   BUTTON 2
   TK → EURO
========================= */
function calculateTK() {
  const tk = getTK();
  const rate = getRate();
  const resultBox = document.getElementById("tkResult");
  if (!resultBox) return;
  if (tk <= 0 || rate <= 0) {
    resultBox.innerText = "€ —";
    return;
  }
  const totalTK = tk * 1.02;
  const euroBeforeCharge = totalTK / rate;
  const charge = getCharge(euroBeforeCharge);
  const finalEuro = euroBeforeCharge + charge;
  resultBox.innerText = "€ " + formatEuro(finalEuro);
}
/* =========================
   LIVE UPDATE
========================= */
if (tkInput) {
  tkInput.addEventListener("input", showTKCalculation);
}
/* =========================
   ENTER KEY
========================= */
if (euroInput) {
  euroInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateEuro();
    }
  });
}
if (tkInput) {
  tkInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateTK();
    }
  });
}
if (rateInput) {
  rateInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateEuro();
      calculateTK();
    }
  });
}
