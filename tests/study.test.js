import test from 'node:test';import assert from 'node:assert/strict';
import {cardKey,scheduleReview,studyStats,quizStats} from '../dist/study.js';
const a={sourceId:'a',q:'Question',a:'Answer'};
test('card identity is content based and stable across order changes',()=>{assert.equal(cardKey(a),cardKey({...a,id:6}));assert.notEqual(cardKey(a),cardKey({...a,a:'Different'}))});
test('again schedules ten minutes',()=>assert.equal(scheduleReview({},'again',100).dueAt,600100));
test('good graduates and extends reviews',()=>{const first=scheduleReview({},'good',0);assert.equal(first.intervalDays,2);assert.equal(scheduleReview(first,'good',0).intervalDays,4)});
test('review stats count new, due and mastered',()=>{const b={sourceId:'b',q:'other',a:'another'};const stats=studyStats([a,b],{[cardKey(a)]:{intervalDays:8,dueAt:1000}},0);assert.deepEqual([stats.due,stats.mastered,stats.reviewed],[1,1,1])});
test('quiz performance is well-defined without attempts',()=>{assert.equal(quizStats([]).percent,0);assert.deepEqual(quizStats([{correct:true},{correct:false}]),{attempts:2,correct:1,percent:50})});
