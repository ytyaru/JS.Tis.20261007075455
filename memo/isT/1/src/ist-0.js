class IsT {
    #v;
    constructor(v) {this.#v = v;}
    static {
        const T = ['boolean', ...'number string bigint symbol'.split(' ')];
        const P = ['bln', ...T.map(t=>t.slice(0,3))];
        for (let [t, p] of T.map((t,i)=>[t,P[i]])) {
            Object.defineProperty(this.prototype, p, {
                get() {return t===typeof this.#v}
            });
        }


//    get bln() {return 'boolean'===typeof this.#v}
//        const t4 = 'number string bigint symbol'.split(' ');
//        const p4 = t4.map(t=>t.slice(3));
//        ['boolean', ...t4], ['bln', ...p4]

        const names = [
            ['bln', 'boolean'],
            ['num', 'number'],
            ['str', 'string'],
            ['big', 'bigint'],
            ['sym', 'symbol'],
//            ['obj', 'object'],
//            ['fn', 'function'],
        ];
        for (let [p, t] of [
            ['bln', 'boolean'],
            ['num', 'number'],
            ['str', 'string'],
            ['big', 'bigint'],
            ['sym', 'symbol'],
        ]) {
            Object.defineProperty(this.prototype, p, {
                get() {return t===typeof this.#v}
            });
        }
    }
}
export const isT = v => new IsT(v);
/*

const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const fNs = Ts.map(T=>[T,T.name.toLowerCase()]);
export const tis = (T, v) => {
    const N = fNs.find(N=>T===N[0]);
    return N ? N[1]===typeof v : v instanceof T;
}
Object.defineProperty(IsT.prototype);
const IsT = {}

export const isT = v => {

};
*/
