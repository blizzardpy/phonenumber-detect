#!/usr/bin/env node
"use strict";

const { AsYouType } = require("libphonenumber-js");

const DEFAULT_FILLER_DIGIT = "0";
const DEFAULT_MAX_ADDITIONAL_DIGITS = 20;
const DEFAULT_STABILITY_THRESHOLD = 2;

/**
 * Returns a best-guess formatting pattern for the supplied (possibly partial)
 * international phone number by leveraging libphonenumber's incremental
 * formatter. The function keeps feeding placeholder digits until the template
 * stabilises, then converts the template to a zero-based mask.
 *
 * @param {string} partialNumber input that includes the country code (e.g. "+98912")
 * @param {object} [options]
 * @param {string} [options.fillerDigit="0"] digit to use while probing the formatter
 * @param {number} [options.maxAdditionalDigits=20] how many placeholder digits to try
 * @param {number} [options.stabilityThreshold=2] how many identical templates mark stability
 * @returns {string} pattern such as "00 000 000 0000"
 */
function detectPhonePattern(partialNumber, options = {}) {
  if (typeof partialNumber !== "string") {
    throw new TypeError("partialNumber must be a string");
  }

  const fillerDigit = options.fillerDigit ?? DEFAULT_FILLER_DIGIT;
  if (!/^\d$/.test(fillerDigit)) {
    throw new Error("fillerDigit must be a single digit character");
  }

  const maxAdditionalDigits =
    options.maxAdditionalDigits ?? DEFAULT_MAX_ADDITIONAL_DIGITS;
  const stabilityThreshold =
    options.stabilityThreshold ?? DEFAULT_STABILITY_THRESHOLD;

  const { normalizedInput, hasPlus } = sanitizeInput(partialNumber);
  if (!normalizedInput) {
    throw new Error("Please provide at least one phone digit");
  }

  const typer = new AsYouType();
  typer.input(normalizedInput);

  let stableTemplate = normalizeTemplate(typer.formatter.template, {
    trimPlus: hasPlus,
    fillerDigit
  });
  let result = stableTemplate;
  let identicalRuns = 0;

  for (
    let i = 0;
    i < maxAdditionalDigits && identicalRuns < stabilityThreshold;
    i++
  ) {
    const previousLength = typer.getChars().length;
    typer.input(fillerDigit);

    // libphonenumber stops accepting digits after the maximum possible length,
    // so we bail if nothing changed to avoid a tight loop.
    if (typer.getChars().length === previousLength) {
      break;
    }

    const currentTemplate = normalizeTemplate(typer.formatter.template, {
      trimPlus: hasPlus,
      fillerDigit
    });

    if (!currentTemplate) {
      continue;
    }

    result = currentTemplate;

    if (!stableTemplate) {
      stableTemplate = currentTemplate;
      continue;
    }

    if (currentTemplate === stableTemplate) {
      identicalRuns += 1;
    } else {
      stableTemplate = currentTemplate;
      identicalRuns = 0;
    }
  }

  if (!result) {
    throw new Error("Unable to infer a format for the supplied number");
  }

  return result;
}

function sanitizeInput(rawValue) {
  const trimmed = rawValue.trim();
  const hasPlus = trimmed.startsWith("+");
  const digitsOnly = trimmed.replace(/\D/g, "");
  const normalizedInput =
    hasPlus && digitsOnly ? `+${digitsOnly}` : digitsOnly;
  return { normalizedInput, hasPlus };
}

function normalizeTemplate(template, { trimPlus, fillerDigit }) {
  if (!template) {
    return null;
  }

  let normalized = template;

  if (trimPlus && normalized.startsWith("x")) {
    normalized = normalized.slice(1);
    if (normalized.startsWith(" ")) {
      normalized = normalized.slice(1);
    }
  }

  normalized = normalized.replace(/x/g, fillerDigit).replace(/\s+/g, " ").trim();
  return normalized || null;
}

if (require.main === module) {
  const [, , input] = process.argv;

  if (!input) {
    console.error("Usage: node index.js <partial international phone number>");
    process.exit(1);
  }

  try {
    const pattern = detectPhonePattern(input);
    console.log(pattern);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = {
  detectPhonePattern
};
