import { strict as a } from 'node:assert'
import { Argv, ParseResult, MultipleValues, Commands } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('multiple values', async function () {
  const result = MultipleValues.builder(Argv.createFromArray(['clive', '--one', 'one', 'one', '--two']), '--one')
  // this.data = result
  a.deepEqual(result.values, ['one', 'one'])
})

test.set('with list terminator', async function () {
  const result = MultipleValues.builder(Argv.createFromArray(['clive', '--one', 'one', 'END', 'one', '--two']), '--one')
  // this.data = result
  a.deepEqual(result.values, ['one'])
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
