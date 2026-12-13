const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const Ns = Ts.map(T=>T.name.toLowerCase());
const Ps = Ns.map(N=>'boolean'===N ? 'bln' : N.slice(0,3));
const Fs = Ns.map((N,i)=>'object'===N ? v=>null!==v && N===typeof v : v=>N===typeof v);
export const tis = (T, v) => {
    const i = Ts.indexOf(T);
    return -1===i ? (v instanceof T) : Fs[i](v);
}
for (let i=0; i<Ts.length; i++) {tis[Ps[i]] = Fs[i];}
