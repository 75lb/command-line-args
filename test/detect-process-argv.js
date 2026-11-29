import TestRunner from 'test-runner'
import commandLineArgs from 'command-line-args'
import a from 'assert'

const tom = new TestRunner.Tom()

tom.test('should automatically remove first two argv items', function () {
  process.argv = ['node', 'filename', '--one', 'eins']
  a.deepStrictEqual(commandLineArgs({ name: 'one' }), {
    one: 'eins'
  })
})

tom.test('should automatically remove first two argv items 2', function () {
  process.argv = ['node', 'filename', '--one', 'eins']
  a.deepStrictEqual(commandLineArgs({ name: 'one' }, { argv: process.argv }), {
    one: 'eins'
  })
})

tom.test('process.argv is left untouched', function () {
  process.argv = ['node', 'filename', '--one', 'eins']
  a.deepStrictEqual(commandLineArgs({ name: 'one' }), {
    one: 'eins'
  })
  a.deepStrictEqual(process.argv, ['node', 'filename', '--one', 'eins'])
})

tom.test('Electron main process with and without an app path', function () {
  const originalProcess = global.process
  const definitions = [
    { name: 'first', type: Boolean },
    { name: 'second', type: Boolean }
  ]
  const expected = { first: true, second: true }
  try {
    global.process = {
      type: 'browser',
      versions: { electron: '39.8.10' },
      execArgv: [],
      argv: ['example.exe', '--first', '--second']
    }
    a.deepStrictEqual(commandLineArgs(definitions), expected)
    process.defaultApp = true
    process.argv = ['electron.exe', 'app', '--first', '--second']
    a.deepStrictEqual(commandLineArgs(definitions), expected)
  } finally {
    global.process = originalProcess
  }
})

export default tom
