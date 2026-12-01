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
Most other libraries for accessing deeply nested properties of an object don't work with bracket syntax. This one does work with bracket syntax.

For thorough description, check the [tests](https://github.com/capaj/object-resolve-path/blob/master/test/object-resolve-path.spec.js).

### Similar modules:

https://www.npmjs.com/package/lodash.get (works for both but much much slower, doesn't throw when path is not valid, object-resolve-path does)

https://github.com/deoxxa/dotty (works only for dots)

https://github.com/Ntran013/dot-access  (works only for dots)

https://github.com/substack/js-traverse (much more complex and useful)


## Benchmarks

Measured with Node.js 24.2.0.

```
node benchmark.js
lodash.get x 22,057,922 ops/sec ±0.49% (99 runs sampled)
object-resolve-path x 44,094,957 ops/sec ±0.88% (98 runs sampled)
Fastest is object-resolve-path

```

[![js-standard-style](https://cdn.rawgit.com/feross/standard/master/badge.svg)](https://github.com/feross/standard)
