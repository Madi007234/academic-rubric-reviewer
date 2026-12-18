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
