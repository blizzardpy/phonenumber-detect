const assert = require("assert");

const { detectPhonePattern } = require("./index");

function run() {
  assert.strictEqual(
    detectPhonePattern("+98912"),
    "00 000 000 0000",
    "Iran mobile pattern mismatch"
  );

  assert.strictEqual(
    detectPhonePattern("+9821"),
    "00 00 0000 0000",
    "Tehran landline pattern mismatch"
  );

  assert.strictEqual(
    detectPhonePattern("+1415"),
    "0 000 000 0000",
    "NANP pattern mismatch"
  );

  assert.throws(
    () => detectPhonePattern(123),
    /string/,
    "Non-string inputs should throw"
  );

  assert.throws(
    () => detectPhonePattern("+98912", { fillerDigit: "ab" }),
    /single digit/,
    "Invalid filler digits should throw"
  );

  console.log("All tests passed");
}

run();
