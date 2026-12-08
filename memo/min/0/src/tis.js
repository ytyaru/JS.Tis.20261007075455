export const tis = (T, v) => {
    switch(T) {
        case Boolean: return 'boolean'===typeof v;
        case Number: return 'number'===typeof v;
        case String: return 'string'===typeof v;
        case BigInt: return 'bigint'===typeof v;
        case Symbol: return 'symbol'===typeof v;
        case Function: return 'function'===typeof v;
        case Object: return 'object'===typeof v;
        default: return v instanceof T;
    }
}
