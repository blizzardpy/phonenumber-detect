# Phone Pattern Detector

Detects the expected formatting mask for an international phone number even when only the first few digits (including country code) are available. The logic relies on `libphonenumber-js`'s `AsYouType` formatter: we feed the partial number, append placeholder digits until the template stabilises, and convert the resulting mask into zero-based placeholders.

## Usage

```bash
node index.js '+98912'
# -> 00 000 000 0000
```

Programmatic usage:

```js
const { detectPhonePattern } = require('./index');
console.log(detectPhonePattern('+9821')); // 00 00 0000 0000
```

## Tests

```bash
npm test
```

## Attribution

Implementation by Codex (ChatGPT) after analysing Mahmoud's challenge description.
