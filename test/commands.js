import util from 'node:util'
util.inspect.defaultOptions.depth = 6
util.inspect.defaultOptions.breakLength = process?.stdout?.columns || 80
util.inspect.defaultOptions.maxArrayLength = Infinity

/* Experimental */

class ParseResult {
  static builder (argv) {
    throw new Error('not implemented')
  }

  static remove (argv) {
    throw new Error('not implemented')
  }
}

/* parse from `command` to `command`, array end or a global option (--global, --also-global) */
const origArgv = [
  '--global', 'true',
  'command', '--one', 'one.js', '--two', 'two', '--three', 'three.js', '--four', 'four',
  'command', '--one', 'five.js', '--two', 'six', '--three', 'seven.js', '--four', 'eight', 'END',
  '--also-global', 'false'
]
const expected = [
  { command: 'command', argv: ['--one', 'one.js', '--two', 'two', '--three', 'three.js', '--four', 'four'] },
  { command: 'command', argv: ['--one', 'five.js', '--two', 'six', '--three', 'seven.js', '--four', 'eight'] }
]
const expected2 = [
  { command: 'command', options: { one: 'one.js', two: 'two', three: 'three.js', four: 'four' } },
  { command: 'command', options: { one: 'five.js', two: 'six', three: 'seven.js', four: 'eight' } }
]

class Argv extends Array {
  constructor (argv) {
    super()
    if (typeof argv === 'string') {
      this.push(...argv.split('&').filter(a => a))
    } else {
      this.push(...argv)
    }
  }
  toString () {
    return this.join('&')
  }
  remove (re) {
    const result = this.toString().replace(re, '')
    this.length = 0
    const argv = new Argv(result)
    this.push(...argv)
  }
}

class GlobalFlag extends ParseResult {
  static re = /--global&(.*?)&/
  static builder (argv) {
    const result = new this()
    const argvString = argv.join('&')
    const match = this.re.exec(argvString)
    // console.log(match)
    if (match) {
      result.options = match[1].trim()
    }
    return result
  }
}

class Commands extends ParseResult {
  /* TODO: make re an array, the first to test against the argv is used for both builder and remove */
  static re = /({command})&(.*?)(?={command}|END|$)/gs
  // static re = /({command})&(.*?)&END/gs
  static getRe (commandNames) {
    return new RegExp(this.re.source.replace(/{command}/g, commandNames.join('|')), this.re.flags)
  }
  static builder (argv, commandNames) {
    const result = new this()
    const argvString = argv.toString()
    // console.log(this.getRe(commandNames))
    const matches = Array.from(argvString.matchAll(this.getRe(commandNames)))
    if (matches) {
      // console.log(matches)
      /* change class to an Array, like ParseResults? */
      result.commands = matches.map(match => ({ command: match[1], argv: new Argv(match[2]) }))
    }
    return result
  }
  static remove (argv, commandNames) {
    argv.remove(this.getRe(commandNames))
    argv.remove(/&END/)
    return argv
  }
}

class TopParse extends ParseResult {
  static GlobalFlag = GlobalFlag
  static Commands = Commands
  static builder (argv, commandNames) {
    const result = new this()
    result.commands = this.Commands.builder(argv, commandNames).commands
    this.Commands.remove(argv, commandNames)
    // console.log(argv)
    result.globalOptions = this.GlobalFlag.builder(argv)
    return result
  }
}

const argv = new Argv(origArgv)
const result1 = TopParse.builder(argv, ['start', 'update', 'command'])
console.log(result1)
console.log(argv)
