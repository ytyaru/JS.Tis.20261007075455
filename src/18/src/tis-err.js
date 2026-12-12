// 例外クラス定義
export class TisArgError extends TypeError { constructor(m = 'Invalid argument.') { super(m); this.name = 'TisArgError'; } }
export class TisArgTypeError extends TisArgError { constructor(m = 'Invalid argument type.') { super(m); this.name = 'TisArgTypeError'; } }
export class TisArgRangeError extends TisArgError { constructor(m = 'Argument out of range.') { super(m); this.name = 'TisArgRangeError'; } }

export class TisArgCountError extends TisArgError {
    constructor(m = 'Invalid argument count.') { super(m); this.name = 'TisArgCountError'; }
}
export class TisChainError extends TisArgError {
    constructor(m = 'Invalid API chain.') { super(m); this.name = 'TisChainError'; }
}
