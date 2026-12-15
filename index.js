import util from 'node:util'
util.inspect.defaultOptions.depth = 6
util.inspect.defaultOptions.breakLength = process?.stdout?.columns || 80
util.inspect.defaultOptions.maxArrayLength = Infinity

class ParseResult {
  static builder (argv) {
    throw new Error('not implemented')
  }

  static remove (argv) {
    throw new Error('not implemented')
  }
}

/* Don't overload the defaut Array constructor */
class Argv extends Array {
  static splitArgvString (argvString) {
    return argvString.split(/<(.*?)>/).filter(arg => arg)
  }

  static createFromArray (argv) {
    const result = new this()
    if (typeof argv === 'string') {
      result.push(...this.splitArgvString(argv))
    } else {
      result.push(...argv)
    }
    return result
  }

  toString () {
    return this.map(s => `<${s}>`).join('')
  }

  remove (re) {
    const result = this.toString().replace(re, '')
    this.length = 0
    const argv = Argv.createFromArray(result)
    this.push(...argv)
  }
}

class Flag extends ParseResult {
  static get re () {
    const reSource = '(?<=^|&){flag}(?=$|&)'
    return new RegExp(reSource.replace(/{flag}/g, this.flag), 'm')
  }
  static builder (argv, flag) {
    if (!flag) {
      throw new Error('flag required')
    }
    this.flag = flag
    const result = new this()
    result.flag = this.re.test(argv)
    return result
  }
}

class SingleOption extends ParseResult {
  static get re () {
    const re = /(?<=<{optionName}>)<(\S+?)>(?=$|<)/m
    return new RegExp(re.source.replace(/{optionName}/g, this.optionName), re.flags)
  }
  static builder (argv, optionName) {
    if (!optionName) {
      throw new Error('optionName required')
    }
    this.optionName = optionName
    const result = new this()
    const match = this.re.exec(argv)
    // console.log(this.re, argv.toString())
    if (match) {
      result.option = match[1]
    }
    return result
  }
}

class MultipleValues extends ParseResult {
  static get re () {
    // const re = /(?<=^|&){optionName}&(.*?)(?=$|&--)/m
    const re = /(?<=<{optionName}>)(\S+?)(?=$|<--)/m
    return new RegExp(
      re.source.replace(/{optionName}/g, this.optionName),
      this.options.repeatable ? `${re.flags}g` : re.flags
    )
  }
  static builder (argv, optionName, options = {}) {
    if (!optionName) {
      throw new Error('optionName required')
    }
    this.optionName = optionName
    this.options = options
    const result = new this()
    if (this.options.repeatable) {
      const matches = Array.from(argv.toString().matchAll(this.re))
      if (matches.length) {
        result.values = matches.map(match => Argv.splitArgvString(match[1]))
      }
    } else {
      const match = this.re.exec(argv)
      if (match) {
        result.values = Argv.splitArgvString(match[1])
      }
    }
    return result
  }
}

class Commands extends ParseResult {
  /* TODO: make re an array, the first to test against the argv is used for both builder and remove. WHY?? Because lots of simple regexes are better than one complex regex? */
  static get re () {
    const re = /<==({command})>(.*?)(?=<==(?:{command})>|<END>|$)/gm
    const reSource = re.source
      .replace(/{command}/g, this.commandNames.join('|'))
    return new RegExp(reSource, re.flags)
  }
  static builder (argv, commandNames) {
    const result = new this()
    this.commandNames = commandNames
    // console.log(this.re, argv.toString())
    const matches = Array.from(argv.toString().matchAll(this.re))
    if (matches) {
      result.commands = matches
        .filter(match => match[1])
        .map(match => ({ name: match[1], argv: Argv.createFromArray(match[2]) }))
    }
    return result
  }
  static remove (argv) {
    argv.remove(this.re)
    argv.remove(/<END>/)
    return argv
  }
}

class CommandsNoIndicator extends Commands {
  static get re () {
    const re = /<({command})>(.*?)(?=<(?:{command})>|<END>|$)/gm
    const reSource = re.source
      .replace(/{command}/g, this.commandNames.join('|'))
    return new RegExp(reSource, re.flags)
  }
}

export { ParseResult, Argv, Flag, SingleOption, Commands, MultipleValues, CommandsNoIndicator }
