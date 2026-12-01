# object-resolve-path
a simple utility function for getting a value at a path from an object with all the usecases properly covered.
Based on Path pseodoclass from https://github.com/Polymer/observe-js/blob/7e94bb14d7c44b221af7bcc874cf9898f26747d8/src/observe.js#L305

## Install
```
npm i object-resolve-path -S
```

## Usage

```javascript
const resolvePath = require('object-resolve-path');
resolvePath(someObject, 'a.b[0]');	//returns first property from b from a from someObject
resolvePath(someObject, 'a["b-a"][0]');	//this works as well, thanks to the parser/statemachine
//with variables
const someId = 'some-id'
resolvePath(someObject, `a.b['${someId}']`); //return key 'some-id' from the nested a.b object
```

Reads use ordinary JavaScript property lookup, including inherited properties.

`require('object-resolve-path/path').get(path).setValueFrom(obj, value)` can add or update the final property. It returns `false` if an intermediate property is missing or inherited, if the path contains `__proto__`, or if it accesses the `prototype` property of a function.

## Typical usecase?
Bracket notation can address an array index or a key containing punctuation, as in `items[0]["display.name"]`. Invalid path syntax throws an error.

For thorough description, check the [tests](https://github.com/capaj/object-resolve-path/blob/master/test/object-resolve-path.spec.js).

### Similar modules

- Dot and bracket notation, arrays of keys, and an optional default value. [lodash.get](https://www.npmjs.com/package/lodash.get)
- Dot-separated strings and arrays of keys. [dotty](https://github.com/deoxxa/dotty)
- Getters and setters for nested properties. [dot-access](https://github.com/ntharim/dot-access)
- Recursive traversal and lookups by arrays of keys. [js-traverse](https://github.com/ljharb/js-traverse)

## Benchmarks

Run `npm install` and `npm run benchmark` from a checkout. Each getter repeatedly reads the same four-segment path from the same object. The benchmark checks that all six return `"g"` before timing. It reuses the path strings and the key array across iterations.

Measured on Node.js 24.2.0, Linux x64, AMD Ryzen 9 9900X. The margin of error is relative to each throughput estimate.

| Library | Version | Path argument | Lookups/sec | Margin of error |
| --- | --- | --- | ---: | ---: |
| observe-js | 0.5.7 | `b["e"][1].f` | 213,772,659 | ±5.24% |
| object-resolve-path | 1.1.2 | `b["e"][1].f` | 43,044,474 | ±1.41% |
| lodash.get | 4.4.2 | `b["e"][1].f` | 22,111,444 | ±0.61% |
| traverse (js-traverse) | 0.6.14 | `['b', 'e', '1', 'f']` | 21,825,440 | ±2.34% |
| dotty | 0.1.2 | `b.e.1.f` | 12,678,948 | ±0.68% |
| dot-access | 1.0.0 | `b["e"][1].f` | 4,311,561 | ±0.46% |

[![js-standard-style](https://cdn.rawgit.com/feross/standard/master/badge.svg)](https://github.com/feross/standard)
