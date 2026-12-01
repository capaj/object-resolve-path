var assert = require('assert')
var Benchmark = require('benchmark')
var dotAccess = require('dot-access')
var dotty = require('dotty')
var lodashGet = require('lodash.get')
var observePath = require('observe-js').Path
var traverse = require('traverse')
var objectResolvePath = require('./object-resolve-path')

var suite = new Benchmark.Suite()
var obj = { b: { e: [{}, { f: 'g' }] } }
var bracketPath = 'b["e"][1].f'
var dotPath = 'b.e.1.f'
var keys = ['b', 'e', '1', 'f']
var result

function addGetter (name, read) {
  assert.strictEqual(read(), 'g', name + ' did not resolve the expected value')
  suite.add(name, function () {
    result = read()
  })
}

addGetter('object-resolve-path', function () {
  return objectResolvePath(obj, bracketPath)
})
addGetter('lodash.get', function () {
  return lodashGet(obj, bracketPath)
})
addGetter('dotty', function () {
  return dotty.get(obj, dotPath)
})
addGetter('dot-access', function () {
  return dotAccess.get(obj, bracketPath)
})
addGetter('traverse', function () {
  return traverse(obj).get(keys)
})
addGetter('observe-js', function () {
  return observePath.get(bracketPath).getValueFrom(obj)
})

suite
  .on('cycle', function (event) {
    if (event.target.error) throw event.target.error
    assert.strictEqual(result, 'g', event.target.name)
    console.log(String(event.target))
  })
  .on('complete', function () {
    console.log('Fastest is ' + this.filter('fastest').map('name'))
  })
  .run({ 'async': true })
