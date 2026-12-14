import test from 'node:test';
import assert from 'node:assert/strict';
import {parse,calc,parallel,format} from './phasor.mjs';
const near=(a,b)=>a.forEach((x,i)=>assert.ok(Math.abs(x-b[i])<1e-10));
test('输入：j 在系数前后、负角、科学计数法',()=>{
  assert.deepEqual(parse('3 - j4'),[3,-4]);
  assert.deepEqual(parse('3-4i'),[3,-4]);
  assert.deepEqual(parse('−j'),[0,-1]);
  assert.deepEqual(parse('1e-3+2e-5j'),[.001,.00002]);
  near(parse('10∠-90°'),[0,-10]);
  near(parse('10@30'),[Math.sqrt(75),5]);
});
test('四则运算',()=>{
  assert.deepEqual(calc('+',[2,3],[4,1]),[6,4]);
  assert.deepEqual(calc('-',[2,3],[4,1]),[-2,2]);
  assert.deepEqual(calc('*',[2,3],[4,1]),[5,14]);
  near(calc('/',[2,3],[4,1]),[11/17,10/17]);
});
test('并联：两支路、三支路、短路、导纳抵消',()=>{
  near(parallel([[6,8],[10,0]]),[5,2.5]);
  near(parallel([[6,0],[6,0],[6,0]]),[2,0]);
  assert.deepEqual(parallel([[0,0],[10,0]]),[0,0]);
  assert.throws(()=>parallel([[0,5],[0,-5]]),/总导纳/);
  assert.throws(()=>parallel([[10,0]]),/两条/);
});
test('错误提示和格式',()=>{
  assert.throws(()=>parse('2+j3-4'),/格式/);
  assert.throws(()=>parse('-1∠30'),/负/);
  assert.throws(()=>calc('/',[1,0],[0,0]),/除以零/);
  assert.equal(format([3,-4]),'3 - j4');
  assert.equal(format([0,0],true),'0（相角未定义）');
  assert.equal(format([0,10],true),'10∠90°');
});
