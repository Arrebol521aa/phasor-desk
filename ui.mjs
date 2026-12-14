import {parse,calc,parallel,format} from './phasor.mjs';
const form=document.querySelector('form'), op=form.op, input=form.values;
const output=document.querySelector('output');
let last;
function show(){output.textContent=last ? format(last,form.polar.checked) : '';}
function compute(event) {
  event?.preventDefault();
  try {
    const rows=input.value.trim().split(/[\n,，;；]+/).map(x=>x.trim()).filter(Boolean);
    if (op.value!=='parallel'&&rows.length!==2) throw Error('请输入两个操作数，每行一个');
    const zs=rows.map(parse);
    last=op.value==='parallel'?parallel(zs):calc(op.value,...zs);
    show();
  } catch (error) { last=null;output.textContent=error.message; }
}
function reset(){last=null;show();}
form.addEventListener('submit',compute);
input.addEventListener('input',reset);
op.addEventListener('change',reset);
form.polar.addEventListener('change',()=>{try{show();}catch(e){output.textContent=e.message;}});
