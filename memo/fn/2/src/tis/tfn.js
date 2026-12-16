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
    info: {
        //nat: c => /\[native code\]/.test(c), // isCls(v)がないとNative関数との区別不能になる
        nat: v => /\[native code\]/.test(tfn.getCode(v)), // isCls(v)がないとNative関数との区別不能になる
        bnd: v => v.name.startsWith('bound ') && !v.hasOwnProperty('prototype'),
        nbn: v => tfn.info.nat(v) && !tfn.info.bnd(v), // not bound native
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
    getCode: v=> Function.prototype.toString.call(v)
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim() // コメント削除
        .replace(/(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g, '""') // 文字列リテラル（'' , "" , ``）を空文字に置換
        .replace(/\/([^\/\n\\]|\\.)+\/[gimsuy]*/g, '//') : '', // 正規表現リテラルを除外
    }
}
tfn.isCls = v=>tfn.is(v) && tfn.isNewable(v) && tfn.capitalized(v);// isNewable(function定義関数含む)のうち先頭1字が大文字ならES5擬似クラスと仮定する。ES6であっても先頭一字目が大文字でなければクラスでないものとする。理由はトランスパイルによるES6→ES5擬似クラス化に対応するため。
