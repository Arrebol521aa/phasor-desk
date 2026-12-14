const number = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
const unsigned = number.slice(5);
const polar = new RegExp(`^(${number})[∠@](${number})(?:°|deg)?$`);
const cart = new RegExp(`^(${number})([+-])(?:j(${unsigned})?|(${unsigned})j)$`);
const imag = new RegExp(`^([+-]?)(?:j(${unsigned})?|(${unsigned})j)$`);
const real = new RegExp(`^${number}$`);
function checked(a,b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw Error('数值超出计算范围');
  return [a,b];
}
export function parse(input) {
  const s = input.trim().replace(/\s+/g,'').replaceAll('−','-').toLowerCase().replaceAll('i','j');
  let m;
  if ((m = polar.exec(s))) {
    const r = Number(m[1]), degrees = Number(m[2]);
    if (r < 0) throw Error('极坐标幅值不能为负');
    if (!Number.isFinite(degrees)) throw Error('角度超出计算范围');
    const t = (degrees % 360) * Math.PI / 180;
    return checked(r*Math.cos(t), r*Math.sin(t));
  }
  if ((m = cart.exec(s))) return checked(+m[1], (m[2]==='-'?-1:1)*Number(m[3]??m[4]??1));
  if ((m = imag.exec(s))) return checked(0,(m[1]==='-'?-1:1)*Number(m[2]??m[3]??1));
  if (real.test(s)) return checked(Number(s),0);
  throw Error('格式不对：试试 3+j4、3-4j 或 10∠30°');
}
export function calc(op,[a,b],[c,d]) {
  if (op==='+') return checked(a+c,b+d);
  if (op==='-') return checked(a-c,b-d);
  if (op==='*') return checked(a*c-b*d,a*d+b*c);
  if (op!=='/') throw Error('未知运算');
  const scale = Math.max(Math.abs(c),Math.abs(d));
  if (!scale) throw Error('不能除以零');
  c/=scale; d/=scale; a/=scale; b/=scale;
  const den=c*c+d*d;
  return checked((a*c+b*d)/den,(b*c-a*d)/den);
}
export function parallel(zs) {
  if(zs.length<2) throw Error('至少输入两条支路');
  if(zs.some(([a,b])=>!a&&!b)) return [0,0];
  let a=0,b=0,total=0;
  for(const z of zs) {
    const [u,v]=calc('/',[1,0],z);
    a+=u; b+=v; total+=Math.hypot(u,v);
  }
  if(!Number.isFinite(total)) throw Error('数值超出计算范围');
  if(Math.hypot(a,b)<=total*8*Number.EPSILON) throw Error('总导纳接近零，等效阻抗无有限值');
  return calc('/',[1,0],[a,b]);
}
export function format([a,b],polar=false) {
  const n=x=>String(Number(x.toPrecision(9))||0);
  const r=Math.hypot(a,b);
  if(!Number.isFinite(r)) throw Error('数值超出计算范围');
  if(polar) return r ? `${n(r)}∠${n(Math.atan2(b,a)*180/Math.PI)}°` : '0（相角未定义）';
  if (Math.abs(a)<=r*8*Number.EPSILON) a=0;
  if (Math.abs(b)<=r*8*Number.EPSILON) b=0;
  return `${n(a)} ${b<0?'-':'+'} j${n(Math.abs(b))}`;
}
