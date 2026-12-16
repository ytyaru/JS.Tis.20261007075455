const kinds = ['Async','Generator','AsyncGenerator'].map(n=>`${n}Function`);
export const tfn = {
    is: v => 'function'===typeof v,
    kind: {
        n: {is: v=> tfn.is(v) && kinds.every(n=>n!==fn.constructor.name)}, //normal
        a: {
            is: v=> tfn.is(v) && kinds[0]===fn.constructor.name,
            has: v=> tfn.is(v) && kinds.filter((_,i)=>1!==i).some(n=>n===fn.constructor.name),
        },
        g: {
            is: v=> tfn.is(v) && kinds[1]===fn.constructor.name,
            has: v=> tfn.is(v) && kinds.slice(1).some(n=>n===fn.constructor.name),
        },
        ag: {is: v=> tfn.is(v) && kinds[2]===fn.constructor.name},
    },
    isAnonymous: v=>0<v?.name?.length,
    isNewable: v=> {// ES6クラス or ES5擬似クラス（アロー関数やメソッドではないがfunction定義関数ではありえる）
        try {
            Reflect.construct(String, [], v);
            return true;
        } catch {
            return false;
        }
    },
    has: v=>0<Object.keys(v), // ES5擬似クラス・インスタンス or 関数オブジェクト木の節
    capitalized: v=> /^[A-Z]/.test(v?.name), 
}
tfn.isCls = v=>tfn.is(v) && tfn.isNewable(v) && tfn.capitalized(v);// isNewable(function定義関数含む)のうち先頭1字が大文字ならES5擬似クラスと仮定する。ES6であっても先頭一字目が大文字でなければクラスでないものとする。理由はトランスパイルによるES6→ES5擬似クラス化に対応するため。
