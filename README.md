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
For repeated reads, keep the result of `Path.get(path)` from `require('object-resolve-path/path')`. Its `getValueFrom(obj)` method skips the path-cache lookup and reads the current properties on each call.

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

Run `npm install` and `npm run benchmark` from a checkout. Each library and workload runs in a fresh Node.js process with warmed paths. To measure a single case, run a command such as `npm run benchmark -- mixed observe-js`.

The **mixed-depth** workload cycles through 12 paths of one to five segments, including array indexes and a quoted key. The **sibling-record** workload cycles through 32 four-segment paths from `profile.rows.r10.value` to `profile.rows.r41.value`. Dotty receives dot-separated strings and traverse receives arrays of keys. The other getters receive dot and bracket notation.

Each round visits every path once. It alternates between two root objects and swaps the profile attached to each root on its next visit. For each timed pair, the benchmark writes a new number at the selected path, calls the getter, and checks its return value.

Results are in millions of update/read pairs per second with relative margins of error. This run used Node.js 24.2.0 on Linux x64 with an AMD Ryzen 9 9900X.

| Library | Version | Mixed depths | Sibling records |
| --- | --- | ---: | ---: |
| object-resolve-path | this checkout | 52.97 ±0.31% | 42.44 ±0.20% |
| observe-js | 0.5.7 | 64.63 ±0.29% | 38.42 ±0.22% |
| traverse (js-traverse) | 0.6.14 | 27.57 ±0.62% | 20.13 ±0.28% |
| lodash.get | 4.4.2 | 18.49 ±0.36% | 15.58 ±0.32% |
| dotty | 0.1.2 | 14.59 ±0.55% | 4.67 ±0.68% |
| dot-access | 1.0.0 | 3.65 ±0.41% | 3.53 ±0.27% |

In this run, observe-js compiled and cached a JavaScript getter for each path during warmup. [observe-js getter implementation](https://github.com/Polymer/observe-js/blob/9bb2c57d851820c55a92097c99be69101a0e9697/src/observe.js#L398)

[![js-standard-style](https://cdn.rawgit.com/feross/standard/master/badge.svg)](https://github.com/feross/standard)
