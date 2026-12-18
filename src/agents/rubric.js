import {arr,str,tokens,summary} from '../core/input.js'
export function rubric(input){
 const draft=str(input.draft,'draft')
 const body=new Set(tokens(draft))
 const findings=arr(input.criteria,'criteria',60).map(c=>{
  const title=str(c,'criterion',240),terms=tokens(title);const found=terms.filter(t=>body.has(t))
  return {title,detail:found.length?'Terms found: '+found.join(', '):'No matching terms.',status:found.length===terms.length&&terms.length?'present':found.length?'review':'missing'}
 })
 return summary('Rubric coverage',{Criteria:findings.length,Present:findings.filter(f=>f.status==='present').length},findings,'Term matching is a first pass only. Review formatting, argument quality and each requirement in context.')
}
