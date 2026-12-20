import React,{useEffect,useState} from 'react';
import {Routes,Route,Navigate,Link,useNavigate} from 'react-router-dom';
import {api} from './api.js';

function AuthPage({signup,onAuth}){
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const navigate=useNavigate();
 async function submit(e){
  e.preventDefault();setError('');
  if(signup&&password!==confirm){setError('Passwords do not match.');return;}
  setBusy(true);
  try{
   const data=await api('/auth/'+(signup?'signup':'login'),{method:'POST',body:JSON.stringify(signup?{name,email,password}:{email,password})});
   onAuth(data.user);navigate('/',{replace:true});
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <div className="auth-page"><main className="auth-shell"><section className="auth-banner"><Link className="auth-brand" to="/"><span className="brand-icon">✦</span> StudySphere</Link><div className="auth-message"><h1>{signup?'Start your exam preparation journey.':'Ready for your next learning milestone?'}</h1><p>Organize your subjects, build a routine and track your exam preparation.</p><ul className="auth-benefits"><li>✓ &nbsp; Track your syllabus</li><li>✓ &nbsp; Plan your study sessions</li><li>✓ &nbsp; Practice mock tests</li></ul></div><div className="auth-decoration" aria-hidden="true">✦</div><small>StudySphere · Your study space</small></section><section className="auth-card"><div className="auth-content"><h2>{signup?'Create an account':'Welcome back!'}</h2><p>{signup?'Create your personal study space.':'Log in to continue your study journey.'}</p>{error&&<div className="error-box" role="alert">{error}</div>}<form className="auth-form" onSubmit={submit}>{signup&&<><label htmlFor="name">Full name</label><input id="name" value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={80} autoComplete="name" required placeholder="Your name"/></>}<label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required placeholder="student@example.com"/><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} maxLength={72} autoComplete={signup?'new-password':'current-password'} required placeholder="At least 8 characters"/>{signup&&<><label htmlFor="confirm">Confirm password</label><input id="confirm" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" required minLength={8}/></>}<button className="auth-submit" type="submit" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Log in'}</button></form><p className="auth-switch">{signup?'Already have an account?':"Don't have an account?"} <Link to={signup?'/login':'/signup'}>{signup?'Log in':'Sign up'}</Link></p></div></section></main></div>;
}
function Progress({value,total=100,accent}){
 const percentage=total?Math.round(value/total*100):0;
 return <div className="progress" role="progressbar" aria-label="Completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}><div className="fill" style={{width:percentage+'%',background:accent}}/></div>;
}
function Dashboard({user,onLogout}){
 const [data,setData]=useState(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [authLost,setAuthLost]=useState(false);
 const [answers,setAnswers]=useState({});
 const [result,setResult]=useState(null);
 const [opened,setOpened]=useState(false);
 const [retry,setRetry]=useState(0);
 function handleError(e){if(e.status===401){setAuthLost(true);onLogout();}else setError(e.message);}
 useEffect(()=>{let alive=true;setError('');api('/study/dashboard').then(d=>{if(alive)setData(d);}).catch(e=>{if(alive)handleError(e);});return()=>{alive=false;};},[retry]);
 async function toggle(type,id,completed){
  setError('');setBusy(true);
  try{const confirmed=await api('/study/progress',{method:'PATCH',body:JSON.stringify({type,id,completed})});setData(d=>({...d,...confirmed}));}catch(e){handleError(e);}finally{setBusy(false);}
 }
 async function submitQuiz(e){
  e.preventDefault();setError('');setBusy(true);
  try{const response=await api('/study/quiz',{method:'POST',body:JSON.stringify({answers})});setResult(response);setData(d=>({...d,attempts:[response.attempt,...d.attempts].slice(0,10)}));}catch(e){handleError(e);}finally{setBusy(false);}
 }
 async function logout(){
  setBusy(true);setError('');
  try{await api('/auth/logout',{method:'POST'});onLogout();}catch(e){handleError(e);}finally{setBusy(false);}
 }
 if(authLost)return <Navigate to="/login" replace/>;
 if(!data)return <div className="loading-page">{error?<><p role="alert">{error}</p><button className="button primary" onClick={()=>setRetry(r=>r+1)}>Retry</button><button className="button outline" onClick={logout}>Log out</button></>:<p>Loading your study space…</p>}</div>;
 const total=data.subjects.reduce((sum,s)=>sum+s.topics.length,0);
 const count=data.completedTopics.length;
 const progress=Math.round(count/total*100);
 const firstName=user.name.split(' ')[0];
 return <div className="app"><aside className="sidebar"><a className="brand" href="#overview"><span className="brand-icon">✦</span><span>Study<span>Sphere</span><small>YOUR STUDY SPACE</small></span></a><p className="nav-label">WORKSPACE</p><nav aria-label="Main navigation"><a className="nav-home" href="#overview"><span>▦</span>Overview</a><a href="#subjects"><span>▤</span>Subjects</a><a href="#syllabus"><span>☑</span>Syllabus tracker</a><a href="#timetable"><span>▣</span>Study timetable</a><a href="#mock"><span>◈</span>Mock tests</a><a href="#history"><span>◷</span>Test history</a></nav><div className="sidebar-bottom"><div className="study-tip"><span className="tip-icon">✳</span><strong>Small steps, big results.</strong><p>Focus on progress, not perfection.</p></div><div className="profile"><span className="avatar">{firstName.charAt(0).toUpperCase()}</span><div><b>{firstName}</b><small>Student</small></div><button className="logout logout-button" onClick={logout} disabled={busy}>Log out</button></div></div></aside>
 <main id="overview"><header className="topbar"><div><span className="eyebrow">MY DASHBOARD</span><h1>Good to see you, {firstName}!</h1><p>Your preparation progress is saved automatically.</p></div><div className="topbar-actions"><a className="button outline" href="#timetable">▣ &nbsp; Study plan</a><button className="button outline auth-nav" onClick={logout} disabled={busy}>Log out</button></div></header>{error&&<div className="error-box dashboard-error" role="alert">{error}<button onClick={()=>setError('')} aria-label="Dismiss error">×</button></div>}
 <section className="hero"><div className="hero-content"><span className="hero-label">YOUR PREPARATION JOURNEY</span><h2>Make every study<br/>session count.</h2><p>Build a little momentum every day.<br/>Your next milestone starts here.</p><a className="button primary" href="#syllabus">Continue studying</a></div><div className="hero-art" aria-hidden="true"><div className="planet"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="star star-a">✦</div><div className="star star-b">✧</div><div className="star star-c">✦</div><div className="book"><i/><i/><i/><i/></div><div className="book-spine"/><div className="float-card">✓ <span>One step closer!</span></div></div></section>
 <section className="stats">{[['▤','violet','Subjects',data.subjects.length,'In your study plan'],['✓','green','Topics completed',count,'Of '+total+' syllabus topics'],['◷','gold','Sessions completed',data.completedSessions.length,'Of '+data.sessions.length+' planned'],['◈','blue','Latest test score',data.attempts[0]?data.attempts[0].score+'/'+data.attempts[0].total:'—','Practice quiz']].map(([icon,color,label,value,caption])=><div className="stat" key={label}><span className={'stat-icon '+color}>{icon}</span><div><small>{label}</small><strong>{value}</strong><span>{caption}</span></div></div>)}</section>
 <section className="section" id="subjects"><div className="section-heading"><div><h2>Your subjects</h2><p>Pick a subject and start learning.</p></div><a className="text-link" href="#syllabus">View full syllabus</a></div><div className="subject-grid">{data.subjects.map(s=>{const n=s.topics.filter(t=>data.completedTopics.includes(t.id)).length;return <a className={'subject '+s.className} href={'#'+s.id} key={s.id}><div className="subject-top"><span className="subject-icon">{s.icon}</span><span className="subject-tag">{s.tag}</span></div><h3>{s.name}</h3><p>{s.description}</p><Progress value={n} total={s.topics.length}/><div className="subject-bottom"><strong>{n}/{s.topics.length} completed</strong><span>{s.topics.length} topics</span></div></a>;})}</div></section>
 <div className="work-grid"><section id="syllabus" className="panel syllabus"><div className="section-heading"><div><h2>Syllabus tracker</h2><p>Check off topics as you master them.</p></div><span className="completion">{progress}% complete</span></div><Progress value={count} total={total}/><div className="topics">{data.subjects.map((s,i)=><div className="topic-group" key={s.id} id={s.id}><h3><span className={'mini-icon '+['phys','mat','eng','gen'][i]}>{s.icon}</span>{s.name}</h3>{s.topics.map(t=><label key={t.id}><input type="checkbox" checked={data.completedTopics.includes(t.id)} disabled={busy} onChange={e=>toggle('topic',t.id,e.target.checked)}/>{t.title}</label>)}</div>)}</div><small className="hint">Sample syllabus · your progress is stored in your account.</small></section>
 <section id="timetable" className="panel timetable"><div className="section-heading"><div><h2>Study timetable</h2><p>Your weekly study plan.</p></div><span className="calendar-icon">▣</span></div><div className="schedule">{data.sessions.map((s,i)=><label className="session" key={s.id}><input type="checkbox" checked={data.completedSessions.includes(s.id)} disabled={busy} onChange={e=>toggle('session',s.id,e.target.checked)}/><span className="date"><b>{s.day}</b><small>Day {i+1}</small></span><span className="session-info"><strong>{s.name}</strong><small>{s.time} · {s.topic}</small></span><span className={'dot '+s.color}/></label>)}</div><div className="week-note">✓ &nbsp; Tick a session when you finish it.</div></section></div>
 <section id="mock" className="panel mock"><div className="section-heading"><div><h2>Mock test</h2><p>Put your knowledge to the test with a quick mixed quiz.</p></div><span className="pill">{data.questions.length} questions</span></div><button className="quiz-toggle" onClick={()=>setOpened(v=>!v)} aria-expanded={opened}><span className="mock-title"><span className="stat-icon violet">◈</span><span><strong>Quick practice test</strong><small>Mixed subjects</small></span></span><span className="open-label">{opened?'Close test':'Start test'}</span></button>{opened&&<form className="quiz real-quiz" onSubmit={submitQuiz}>{data.questions.map((q,i)=>{const f=result?.feedback.find(f=>f.id===q.id);return <fieldset key={q.id}><legend>{i+1}. {q.question}</legend>{q.options.map((option,j)=><label key={j} className={f?.correct===j?'answer-correct':f&&f.selected===j?'answer-wrong':''}><input type="radio" name={q.id} value={j} checked={answers[q.id]===j} onChange={()=>setAnswers(a=>({...a,[q.id]:j}))} required disabled={busy||!!result}/>{option}</label>)}{f&&<p className="answer-feedback">{f.isCorrect?'Correct!':'Correct answer: '+q.options[f.correct]+'.'} {f.explanation}</p>}</fieldset>;})}{result?<div className="quiz-result" role="status">Your score: <strong>{result.score}/{result.total}</strong> · Attempt saved.</div>:<p className="hint">{Object.keys(answers).length}/{data.questions.length} answered</p>}<div className="quiz-actions">{!result&&<button type="submit" className="button signup-nav" disabled={busy||Object.keys(answers).length!==data.questions.length}>Submit test</button>}<button type="button" className="button outline" disabled={busy} onClick={()=>{setAnswers({});setResult(null);}}>Reset test</button></div></form>}</section>
 <section id="history" className="panel section"><div className="section-heading"><div><h2>Test history</h2><p>Your latest 10 attempts, saved automatically.</p></div></div>{data.attempts.length?<div className="history-list">{data.attempts.map(a=><div className="history-item" key={a._id}><div><strong>Mixed practice test</strong><small>{new Date(a.createdAt).toLocaleString()}</small></div><strong>{a.score}/{a.total}</strong></div>)}</div>:<p>No attempts yet. Take your first mock test.</p>}</section><footer>StudySphere · Made for focused learning <span>MERN Stack</span></footer></main></div>;
}
export default function App(){
 const [user,setUser]=useState(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [retry,setRetry]=useState(0);
 useEffect(()=>{let alive=true;setLoading(true);setError('');api('/auth/me').then(d=>{if(alive)setUser(d.user);}).catch(e=>{if(alive&&e.status!==401)setError(e.message);}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[retry]);
 if(loading)return <div className="loading-page">Loading StudySphere…</div>;
 if(error)return <div className="loading-page"><p role="alert">{error}</p><button className="button outline" onClick={()=>setRetry(r=>r+1)}>Retry connection</button></div>;
 return <Routes><Route path="/login" element={user?<Navigate to="/" replace/>:<AuthPage key="login" signup={false} onAuth={setUser}/>}/><Route path="/signup" element={user?<Navigate to="/" replace/>:<AuthPage key="signup" signup onAuth={setUser}/>}/><Route path="/" element={user?<Dashboard user={user} onLogout={()=>setUser(null)}/>:<Navigate to="/login" replace/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
