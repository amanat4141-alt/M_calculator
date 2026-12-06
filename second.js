/* =========================
   AUTH GUARD
========================= */
if (typeof checkAuth === "function") {
  checkAuth();
}

/* FORMAT TK */
function formatTK(value) {
  const number = Number(value);

  if (Number.isInteger(number)) {
    return number.toLocaleString("en-IN");
  }

  return number.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/* FORMAT EURO */
function formatEuro(value) {
  const number = Number(value);

  if (Number.isInteger(number)) {
    return number.toString();
  }

  return number.toFixed(2);
}

/* INPUT FORMATTER */
function setupDecimalFormatter(input, maxDecimals) {
  if (!input) return;

  maxDecimals = maxDecimals || 2;

  input.addEventListener("input", function() {
    let value = this.value;

    value = value.replace(/,/g, ".");
    value = value.replace(/[^0-9.]/g, "");

    const firstDot = value.indexOf(".");

    if (firstDot !== -1) {
      const intPart = value.substring(0, firstDot);

      const decPart = value
        .substring(firstDot + 1)
        .replace(/\./g, "")
        .substring(0, maxDecimals);

      value = intPart + "." + decPart;
    }

    if (value.includes(".")) {
      const [intPart, decPart] = value.split(".");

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

/* INPUTS */
const euroInput = document.getElementById("euro");
const rateInput = document.getElementById("rate");

setupDecimalFormatter(euroInput, 2);

/* RATE FILTER */
if (rateInput) {
  rateInput.addEventListener("keydown", function(event) {
    if (
      event.key === "e" ||
      event.key === "E" ||
      event.key === "+" ||
      event.key === "-"
    ) {
      event.preventDefault();
      return;
    }
  });

  rateInput.addEventListener("input", function() {
    let value = this.value;

    value = value.replace(/,/g, ".");
    value = value.replace(/[^0-9.]/g, "");

    const firstDot = value.indexOf(".");

    if (firstDot !== -1) {
      value =
        value.substring(0, firstDot + 1) +
        value.substring(firstDot + 1).replace(/\./g, "");
    }

    this.value = value;
  });
}

/* GET VALUES */
function getEuro() {
  if (!euroInput) return 0;

  return parseFloat(euroInput.value.replace(/,/g, ""));
}

function getRate() {
  if (!rateInput) return 0;

  return parseFloat(
    rateInput.value.replace(/,/g, ".")
  );
}

/* BUTTON 1 — খরচ এবং বোনাস সহ */
function calculateEuro() {
  const euro = getEuro();
  const rate = getRate();

  const resultBox = document.getElementById("result");

  if (!euro || !rate || euro <= 0 || rate <= 0) {
    resultBox.innerText = "৳ —";
    return;
  }

  const expense = getCommissionExpense(euro);
  const euroAfterExpense = euro - expense;

  const bdBeforePercentage = euroAfterExpense * rate;
  const bdFinal = bdBeforePercentage * 1.025;

  resultBox.innerText = "৳ " + formatTK(bdFinal);
}

/* BUTTON 2 — খরচ আলাদা */
function calculateSeparateCost() {
  const euro = getEuro();
  const rate = getRate();

  const resultBox = document.getElementById("costResult");
  const message = document.getElementById("separateCostMessage");

  if (!euro || !rate || euro <= 0 || rate <= 0) {
    resultBox.innerText = "৳ —";

    if (message) {
      message.innerText = "";
    }

    return;
  }

  /* আগের হিসাব অপরিবর্তিত */
  const bdBeforePercentage = euro * rate;
  const bdFinal = bdBeforePercentage * 1.025;

  resultBox.innerText = "৳ " + formatTK(bdFinal);

  /* আলাদা কমিশন €500 সীমা অনুযায়ী */
  const commission = getSeparateCommission(euro);

  if (message) {
    message.innerText =
      "আলাদা কমিশন দিতে হবে: € " +
      formatEuro(commission);
  }
}

/* ENTER KEY */
if (euroInput) {
  euroInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateEuro();
      calculateSeparateCost();
    }
  });
}

if (rateInput) {
  rateInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateEuro();
      calculateSeparateCost();
    }
  });
}
