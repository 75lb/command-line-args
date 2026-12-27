import TestRunner from 'test-runner'
import commandLineArgs from 'command-line-args'
import a from 'assert'

const tom = new TestRunner.Tom()

tom.test('two plus a regular notation', function () {
  const optionDefinitions = [
    { name: 'one' },
    { name: 'two' },
    { name: 'three' }
  ]

  const argv = ['--one=1', '--two', '2', '--three=3']
  const result = commandLineArgs(optionDefinitions, { argv })
  a.strictEqual(result.one, '1')
  a.strictEqual(result.two, '2')
  a.strictEqual(result.three, '3')
})

tom.test('value contains "="', function () {
  const optionDefinitions = [
    { name: 'url' },
    { name: 'two' },
    { name: 'three' }
  ]

  let result = commandLineArgs(optionDefinitions, { argv: ['--url=my-url?q=123', '--two', '2', '--three=3'] })
  a.strictEqual(result.url, 'my-url?q=123')
  a.strictEqual(result.two, '2')
  a.strictEqual(result.three, '3')

  result = commandLineArgs(optionDefinitions, { argv: ['--url=my-url?q=123=1'] })
  a.strictEqual(result.url, 'my-url?q=123=1')

  result = commandLineArgs({ name: 'my-url' }, { argv: ['--my-url=my-url?q=123=1'] })
  a.strictEqual(result['my-url'], 'my-url?q=123=1')
})

tom.test('value contains line breaks', function () {
  const value = 'first\nsecond\r\nthird\n'
  const result = commandLineArgs({ name: 'script' }, { argv: ['--script=' + value] })
  a.strictEqual(result.script, value)
})

export default tom
