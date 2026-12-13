import {test} from 'node:test'
import assert from 'node:assert/strict'
import {weeks} from '../course.js'
import {adventure} from '../game.js'

test('12 complete weeks and 36 project checks',()=>{
  assert.equal(weeks.length,12)
  for(const w of weeks){
    assert.ok(w.lessons.length>=4)
    assert.equal(w.project[4].length,3)
    assert.equal(w.quiz.length,4)
    for(const [,good,a,b] of w.quiz)assert.equal(new Set([good,a,b]).size,3)
  }
})

function path(start,goal,holes){
  const queue=[[start,[]]],seen=new Set()
  for(const [pos,route] of queue){
    if(pos===goal)return route
    if(seen.has(pos)||holes.includes(pos))continue
    seen.add(pos)
    if(pos%5)queue.push([pos-1,[...route,'left']])
    if(pos%5<4)queue.push([pos+1,[...route,'right']])
    if(pos>4)queue.push([pos-5,[...route,'up']])
    if(pos<20)queue.push([pos+5,[...route,'down']])
  }
  assert.fail('Unreachable goal')
}

for(const w of weeks)test(w.title+' · routes, feedback and replay',()=>{
  const {api}=adventure(w)
  for(let seed=1;seed<=50;seed++){
    api.reset(seed)
    const start=api.snapshot()
    api.reset(seed)
    assert.deepEqual(api.snapshot(),start)
    for(const goal of [...start.crystals,4]){
      for(const action of path(api.state().pos,goal,start.holes)){
        assert.ok(api.step(action))
        const {question,gems}=api.state()
        if(!question)continue
        const choices=api.legalActions()
        assert.ok(api.step(choices.find(c=>c.text!==question.answer)))
        assert.equal(api.state().gems,gems)
        assert.ok(api.state().wrong)
        assert.ok(api.step(choices.find(c=>c.text===question.answer)))
        assert.equal(api.state().gems,gems+1)
      }
    }
    assert.equal(api.status(),'won')
    assert.equal(api.progress(),1)
    assert.equal(api.step('down'),false)
    api.restore(start)
    assert.equal(api.progress(),0)
  }
})
