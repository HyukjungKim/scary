const K='third-box.v1';let mem=null;
export const Save={load(){try{return JSON.parse(localStorage.getItem(K))||mem}catch{return mem}},put(s){mem=JSON.parse(JSON.stringify(s));try{localStorage.setItem(K,JSON.stringify(s))}catch{}},clear(){mem=null;try{localStorage.removeItem(K)}catch{}},
 opt(o){try{const c=JSON.parse(localStorage.getItem(K+'.opt')||'{}');if(o){Object.assign(c,o);localStorage.setItem(K+'.opt',JSON.stringify(c))}return c}catch{return o||{}}}};
