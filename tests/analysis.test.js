import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,writeFile,mkdir,symlink,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {run} from '../src/core/registry.js'
const examples=JSON.parse(await readFile(new URL('../examples/fixtures.json',import.meta.url),'utf8'))
test('rubric matching respects word boundaries and Unicode',()=>{
 const out=run('rubric',{draft:'Сілтемелер and cardiovascular results',criteria:['Сілтемелер','car']})
 assert.deepEqual(out.findings.map(x=>x.status),['present','missing'])
})

test('custom keywords and weights measure term coverage, not a grade',()=>{
 const r=run('rubric',{draft:'\nAccuracy results.\n\nDataset details.',criteria:[
  {title:'Evaluation plan',terms:['accuracy','dataset','bias'],weight:3},'References'
 ]})
 assert.equal(r.metrics['Weighted term coverage (%)'],50)
 assert.equal(r.findings[0].status,'review')
 assert.deepEqual(r.findings[0].matchedTerms,['accuracy','dataset'])
 assert.deepEqual(r.findings[0].missingTerms,['bias'])
 assert.deepEqual(r.findings[0].evidence,[
  {line:2,text:'Accuracy results.',terms:['accuracy']},
  {line:4,text:'Dataset details.',terms:['dataset']}
 ])
 assert.match(r.note,/not a grade/)
})

test('evidence is bounded; duplicate normalized keywords do not inflate coverage',()=>{
 const r=run('rubric',{draft:Array(6).fill('МЕТРИКА works.').join('\r\n'),criteria:[
  {title:'Evidence',terms:['метрика','МЕТРИКА'],weight:2}
 ]})
 assert.equal(r.metrics['Weighted term coverage (%)'],100)
 assert.deepEqual(r.findings[0].matchedTerms,['метрика'])
 assert.deepEqual(r.findings[0].evidence.map(e=>e.line),[1,2,3,4])
})

test('invalid weighted criteria are rejected',()=>{
 for(const criteria of [[{title:'Test',weight:0}],[{title:'Test',weight:'3'}],[{title:'Test',terms:['two words']}],[{title:'Test',terms:[]}],[null]]){
  assert.throws(()=>run('rubric',{draft:'Test',criteria}))
 }
})

test('browser criteria editor supports both plain lines and weighted JSON',async()=>{
 const {fields,decode,encode}=await import('../static/fields.js')
 const spec=fields.rubric.find(f=>f.key==='criteria')
 const plain=['Methodology','References']
 const rich=[{title:'Methods',terms:['method'],weight:3}]
 assert.deepEqual(decode(spec,encode(spec,plain)),plain)
 assert.deepEqual(decode(spec,encode(spec,rich)),rich)
 assert.throws(()=>decode(spec,'[{'),/invalid JSON/)
})
