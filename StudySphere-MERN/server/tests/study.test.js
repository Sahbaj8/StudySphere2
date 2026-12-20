import {test} from 'node:test';
import assert from 'node:assert/strict';
import {grade,publicQuestions,questions,topicIds,sessions} from '../data/study.js';
test('all correct answers give full marks',()=>assert.equal(grade(Object.fromEntries(questions.map(q=>[q.id,q.correct]))).score,5));
test('all incorrect answers give zero marks',()=>assert.equal(grade(Object.fromEntries(questions.map(q=>[q.id,(q.correct+1)%q.options.length]))).score,0));
test('incomplete and invalid answers are rejected',()=>{assert.throws(()=>grade({q1:1}));assert.throws(()=>grade({q1:99,q2:0,q3:1,q4:2,q5:0}));});
test('public quiz excludes answers and explanations',()=>assert.ok(publicQuestions().every(q=>!('correct' in q)&&!('explanation' in q))));
test('progress items have unique identifiers',()=>{assert.equal(new Set(topicIds).size,12);assert.equal(new Set(sessions.map(s=>s.id)).size,5);});
