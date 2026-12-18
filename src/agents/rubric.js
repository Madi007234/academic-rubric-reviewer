import {arr,str,tokens,summary,obj,num,round,InputError} from '../core/input.js'
export function rubric(input){
 str(input.draft,'draft')
 const lines=input.draft.split(/\r\n|\n|\r/).map((text,index)=>({line:index+1,text,terms:new Set(tokens(text))}))
 const body=new Set(lines.flatMap(row=>[...row.terms]))
 const findings=arr(input.criteria,'criteria',60).map(c=>{
  const config=typeof c==='string'?null:obj(c,'criterion')
  const title=str(config?config.title:c,'criterion title',240)
  const weight=config?.weight===undefined?1:num(config.weight,'criterion weight',0.01,100)
  const terms=[...new Set(config?.terms===undefined?tokens(title):arr(config.terms,'criterion terms',40).map(t=>{
   const words=tokens(str(t,'term',100))
   if(words.length!==1)throw new InputError('Each explicit criterion term must be one word.')
   return words[0]
  }))]
  const found=terms.filter(t=>body.has(t))
  const missing=terms.filter(t=>!body.has(t))
  const evidence=[]
  for(const row of lines){
   const matched=found.filter(t=>row.terms.has(t))
   if(matched.length)evidence.push({line:row.line,text:row.text.trim().slice(0,240),terms:matched})
   if(evidence.length===4)break
  }
  const ratio=terms.length?found.length/terms.length:0
  return {
   title,detail:(found.length?'Terms found: '+found.join(', ')+'.':'No matching terms.')+
    (missing.length?' Missing terms: '+missing.join(', ')+'.':'')+' Weight: '+weight+'.',
   status:ratio===1?'present':ratio?'review':'missing',weight,matchRatio:round(ratio),matchedTerms:found,missingTerms:missing,evidence
  }
 })
 const totalWeight=findings.reduce((sum,f)=>sum+f.weight,0)
 const coverage=findings.reduce((sum,f)=>sum+f.weight*(f.matchedTerms.length/(f.matchedTerms.length+f.missingTerms.length||1)),0)/totalWeight
 return summary('Rubric coverage',{Criteria:findings.length,Present:findings.filter(f=>f.status==='present').length,'Weighted term coverage (%)':round(coverage*100)},findings,'Term coverage is not a grade or proof that a criterion is satisfied. Lines are evidence for your review, so verify the argument, formatting and context yourself.')
}
