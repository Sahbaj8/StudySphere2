export const subjects = [
 {id:'physics',name:'Physics',icon:'⚛',tag:'Science',description:'Mechanics, energy & motion',className:'physics',topics:[{id:'p1',title:'Units and measurements'},{id:'p2',title:'Laws of motion'},{id:'p3',title:'Work, energy and power'}]},
 {id:'math',name:'Mathematics',icon:'∑',tag:'Aptitude',description:'Numbers, algebra & reasoning',className:'math',topics:[{id:'m1',title:'Number system'},{id:'m2',title:'Percentages and ratios'},{id:'m3',title:'Algebra fundamentals'}]},
 {id:'english',name:'English',icon:'Aa',tag:'Language',description:'Grammar, vocabulary & reading',className:'english',topics:[{id:'e1',title:'Parts of speech'},{id:'e2',title:'Vocabulary'},{id:'e3',title:'Reading comprehension'}]},
 {id:'gk',name:'General Knowledge',icon:'◎',tag:'Awareness',description:'History, geography & polity',className:'gk',topics:[{id:'g1',title:'Indian history'},{id:'g2',title:'Geography'},{id:'g3',title:'Indian polity'}]}
];
export const sessions = [
 {id:'s1',day:'MON',name:'Physics',time:'09:00 – 10:00 AM',topic:'Laws of motion',color:'phys'},
 {id:'s2',day:'TUE',name:'Mathematics',time:'10:00 – 11:00 AM',topic:'Algebra',color:'mat'},
 {id:'s3',day:'WED',name:'English',time:'09:00 – 10:00 AM',topic:'Vocabulary',color:'eng'},
 {id:'s4',day:'THU',name:'General Knowledge',time:'04:00 – 05:00 PM',topic:'Indian history',color:'gen'},
 {id:'s5',day:'FRI',name:'Revision & practice',time:'05:00 – 06:00 PM',topic:'Mixed quiz',color:'phys'}
];
export const questions = [
 {id:'q1',question:'What is the SI unit of force?',options:['Joule','Newton','Watt'],correct:1,explanation:'Force = mass × acceleration, measured in newtons.'},
 {id:'q2',question:'What is 25% of 200?',options:['50','25','75'],correct:0,explanation:'200 × 25/100 = 50.'},
 {id:'q3',question:'Choose the correct sentence.',options:['She go to school.','She goes to school.','She going to school.'],correct:1,explanation:'A singular third-person subject takes “goes”.'},
 {id:'q4',question:'Which is the largest planet in the Solar System?',options:['Earth','Saturn','Jupiter'],correct:2,explanation:'Jupiter is the largest planet.'},
 {id:'q5',question:'What is the SI unit of work?',options:['Joule','Pascal','Newton'],correct:0,explanation:'Work is force multiplied by displacement, measured in joules.'}
];
export const publicQuestions = () => questions.map(({id,question,options})=>({id,question,options}));
export function grade(answers) {
 if (!answers || typeof answers!=='object' || Array.isArray(answers) || Object.keys(answers).length!==questions.length || questions.some(q=> !Number.isInteger(answers[q.id]) || answers[q.id]<0 || answers[q.id]>=q.options.length)) throw new Error('Answer every question before submitting.');
 const feedback = questions.map(q=>({id:q.id,selected:answers[q.id],correct:q.correct,isCorrect:answers[q.id]===q.correct,explanation:q.explanation}));
 return {score:feedback.filter(f=>f.isCorrect).length,total:questions.length,feedback};
}
export const topicIds=subjects.flatMap(s=>s.topics.map(t=>t.id));
