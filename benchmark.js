var Benchmark = require('benchmark')
var execFileSync = require('child_process').execFileSync
var dotAccess = require('dot-access')
var dotty = require('dotty')
var lodashGet = require('lodash.get')
var observePath = require('observe-js').Path
var traverse = require('traverse')
var objectResolvePath = require('./object-resolve-path')

var mixedFields = [
  field('revision', function (obj, n) { obj.revision = n }),
  field('profile.score', function (obj, n) { obj.profile.score = n }),
  field('profile.level', function (obj, n) { obj.profile.level = n }),
  field('profile.stats.rank', function (obj, n) { obj.profile.stats.rank = n }),
  field('profile.stats.rate', function (obj, n) { obj.profile.stats.rate = n }),
  field('items[0].count', function (obj, n) { obj.items[0].count = n }, 'items.0.count'),
  field('items[2].count', function (obj, n) { obj.items[2].count = n }, 'items.2.count'),
  field('items[1].meta.score', function (obj, n) { obj.items[1].meta.score = n }, 'items.1.meta.score'),
  field('settings["theme-color"].code', function (obj, n) { obj.settings['theme-color'].code = n }, 'settings.theme-color.code'),
  field('metrics[1]', function (obj, n) { obj.metrics[1] = n }, 'metrics.1'),
  field('b["e"][1].f', function (obj, n) { obj.b.e[1].f = n }, 'b.e.1.f'),
  field('groups[0].rows[1].value', function (obj, n) { obj.groups[0].rows[1].value = n }, 'groups.0.rows.1.value')
]

var rowKeys = []
for (var index = 10; index < 42; index++) rowKeys.push('r' + index)
var siblingFields = rowKeys.map(function (key) {
  return field('profile.rows.' + key + '.value', function (obj, n) {
    obj.profile.rows[key].value = n
  })
})

var workloads = {
  mixed: { title: 'Mixed depths (12 paths)', fields: mixedFields },
  siblings: { title: 'Sibling records (32 paths)', fields: siblingFields }
}
var getters = {
  'object-resolve-path': { input: 'path', read: objectResolvePath },
  'lodash.get': { input: 'path', read: lodashGet },
  dotty: { input: 'dotPath', read: dotty.get },
  'dot-access': { input: 'path', read: dotAccess.get },
  traverse: { input: 'keys', read: function (obj, keys) { return traverse(obj).get(keys) } },
  'observe-js': { input: 'path', read: function (obj, path) { return observePath.get(path).getValueFrom(obj) } }
}

function field (path, write, dotPath) {
  dotPath = dotPath || path
  return { path: path, dotPath: dotPath, keys: dotPath.split('.'), write: write }
}

function fixture () {
  return {
    revision: 0,
    profile: null,
    items: [{ count: 0 }, { meta: { score: 0 } }, { count: 0 }],
    settings: { 'theme-color': { code: 0 } },
    metrics: [0, 0],
    b: { e: [{}, { f: 0 }] },
    groups: [{ rows: [{}, { value: 0 }] }]
  }
}

function profile () {
  var rows = {}
  rowKeys.forEach(function (key) { rows[key] = { value: 0 } })
  return { score: 0, level: 0, stats: { rank: 0, rate: 0 }, rows: rows }
}

function runCase (fields, name, getter) {
  var objects = [fixture(), fixture()]
  var profiles = [profile(), profile()]
  var round = 0
  var value = 0

  function runRound () {
    var obj = objects[round % 2]
    obj.profile = profiles[Math.floor(round / 2) % 2]
    round++
    for (var i = 0; i < fields.length; i++) {
      var target = fields[i]
      target.write(obj, ++value)
      if (getter.read(obj, target[getter.input]) !== value) {
        throw new Error(name + ' returned the wrong value for ' + target.path)
      }
    }
  }

  // Warm each path and check both profiles on both objects before timing.
  for (var i = 0; i < 4; i++) runRound()
  var bench = new Benchmark(name, runRound).run()
  if (bench.error) throw bench.error
  var pairs = Math.round(bench.hz * fields.length)
  console.log(name + ' x ' + Benchmark.formatNumber(pairs) +
    ' update/read pairs/sec ±' + bench.stats.rme.toFixed(2) + '%')
}

if (process.argv.length === 2) {
  Object.keys(workloads).forEach(function (workload) {
    console.log(workloads[workload].title)
    Object.keys(getters).forEach(function (name) {
      // Isolate JIT feedback so the order of the libraries cannot train the next case.
      execFileSync(process.execPath, [__filename, workload, name], { stdio: 'inherit' })
    })
  })
} else {
  var workload = process.argv[2]
  var name = process.argv[3]
  if (!Object.prototype.hasOwnProperty.call(workloads, workload) ||
      !Object.prototype.hasOwnProperty.call(getters, name)) {
    throw new Error('Expected a workload (mixed or siblings) and a library name')
  }
  runCase(workloads[workload].fields, name, getters[name])
}
