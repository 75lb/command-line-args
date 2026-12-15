import a from 'node:assert/strict' // nodev15
import { Argv } from 'command-line-args'

const [test, only, skip] = [new Map(), new Map(), new Map()]

test.set('clone argv', async function () {
  const argv = Argv.createFromArray(['a', 'b', 'c'])
  const clone = argv.slice()
  a.notEqual(argv, clone)
  a.deepEqual(argv, clone)
})

test.set('toString', async function () {
  const argv = Argv.createFromArray(['a', 'b', 'c'])
  const result = argv.toString()
  // this.data = result
  a.equal(result, '<a><b><c>')
})

test.set('splitArgvString', async function () {
  const result = Argv.splitArgvString('<a><b><c>')
  // this.data = result
  a.deepEqual(result, ['a', 'b', 'c'])
})

export { test, only, skip }
