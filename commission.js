/* =====================================
   COMMISSION SETTINGS
===================================== */

const COMMISSION_STORAGE_KEY = "euroCommissionSettings";

const DEFAULT_COMMISSION = {
  low: 6.50,
  high: 8.30
};

/*
  MAIN LIMIT:
  500 + বেশি কমিশন

  SEPARATE LIMIT:
  সবসময় 500
*/

const MAIN_COMMISSION_BASE_LIMIT = 500;
const SEPARATE_COMMISSION_LIMIT = 500;

/* Get saved settings */
function getCommissionSettings() {
  try {
    const saved = localStorage.getItem(COMMISSION_STORAGE_KEY);

    if (saved) {
      const settings = JSON.parse(saved);

      const low = Number(settings.low);
      const high = Number(settings.high);

      if (
        Number.isFinite(low) &&
        Number.isFinite(high) &&
        low >= 0 &&
        high >= 0
      ) {
        return {
          low,
          high
        };
      }
    }
  } catch (error) {
    console.error("Commission settings error:", error);
  }

  return {
    ...DEFAULT_COMMISSION
  };
}

/* Dynamic automatic limit */
function getCommissionLimit() {
  const settings = getCommissionSettings();

  return MAIN_COMMISSION_BASE_LIMIT + settings.high;
}

/* Main commission calculation */
function getCommissionExpense(euro) {
  const settings = getCommissionSettings();
  const limit = getCommissionLimit();

  return Number(euro) > limit ?
    settings.high :
    settings.low;
}

/* Separate cost commission */
function getSeparateCommission(euro) {
  const settings = getCommissionSettings();

  return Number(euro) > SEPARATE_COMMISSION_LIMIT ?
    settings.high :
    settings.low;
}

/* Format */
function commissionFormat(value) {
  return Number(value).toFixed(2);
}

/* Update displays */
function updateCommissionDisplay() {
  const settings = getCommissionSettings();
  const limit = getCommissionLimit();

  const lowInput = document.getElementById("commissionLow");
  const highInput = document.getElementById("commissionHigh");

  const limitDisplay = document.getElementById("commissionLimit");

  const separateLabel =
    document.getElementById("separateCommissionLabel");

  const bonusLabel =
    document.getElementById("bonusCommissionLabel");

  if (lowInput && document.activeElement !== lowInput) {
    lowInput.value = commissionFormat(settings.low);
  }

  if (highInput && document.activeElement !== highInput) {
    highInput.value = commissionFormat(settings.high);
  }

  if (limitDisplay) {
    /*
      index.html:
      500 + বেশি কমিশন দেখাবে।

      second.html:
      শুধু বেশি কমিশনের অঙ্ক দেখাবে।
    */

    if (document.getElementById("euro")) {
      limitDisplay.textContent =
        commissionFormat(settings.high) + " €";
    } else {
      limitDisplay.textContent =
        commissionFormat(limit) + " €";
    }
  }

  if (separateLabel) {
    separateLabel.textContent =
      commissionFormat(settings.low) + "/" +
      commissionFormat(settings.high);
  }

  if (bonusLabel) {
    bonusLabel.textContent =
      commissionFormat(settings.low) + "/" +
      commissionFormat(settings.high);
  }
}

/* Save settings */
function saveCommissionSettings() {
  const lowInput = document.getElementById("commissionLow");
  const highInput = document.getElementById("commissionHigh");

  const message = document.getElementById("commissionMessage");

  if (!lowInput || !highInput) return;

  const low = Number(lowInput.value);
  const high = Number(highInput.value);

  if (
    lowInput.value.trim() === "" ||
    highInput.value.trim() === "" ||
    !Number.isFinite(low) ||
    !Number.isFinite(high) ||
    low < 0 ||
    high < 0
  ) {
    if (message) {
      message.textContent = "সঠিক কমিশন রেট দিন।";
      message.style.color = "#dc2626";
    }

    return;
  }

  /* Save to localStorage */
  localStorage.setItem(
    COMMISSION_STORAGE_KEY,
    JSON.stringify({
      low,
      high
    })
  );

  /* Update all commission displays */
  updateCommissionDisplay();

  /* Success message on the same page */
  const successMessage =
    commissionFormat(low) + " / " +
    commissionFormat(high) +
    " Commission Saved Successfully!";

  if (message) {
    message.textContent = successMessage;
    message.style.color = "#059669";
  }

  /* Notify other scripts/tabs */
  window.dispatchEvent(new Event("commissionUpdated"));
}

/* Initialize */
document.addEventListener("DOMContentLoaded", function() {
  updateCommissionDisplay();
});

/* Update if changed in another tab */
window.addEventListener("storage", function(event) {
  if (event.key === COMMISSION_STORAGE_KEY) {
    updateCommissionDisplay();
  }
});
