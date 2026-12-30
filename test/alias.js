import TestRunner from 'test-runner'
import commandLineArgs from 'command-line-args'
import a from 'assert'

const tom = new TestRunner.Tom()

tom.test('one string alias', function () {
  const optionDefinitions = [
    { name: 'verbose', alias: 'v' }
  ]
  const argv = ['-v']
  a.deepStrictEqual(commandLineArgs(optionDefinitions, { argv }), {
    verbose: null
  })
})

tom.test('one boolean alias', function () {
  const optionDefinitions = [
    { name: 'dry-run', alias: 'd', type: Boolean }
  ]
  const argv = ['-d']
  a.deepStrictEqual(commandLineArgs(optionDefinitions, { argv }), {
    'dry-run': true
  })
})

tom.test('one boolean, one string', function () {
  const optionDefinitions = [
    { name: 'verbose', alias: 'v', type: Boolean },
    { name: 'colour', alias: 'c' }
  ]
  const argv = ['-v', '-c']
  a.deepStrictEqual(commandLineArgs(optionDefinitions, { argv }), {
    verbose: true,
    colour: null
  })
})


tom.test('a declared digit alias takes precedence over a negative value', function () {
  const optionDefinitions = [
    { name: 'first', alias: '1', type: Boolean },
    { name: 'values', type: Number, multiple: true, defaultOption: true }
  ]
  const argv = ['-1', '-2', '-12', '-1.5']
  a.deepStrictEqual(commandLineArgs(optionDefinitions, { argv }), {
    first: true,
    values: [-2, -12, -1.5]
  })
})

tom.test('a digit alias can take a value in case-insensitive mode', function () {
  const optionDefinitions = [{ name: 'count', alias: '1', type: Number }]
  const argv = ['-1', '-2']
  a.deepStrictEqual(commandLineArgs(optionDefinitions, { argv, caseInsensitive: true }), {
    count: -2
  })
})

export default tom
