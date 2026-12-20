export function cardKey(card){
 let h=2166136261;const s=[card.sourceId,card.q,card.a].join('|');
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return (h>>>0).toString(36);
}
const HOUR=3600000,DAY=24*HOUR;
export function scheduleReview(previous={},grade,now=Date.now()){
 const old=Math.max(0,Number(previous.intervalDays)||0),reviews=Math.max(0,Number(previous.reviews)||0)+1;
 let delay,days;
 if(grade==='again'){delay=10*60*1000;days=0;}
 else if(grade==='hard'){days=Math.max(1,Math.round(old*1.2));delay=days*DAY}
 else if(grade==='good'){days=Math.max(2,Math.round(old*2));delay=days*DAY}
 else if(grade==='easy'){days=Math.max(4,Math.round(old*3));delay=days*DAY}
 else throw Error('Invalid grade');
 days=Math.min(days,180);if(days)delay=days*DAY;
 return {intervalDays:days,reviews,lastGrade:grade,lastReview:now,dueAt:now+delay};
}
export function studyStats(cards,records={},now=Date.now()){
 const items=cards.map(c=>({card:c,key:cardKey(c),record:records[cardKey(c)]}));
 const reviewed=items.filter(x=>x.record),due=items.filter(x=>!x.record||x.record.dueAt<=now);
 return {total:items.length,reviewed:reviewed.length,due:due.length,mastered:reviewed.filter(x=>x.record.intervalDays>=7).length,items,dueItems:due};
}
export function quizStats(log=[]){
 const attempts=Array.isArray(log)?log.filter(x=>typeof x.correct==='boolean'):[];
 const correct=attempts.filter(x=>x.correct).length;
 return {attempts:attempts.length,correct,percent:attempts.length?Math.round(correct/attempts.length*100):0};
}
