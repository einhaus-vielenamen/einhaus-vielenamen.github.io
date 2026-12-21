// The message is a routing hint, never a proof of payment.
// No name, provider identifier, account details or key is encoded here.
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function check(s){
 let r=0;
 for(const c of s)r=(r*37+c.charCodeAt(0))%97;
 return String(r).padStart(2,'0');
}
export function cost(value){
 const m=/^(\d{1,5})(?:[,.](\d{1,2}))?$/.exec(String(value).trim());
 if(!m)return null;
 const n=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
 return n<=1000000?n:null;
}
export function makeCode(first,cents,training=false){
 if(!Number.isInteger(first)||first<0||first>1000000||!Number.isInteger(cents)||cents<100||cents>1000000)throw Error('Bitte prüfe Betrag und Platznummer.');
 const random=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>alphabet[b%32]).join('');
 const body=[training?'TEST1':'EH1',first,cents,random].join('-');
 return body+'-'+check(body);
}
export function parseCode(s){
 const code=typeof s==='string'?s.trim().toUpperCase():'';
 const m=/^(EH1|TEST1)-(0|[1-9]\d{0,6})-([1-9]\d{2,6})-([2-9A-HJ-NP-Z]{9})-(\d{2})$/.exec(code);
 if(!m||Number(m[2])>1000000||Number(m[3])>1000000||m[5]!==check(code.slice(0,-3)))return null;
 return {code,training:m[1]==='TEST1',first:Number(m[2]),cents:Number(m[3])};
}
export function title(cents,first){
 const total=Math.floor(cents/100);
 return total.toLocaleString('de-DE')+(total===1?' Stein':' Steine')+(first?' · Wunsch'+(total===1?'platz ':' ab Nr. ')+first.toLocaleString('de-DE'):' · freie Platzwahl durch uns');
}
export function euro(cents){
 return new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2}).format(cents/100);
}
export async function digest(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
