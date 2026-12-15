import a from 'node:assert/strict' // nodev15
import { Argv, Commands, CommandsNoIndicator } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('commands', async function () {
  const processArgv = [ '==io-read', '--inputs', 'src/short/array-back.js', '==parse', '==spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ]
  const result = Commands.builder(Argv.createFromArray(processArgv), ['io-read', 'parse'])
  // this.data = result
  a.equal(result.commands[0].name, 'io-read')
  a.equal(result.commands[1].name, 'parse')
  a.deepEqual(Array.from(result.commands[0].argv), [ '--inputs', 'src/short/array-back.js' ])
  a.deepEqual(Array.from(result.commands[1].argv), [ '==spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ])
})

test.set('commands, similar names', async function () {
  const processArgv = [ '==parse', '--something', '==parse-again', '==spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ]
  const result = Commands.builder(Argv.createFromArray(processArgv), ['io-read', 'parse', 'parse-again'])
  // this.data = result
  a.equal(result.commands[0].name, 'parse')
  a.equal(result.commands[1].name, 'parse-again')
  a.deepEqual(Array.from(result.commands[0].argv), [ '--something' ])
  a.deepEqual(Array.from(result.commands[1].argv), [ '==spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ])
})

test.set('test the regex', async function () {
  const processArgv = [
    '==command',
    '==command', 'one',
    '==command', 'two', 'path/command/three.js',
    '==command', 'four', 'five', 'END', 'six',
    '==command'
  ]
  const argv = Argv.createFromArray(processArgv)
  Commands.commandNames = ['command']
  const result = Array.from(argv.toString().matchAll(Commands.re))
  // this.data = result
  a.deepEqual(
    result.map(r => ([r[1], r[2]])),
    [
      [ 'command', '' ],
      [ 'command', '<one>' ],
      [ 'command', '<two><path/command/three.js>' ],
      [ 'command', '<four><five>' ],
      [ 'command', '' ]
    ]
  )
})

test.set('commands no indicator', async function () {
  const processArgv = [ 'io-read', '--inputs', 'src/short/array-back.js', 'parse', 'spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ]
  const result = CommandsNoIndicator.builder(Argv.createFromArray(processArgv), ['io-read', 'parse'])
  // this.data = result
  a.equal(result.commands[0].name, 'io-read')
  a.equal(result.commands[1].name, 'parse')
  a.deepEqual(Array.from(result.commands[0].argv), [ '--inputs', 'src/short/array-back.js' ])
  a.deepEqual(Array.from(result.commands[1].argv), [ 'spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ])
})

export { test, only, skip }
