import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {execFileSync} from 'node:child_process'
import {mkdtemp, writeFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {run} from '../src/core/registry.js'
import {makeServer} from '../src/server.js'

const project = fileURLToPath(new URL('../', import.meta.url))
const evaluate = input => run('rubric', input)
const customInput = {
 draft:'\nРезультаты исследования.\n\nMethod and source references.',
 criteria:[
  'References',
  {title:'Human review',terms:['результаты','method','bias'],weight:4}
 ]
}

test('weighting uses the actual term count before display rounding', () => {
 const r = evaluate({draft:'First concept.',criteria:[{title:'Terms',terms:['first','second','third'],weight:2},'None']})
 assert.equal(r.findings[0].matchRatio,0.33)
 assert.equal(r.metrics['Weighted term coverage (%)'],22.22)
})

test('explicit keywords override the criterion title and keep the configured order', () => {
 const r = evaluate({draft:'Methods and accuracy. Bias.',criteria:[{title:'Abstract',terms:['BIAS','accuracy','samples'],weight:2}]})
 assert.deepEqual(r.findings[0].matchedTerms,['bias','accuracy'])
 assert.deepEqual(r.findings[0].missingTerms,['samples'])
 assert.equal(r.findings[0].status,'review')
 assert.deepEqual(r.findings[0].evidence.map(e=>e.terms),[['bias','accuracy']])
})

test('a missing criterion adds no evidence and does not get credit for substrings', () => {
 const r = evaluate({draft:'Methodology, databases, Xsample.',criteria:[{title:'Methods',terms:['method','data','sample']}]})
 assert.equal(r.metrics['Weighted term coverage (%)'],0)
 assert.deepEqual(r.findings[0].evidence,[])
 assert.deepEqual(r.findings[0].missingTerms,['method','data','sample'])
})

test('evidence excerpts remain bounded while preserving original line numbers', () => {
 const r = evaluate({draft:'\nShort line\r\n'+'keyword '.repeat(40),criteria:['Keyword']})
 assert.equal(r.findings[0].evidence[0].line,3)
 assert.equal(r.findings[0].evidence[0].text.length,240)
})

test('CLI accepts a custom weighted rubric JSON file with a space in its name', async () => {
 const dir = await mkdtemp(join(tmpdir(),'rubric-test-'))
 try {
  const file = join(dir,'my rubric input.json')
  await writeFile(file,JSON.stringify(customInput))
  const result = JSON.parse(execFileSync(process.execPath,['src/cli.js',file],{cwd:project,encoding:'utf8'}))
  assert.deepEqual(result,evaluate(customInput))
  assert.equal(result.findings[1].status,'review')
  assert.deepEqual(result.findings[1].evidence.map(e=>e.line),[2,4])
 } finally { await rm(dir,{recursive:true,force:true}) }
})

let server, url
before(async () => {
 server = makeServer({model:''}).listen(0,'127.0.0.1')
 await once(server,'listening')
 url = 'http://127.0.0.1:'+server.address().port+'/api/run/rubric'
})
after(() => new Promise((resolve,reject) => server.close(error => error ? reject(error) : resolve())))
const post = input => fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input})})

test('HTTP API round-trips mixed plain and weighted criteria with line evidence', async () => {
 const response = await post(customInput)
 assert.equal(response.status,200)
 const report = await response.json()
 assert.deepEqual(report,evaluate(customInput))
 assert.equal(report.findings[0].weight,1)
 assert.equal(report.findings[1].weight,4)
 assert.match(report.note,/not a grade/)
})

test('HTTP API rejects out-of-range weights and accepts the next valid request', async () => {
 const invalid = await post({...customInput,criteria:[{title:'Methods',weight:101}]})
 assert.equal(invalid.status,400)
 assert.match((await invalid.json()).error,/criterion weight/)
 const allowed = await post({...customInput,criteria:[{title:'Methods',terms:['method'],weight:100}]})
 assert.equal(allowed.status,200)
 assert.equal((await allowed.json()).metrics['Weighted term coverage (%)'],100)
})
