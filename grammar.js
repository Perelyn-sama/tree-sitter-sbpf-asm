const IDENTIFIER = /[A-Za-z_.$][A-Za-z0-9_.$]*/;
const DIRECTIVE = /\.[A-Za-z_][A-Za-z0-9_.]*/;

module.exports = grammar({
  name: "sbpf_asm",

  extras: $ => [
    /[ \t\r]+/,
    $.line_comment,
    $.block_comment,
  ],

  word: $ => $.symbol,

  rules: {
    source_file: $ => repeat(choice(
      $.label,
      $.instruction,
      $.directive,
      "\n",
    )),

    line_comment: _ => token(seq("#", /.*/)),

    block_comment: _ => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),

    label: $ => seq(
      field("name", $.symbol),
      ":",
    ),

    instruction: $ => prec.right(seq(
      field("opcode", $.opcode),
      optional($.operand_list),
    )),

    operand_list: $ => seq(
      $.operand,
      repeat(seq(",", $.operand)),
    ),

    operand: $ => choice(
      $.memory_operand,
      $.register,
      $.number,
      $.symbol,
      $.string,
    ),

    memory_operand: $ => seq(
      "[",
      field("base", $.register),
      optional(seq(
        field("operator", choice("+", "-")),
        field("offset", choice($.number, $.symbol)),
      )),
      "]",
    ),

    directive: $ => prec.right(seq(
      field("name", $.directive_name),
      repeat($.operand),
    )),

    directive_name: _ => token(DIRECTIVE),

    opcode: _ => token(choice(
      "add32", "add64",
      "sub32", "sub64",
      "mul32", "mul64",
      "div32", "div64",
      "sdiv32", "sdiv64",
      "mod32", "mod64",
      "smod32", "smod64",
      "or32", "or64",
      "and32", "and64",
      "xor32", "xor64",
      "lsh32", "lsh64",
      "rsh32", "rsh64",
      "arsh32", "arsh64",
      "neg32", "neg64",
      "mov32", "mov64",
      "lddw",
      "ldxb", "ldxh", "ldxw", "ldxdw",
      "stb", "sth", "stw", "stdw",
      "stxb", "stxh", "stxw", "stxdw",
      "ja", "jeq", "jgt", "jge", "jset", "jne",
      "jsgt", "jsge", "jlt", "jle", "jslt", "jsle",
      "call", "callx",
      "exit", "return",
      "be", "le", "hor64",
    )),

    register: _ => token(choice(
      "r0", "r1", "r2", "r3", "r4", "r5",
      "r6", "r7", "r8", "r9", "r10",
    )),

    number: _ => token(seq(
      optional("-"),
      choice(
        seq(choice("0x", "0X"), /[0-9a-fA-F]+/),
        /\d+/,
      ),
    )),

    symbol: _ => token(IDENTIFIER),

    string: _ => token(choice(
      seq('"', repeat(choice(/[^"\\]+/, /\\./)), '"'),
      seq("'", repeat(choice(/[^'\\]+/, /\\./)), "'"),
    )),
  },
});
