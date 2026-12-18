import {InputError,obj} from './input.js'
import {rubric} from '../agents/rubric.js'
const rows=[
 ['rubric','Rubric Reviewer','Research','Compare a draft with the terms in your course rubric.','☷',rubric]
]
export const agents=rows.map(([id,name,category,description,icon])=>({id,name,category,description,icon}))
export function run(id,input){
 if(id!==agents[0].id)throw new InputError('Unknown workflow.')
 return rubric(obj(input))
}
