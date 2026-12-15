import { strict as a } from 'node:assert'
import { Argv, Flag } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('flag', async function () {
  const result = Flag.builder(Argv.createFromArray(['clive', '--one', 'one', 'asdf']), '--one')
  a.equal(result.flag, true)
})

test.set('flag 2', async function () {
  const result = Flag.builder(Argv.createFromArray(['--one']), '--one')
  a.equal(result.flag, true)
})

test.set('flag not set', async function () {
  const result = Flag.builder(Argv.createFromArray(['clive', '--something', 'one', 'asdf']), '--one')
  a.equal(result.flag, false)
})


export { test, only, skip }
