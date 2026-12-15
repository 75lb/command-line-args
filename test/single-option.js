import a from 'node:assert/strict' // nodev15
import { Argv, SingleOption } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('single option', async function () {
  const result = SingleOption.builder(Argv.createFromArray(['clive', '--one', 'one', 'asdf']), '--one')
  a.equal(result.option, 'one')
})

test.set('single option path', async function () {
  const result = SingleOption.builder(Argv.createFromArray(['clive', '--one', '../dcdoc/parse/lib/result/match-list.js', 'asdf']), '--one')
  a.equal(result.option, '../dcdoc/parse/lib/result/match-list.js')
})

export { test, only, skip }
