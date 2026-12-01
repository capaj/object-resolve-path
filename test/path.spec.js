var expect = require('chai').expect
var resolve = require('..')
var Path = require('../path')

describe('path getters', function () {
  it('normalizes array-like and string-coercible inputs to Path.get', function () {
    var obj = { profile: { score: 7 } }
    var path = Path.get('profile.score')

    expect(Path.get(path)).to.equal(path)
    expect(Path.get({ toString: function () { return 'profile.score' } })).to.equal(path)
    expect(Path.get({ 0: 'profile', 1: 'score', length: 2 }).getValueFrom(obj)).to.equal(7)
    expect(Path.get(null)).to.equal(Path.get(''))
    expect(Path.get([])).to.equal(Path.get(''))
  })

  it('reads the root property once and observes changes to the remaining path', function () {
    var path = Path.get(['first', 'unused'])
    var reads = 0
    var obj = {
      get first () {
        reads++
        path.pop()
        return 'current'
      }
    }

    expect(path.getValueFrom(obj)).to.equal('current')
    expect(reads).to.equal(1)
    expect(path.getValueFrom(null)).to.equal(undefined)
    expect(Path.get('').getValueFrom(null)).to.equal(null)
  })

  it('reads backslashes and quotes literally in both path forms', function () {
    var key = 'draft\\"copy'
    var obj = {}
    obj[key] = { value: 42 }

    expect(resolve(obj, "['" + key + "'].value")).to.equal(42)
    expect(Path.get([key, 'value']).getValueFrom(obj)).to.equal(42)
  })

  it('preserves escaped quotes in a quoted segment', function () {
    expect(resolve({ 'say "hi"': 7 }, '["say \\"hi\\""]')).to.equal(7)
  })

  it('resolves names shared with Object.prototype on the supplied object', function () {
    var obj = Object.create(null)
    obj.constructor = 1
    obj.toString = 2
    obj.__proto__ = 3

    expect(resolve(obj, 'constructor')).to.equal(1)
    expect(resolve(obj, 'toString')).to.equal(2)
    expect(resolve(obj, '__proto__')).to.equal(3)
  })
})

describe('Path#setValueFrom', function () {
  it('updates and adds properties through own objects and array elements', function () {
    var item = Object.create(null)
    var obj = { items: [item] }

    expect(Path.get('items[0].name').setValueFrom(obj, 'first')).to.equal(true)
    expect(Path.get(['items', 0, 'name']).setValueFrom(obj, 'second')).to.equal(true)
    expect(item.name).to.equal('second')
  })

  it('returns false for empty paths and missing or primitive parents', function () {
    var obj = { count: 0 }

    expect(Path.get('').setValueFrom(obj, 1)).to.equal(false)
    expect(Path.get('missing.name').setValueFrom(obj, 1)).to.equal(false)
    expect(Path.get('count.name').setValueFrom(obj, 1)).to.equal(false)
    expect(obj).to.deep.equal({ count: 0 })
  })

  it('refuses __proto__ at intermediate and final segments', function () {
    var record = Object.create(null)
    Object.defineProperty(record, '__proto__', {
      get: function () { throw new Error('unexpected property read') },
      set: function () { throw new Error('unexpected property write') }
    })

    expect(Path.get(['__proto__', 'name']).setValueFrom(record, 1)).to.equal(false)
    expect(Path.get('record["__proto__"]').setValueFrom({ record: record }, 1)).to.equal(false)
    expect(Path.get('__proto__').setValueFrom(record, 1)).to.equal(false)
  })

  it('only traverses inherited properties when reading', function () {
    var defaults = { options: { enabled: true } }
    var obj = Object.create(defaults)
    var path = Path.get('options.enabled')

    expect(path.getValueFrom(obj)).to.equal(true)
    expect(path.setValueFrom(obj, false)).to.equal(false)
    expect(defaults.options.enabled).to.equal(true)
  })

  it('protects function prototypes, including functions held in own properties', function () {
    function Item () {}
    var prototype = Item.prototype
    var obj = { item: new Item(), type: Item }

    expect(Path.get('item.constructor.prototype.name').setValueFrom(obj, 1)).to.equal(false)
    expect(Path.get(['type', 'prototype', 'name']).setValueFrom(obj, 1)).to.equal(false)
    expect(Path.get('type.prototype').setValueFrom(obj, {})).to.equal(false)
    expect(Item.prototype).to.equal(prototype)
    expect(prototype).not.to.have.ownProperty('name')
  })

  it('allows constructor and prototype as ordinary own data properties', function () {
    var obj = { constructor: { prototype: { name: 'first' } } }

    expect(Path.get('constructor.prototype.name').setValueFrom(obj, 'second')).to.equal(true)
    expect(obj.constructor.prototype.name).to.equal('second')
  })
})
