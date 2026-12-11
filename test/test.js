import a from 'node:assert/strict' // nodev15
import { Argv, ParseResult, SingleOption, MultipleValues, Commands } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('single option', async function () {
  const result = SingleOption.builder(Argv.createFromArray(['clive', '--one', 'one', 'asdf']), '--one')
  a.equal(result.option, 'one')
})

test.set('single option path', async function () {
  const result = SingleOption.builder(Argv.createFromArray(['clive', '--one', '../dcdoc/parse/lib/result/match-list.js', 'asdf']), '--one')
  a.equal(result.option, '../dcdoc/parse/lib/result/match-list.js')
})

test.set('multiple values', async function () {
  const result = MultipleValues.builder(Argv.createFromArray(['clive', '--one', 'one', 'one', '--two']), '--one')
  a.deepEqual(result.values, ['one', 'one'])
})

test.set('commands', async function () {
  const processArgv = [ 'io-read', '--inputs', 'src/short/array-back.js', 'parse', 'spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ]
  const result = Commands.builder(Argv.createFromArray(processArgv), ['io-read', 'parse'])
  a.equal(result.commands[0].name, 'io-read')
  a.equal(result.commands[1].name, 'parse')
  a.deepEqual(Array.from(result.commands[0].argv), [ '--inputs', 'src/short/array-back.js' ])
  a.deepEqual(Array.from(result.commands[1].argv), [ 'spec', '--match-list', '../dcdoc/parse/lib/result/match-list.js' ])
})

test.set('clone argv', async function () {
  const argv = Argv.createFromArray(['a', 'b', 'c'])
  const clone = argv.slice()
  a.notEqual(argv, clone)
  a.deepEqual(argv, clone)
})

test.set('test the regex', async function () {
  const processArgv = [
    'command',
    'command', 'one',
    'command', 'two', 'path/command/three.js',
    'command', 'four', 'five', 'END', 'six',
    'command'
  ]
  const argv = Argv.createFromArray(processArgv)
  Commands.commandNames = ['command']
  const result = Array.from(argv.toString().matchAll(Commands.re))
  // this.data = result
  a.deepEqual(
    result.map(r => ([r[1], r[2]])),
    [
      [ 'command', '' ],
      [ 'command', 'one' ],
      [ 'command', 'two&path/command/three.js' ],
      [ 'command', 'four&five' ],
      [ 'command', '' ]
    ]
  )
})

test.set('repeatables', async function () {
  const processArgv = [
    '--var', 'option1', 'one',
    '--var', 'option2', 'two',
  ]
  const result = MultipleValues.builder(Argv.createFromArray(processArgv), '--var', { repeatable: true })
  a.deepEqual(result.values, [ [ 'option1', 'one' ], [ 'option2', 'two' ] ])
})

test.set('repeatables, no match', async function () {
  const processArgv = [
    '--not-var', 'option1', 'one',
    '--not-var', 'option2', 'two',
  ]
  const result = MultipleValues.builder(Argv.createFromArray(processArgv), '--var', { repeatable: true })
  a.deepEqual(result.values, undefined)
})

export { test, only, skip }
