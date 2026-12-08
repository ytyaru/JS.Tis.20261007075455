const Ts = [Boolean, Number, String, BigInt, Symbol, Function, Object];
const fNs = Ts.map(T=>[T,T.name.toLowerCase()]);
export const tis = (T, v) => {
    const N = fNs.find(N=>T===N[0]);
    return N ? N[1]===typeof v : v instanceof T;
}
