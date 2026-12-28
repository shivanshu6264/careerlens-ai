"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode, ChangeEvent } from "react";
import { LayoutDashboard, BriefcaseBusiness, FileText, Target, ListChecks, MessagesSquare, GraduationCap, Sun, Moon, ChevronRight, ArrowUpRight, Sparkles, UploadCloud, CheckCircle2, CircleAlert, Loader2, Download, Menu, X, ScanLine, RefreshCw, ShieldCheck, ChevronDown, BookOpen, Circle, ClipboardList, Check, FileUp, Trash2 } from "lucide-react";
import { sampleJob, sampleJobText, sampleResume, sampleMatch, sampleReadiness, sampleInterview } from "./demo";

type Data = Record<string, unknown>;
type Page = "overview" | "job" | "resume" | "match" | "readiness" | "learn" | "interview";
type Recommendation = {skill:string;why_it_matters:string;what_to_learn:string[];practice_task:string};
type Match = typeof sampleMatch;
type Readiness = typeof sampleReadiness;
type Interview = typeof sampleInterview;
const API = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const PREVIEW = process.env.NEXT_PUBLIC_REVIEW_PREVIEW === "true";
const navigation = [
  {id:"overview",label:"Overview",icon:LayoutDashboard},
  {id:"job",label:"Job analysis",icon:BriefcaseBusiness},
  {id:"resume",label:"Resume analysis",icon:FileText},
  {id:"match",label:"Skill matching",icon:Target},
  {id:"readiness",label:"Resume readiness",icon:ListChecks},
  {id:"learn",label:"Learning plan",icon:GraduationCap},
  {id:"interview",label:"Interview prep",icon:MessagesSquare},
] as const;
const tools = [
  {id:"job",title:"Job analysis",desc:"Understand role expectations and required skills.",icon:BriefcaseBusiness,tone:"indigo"},
  {id:"resume",title:"Resume analysis",desc:"Extract skills, projects and qualifications.",icon:FileText,tone:"violet"},
  {id:"match",title:"Skill matching",desc:"Compare your profile with a target role.",icon:Target,tone:"green"},
  {id:"readiness",title:"Resume readiness",desc:"Check the strength of your resume content.",icon:ListChecks,tone:"blue"},
  {id:"learn",title:"Learning plan",desc:"Build a focused plan to close your skill gaps.",icon:GraduationCap,tone:"orange"},
  {id:"interview",title:"Interview prep",desc:"Practice questions tailored to the role.",icon:MessagesSquare,tone:"pink"}
] as const;
const titleCase = (s:string) => s.replace(/_/g," ").replace(/^./,x=>x.toUpperCase());
function items(value:unknown):string[] {
  if (!Array.isArray(value)) return typeof value==="string" && value.trim() ? [value.trim()] : [];
  return value.map(v=>typeof v==="string"?v:typeof v==="object"&&v!==null?Object.values(v).map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" — "):String(v)).filter(Boolean);
}
function Chips({values,tone="indigo",empty="Not identified"}:{values:unknown;tone?:string;empty?:string}) {
  const list=items(values);
  return list.length?<div className="chips">{[...new Set(list)].map(v=><span className={'chip '+tone} key={v}>{v}</span>)}</div>:<p className="muted small">{empty}</p>;
}
function Card({title,children,extra,className=""}:{title?:string;children:ReactNode;extra?:ReactNode;className?:string}) {
  return <section className={"card "+className}>{title&&<div className="card-head"><h3>{title}</h3>{extra}</div>}{children}</section>;
}
function Ring({score,label}:{score:number;label:string}) {
  const safe=Math.max(0,Math.min(100,score));
  return <div className="ring" style={{background:`conic-gradient(var(--accent) ${safe}%, var(--track) 0)`}} role="img" aria-label={label+": "+safe+" percent"}><div className="ring-inner"><strong>{safe}<small>%</small></strong><span>{label}</span></div></div>;
}
function Bar({label,value}:{label:string;value:number}) {return <div className="bar-block"><div><span>{label}</span><strong>{value}%</strong></div><div className="bar"><i style={{width:Math.max(0,Math.min(100,value))+"%"}}/></div></div>}
function Empty({message,onClick,label}:{message:string;onClick?:()=>void;label?:string}){return <div className="empty"><div className="empty-icon"><ClipboardList size={25}/></div><p>{message}</p>{onClick&&<button className="btn secondary" onClick={onClick}>{label}</button>}</div>}
async function request<T>(path:string,body:unknown,isForm=false):Promise<T>{
  const response=await fetch(API+path,{method:"POST",headers:isForm?undefined:{"Content-Type":"application/json"},body:isForm?body as FormData:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
  const data=await response.json().catch(()=>null);
  if(!response.ok){const detail=data?.detail;throw new Error(typeof detail==="string"?detail:"Request failed ("+response.status+"). Check the backend and input.");}
  if(!data||typeof data!=="object") throw new Error("Unexpected API response.");
  return data as T;
}

export default function Home(){
  const [page,setPage]=useState<Page>("overview");
  const [dark,setDark]=useState(false);
  const [mobile,setMobile]=useState(false);
  const [demo,setDemo]=useState(PREVIEW);
  const [jobText,setJobText]=useState(PREVIEW?sampleJobText:"");
  const [file,setFile]=useState<File|null>(null);
  const [fileName,setFileName]=useState(PREVIEW?"sample-resume.pdf":"");
  const [job,setJob]=useState<Data|null>(PREVIEW?sampleJob:null);
  const [resume,setResume]=useState<Data|null>(PREVIEW?sampleResume:null);
  const [match,setMatch]=useState<Match|null>(PREVIEW?sampleMatch:null);
  const [readiness,setReadiness]=useState<Readiness|null>(PREVIEW?sampleReadiness:null);
  const [interview,setInterview]=useState<Interview|null>(null);
  const [busy,setBusy]=useState<Page|null>(null);
  const [error,setError]=useState("");
  const [health,setHealth]=useState<"checking"|"online"|"offline">("checking");
  const [checked,setChecked]=useState<string[]>([]);
  const [drag,setDrag]=useState(false);
  const fileInput=useRef<HTMLInputElement>(null);
  useEffect(()=>{try{setDark(localStorage.getItem("careerlens-theme")==="dark")}catch{}},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light"},[dark]);
  useEffect(()=>{if(PREVIEW){setHealth("offline");return} const controller=new AbortController();fetch(API+"/health",{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(5000)])}).then(r=>setHealth(r.ok?"online":"offline")).catch(()=>setHealth("offline"));return()=>controller.abort()},[]);
  function navigate(next:Page){if(busy)return;setPage(next);setError("");setMobile(false);window.scrollTo({top:0,behavior:"smooth"});}
  function toggleTheme(){setDark(v=>{try{localStorage.setItem("careerlens-theme",v?"light":"dark")}catch{}return !v})}
  function clearDerived(){setMatch(null);setInterview(null);setChecked([])}
  function loadSample(){if(busy)return;setDemo(true);setJobText(sampleJobText);setFile(null);setFileName("sample-resume.pdf");setJob(sampleJob);setResume(sampleResume);setMatch(sampleMatch);setReadiness(sampleReadiness);setInterview(null);setChecked([]);setError("");setPage("overview")}
  function clearWorkspace(){if(busy||PREVIEW)return;setDemo(false);setJobText("");setFile(null);setFileName("");setJob(null);setResume(null);setReadiness(null);clearDerived();setError("");setPage("overview")}
  async function run(key:Page,fn:()=>Promise<void>){if(busy)return;setBusy(key);setError("");try{await fn()}catch(e){setError(e instanceof Error?e.message:"Something went wrong. Try again.")}finally{setBusy(null)}}
  function pickFile(f:File|null){if(demo||busy)return;if(!f)return;if(!f.name.toLowerCase().endsWith(".pdf")||f.size===0||f.size>5*1024*1024){setError("Choose a non-empty PDF no larger than 5 MB.");return;}setFile(f);setFileName(f.name);setResume(null);setReadiness(null);clearDerived();setError("")}
  const analyzeJob=()=>run("job",async()=>{if(demo){setJob(sampleJob);clearDerived();return} if(jobText.trim().length<20) throw Error("Please enter at least 20 characters."); const data=await request<{analysis:Data}>("/analyze-job",{job_description:jobText.trim()});setJob(data.analysis);clearDerived()});
  const analyzeResume=()=>run("resume",async()=>{if(demo){setResume(sampleResume);clearDerived();setReadiness(null);return} if(!file)throw Error("Choose a PDF resume first.");const form=new FormData();form.append("file",file);const data=await request<{analysis:Data;filename:string}>("/analyze-resume",form,true);setResume(data.analysis);setFileName(data.filename);setReadiness(null);clearDerived()});
  const calculate=()=>run("match",async()=>{if(!job||!resume)throw Error("Analyze both a job and a resume first.");setMatch(demo?sampleMatch:await request<Match>("/match-resume",{job_analysis:job,resume_analysis:resume}));setChecked([])});
  const checkReadiness=()=>run("readiness",async()=>{if(!resume)throw Error("Analyze a resume first.");setReadiness(demo?sampleReadiness:await request<Readiness>("/resume-readiness",{resume_analysis:resume}))});
  const prepare=()=>run("interview",async()=>{if(!job||!resume)throw Error("Analyze both a job and a resume first.");setInterview(demo?sampleInterview:await request<Interview>("/interview-prep",{job_analysis:job,resume_analysis:resume}))});
  function exportReport(){const blob=new Blob([JSON.stringify({mode:demo?"sample":"live",job,resume,match,readiness,interview},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="careerlens-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const steps=[{label:"Analyze your target job",desc:job?String(job.job_title||"Job analyzed"):"Add a job description",done:!!job,id:"job" as Page},{label:"Analyze your resume",desc:resume?fileName||"Resume analyzed":"Upload your PDF resume",done:!!resume,id:"resume" as Page},{label:"Run skill matching",desc:match?match.match_score+"% skill match":"Compare your skills",done:!!match,id:"match" as Page}];
  const current=navigation.find(n=>n.id===page)!;
  const btn=(label:string,action:()=>void,key:Page,disabled=false)=><button className="btn primary" onClick={action} disabled={!!busy||disabled}>{busy===key?<Loader2 size={18} className="spin"/>:<Sparkles size={17}/>} {busy===key?"Working…":label}</button>;
  const go=(id:Page,label:string)=><button className="btn secondary" disabled={!!busy} onClick={()=>navigate(id)}>{label}<ChevronRight size={16}/></button>;
  return <div className="app-shell">
    {mobile&&<button className="scrim" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
    <aside className={"sidebar "+(mobile?"mobile-open":"")}>
      <button className="brand" onClick={()=>navigate("overview")}><span className="brand-icon"><ScanLine size={23}/></span><span><strong>CareerLens<span className="brand-ai"> AI</span></strong><small>Career intelligence</small></span></button>
      <div className="side-label">Workspace</div>
      <nav aria-label="Workspace navigation">{navigation.map((n,i)=><div key={n.id}>{i===4&&<div className="side-label secondary-label">Career development</div>}<button disabled={!!busy} aria-current={page===n.id?"page":undefined} className={"nav-item "+(page===n.id?"active":"")} onClick={()=>navigate(n.id)}><n.icon size={19}/><span>{n.label}</span>{page===n.id&&<span className="nav-dot"/>}</button></div>)}</nav>
      <div className="sidebar-bottom"><div className="privacy"><ShieldCheck size={18}/><div><strong>Your data stays yours</strong><p>Reports stay in this session. Nothing is saved to a server database.</p></div></div><button className="nav-item" disabled={!!busy||PREVIEW} onClick={clearWorkspace}><Trash2 size={18}/> Clear workspace</button><div className="version">CareerLens AI <span>v2.0</span></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-toggle" onClick={()=>setMobile(true)} aria-label="Open navigation"><Menu size={21}/></button><span>Workspace</span><ChevronRight size={15}/><strong>{current.label}</strong></div><div className="top-actions"><span className={"status "+(!demo&&health==="online"?"online":"")}><i/>{demo?"Sample mode":health==="online"?"API connected":health==="checking"?"Checking API":"API offline"}</span><button className="icon-button" onClick={toggleTheme} aria-label={dark?"Switch to light mode":"Switch to dark mode"}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><button className="btn secondary export" disabled={!job&&!resume} onClick={exportReport}><Download size={17}/> <span>Export report</span></button></div></header>
      <div className="content">
      {demo&&<div className="demo-notice"><CircleAlert size={18}/><span><strong>{PREVIEW?"Review preview":"Sample workspace"}</strong> — Synthetic data only. Live analysis requires your running FastAPI backend and Gemini key.</span>{!PREVIEW&&<button onClick={clearWorkspace} disabled={!!busy}>Switch to live</button>}</div>}
      {!demo&&health==="offline"&&<div className="demo-notice"><CircleAlert size={18}/><span>Backend not connected. Start FastAPI at {API}, then reload, or explore the sample workspace.</span><button onClick={loadSample} disabled={!!busy}>Try sample</button></div>}
      {error&&<div className="error" role="alert"><CircleAlert size={20}/><p>{error}</p><button aria-label="Dismiss error" onClick={()=>setError("")}><X size={18}/></button></div>}
      {page==="overview"?<>
        <div className="welcome"><div><p className="eyebrow">CAREER WORKSPACE</p><h1>Find your fit.<br/><em>Build your future.</em></h1><p>Turn a job description and your resume into a clear plan for your next opportunity.</p><div className="hero-actions"><button className="btn primary" onClick={()=>navigate(!job?"job":!resume?"resume":"match")} disabled={!!busy}>{job&&resume?"Explore skill match":"Start analysis"}<ArrowUpRight size={17}/></button>{!demo&&<button className="btn secondary" onClick={loadSample} disabled={!!busy}>Try sample workspace</button>}</div></div><div className="hero-visual"><div className="orb orb-a"/><div className="orb orb-b"/><div className="lens"><div className="lens-grid"/><div className="lens-inner"><Target size={66} strokeWidth={1.1}/></div><span className="lens-point one"/><span className="lens-point two"/></div><div className="float-card fc-one"><span className="mini-icon green"><CheckCircle2 size={19}/></span><div><b>Skill alignment</b><small>{match?match.match_score+"% match":"Compare your skills"}</small></div></div><div className="float-card fc-two"><span className="mini-icon violet"><Sparkles size={19}/></span><div><b>Career insights</b><small>{match?match.missing_skills.length+" growth opportunities":"Build a learning plan"}</small></div></div></div></div>
        <div className="overview-grid"><Card title="Your analysis progress" extra={<span className="subtle">{steps.filter(s=>s.done).length} of 3 completed</span>}><div className="step-list">{steps.map(s=><button className="step" key={s.id} onClick={()=>navigate(s.id)} disabled={!!busy}><span className={"step-icon "+(s.done?"done":"")}>{s.done?<Check size={17}/>:<Circle size={17}/>}</span><span><strong>{s.label}</strong><small>{s.desc}</small></span><ChevronRight size={17} className="step-arrow"/></button>)}</div></Card><Card title="Latest skill match" extra={match&&<span className="chip green">Calculated</span>}><div className="score-layout">{match?<><Ring score={match.match_score} label="Overall match"/><div className="score-details"><Bar label="Required skills" value={match.required_skill_match}/><Bar label="Preferred skills" value={match.preferred_skill_match}/><button className="text-button" onClick={()=>navigate("match")}>View full report <ChevronRight size={16}/></button></div></>:<Empty message="Complete the job and resume analyses to see your match." onClick={()=>navigate("match")} label="Skill matching"/>}</div></Card></div>
        <div className="section-title"><div><h2>Career tools</h2><p>Explore your strengths, gaps, and next steps.</p></div></div><div className="tool-grid">{tools.map(t=><button className="tool-card" key={t.id} onClick={()=>navigate(t.id)} disabled={!!busy}><div className="tool-top"><div className={"tool-icon "+t.tone}><t.icon size={23}/></div><ArrowUpRight size={18} className="muted"/></div><h3>{t.title}</h3><p>{t.desc}</p></button>)}</div>
      </>:<>
      <div className="page-title"><div className={"tool-icon "+(tools.find(t=>t.id===page)?.tone||"indigo")}><current.icon size={26}/></div><div><h1>{current.label}</h1><p>{tools.find(t=>t.id===page)?.desc}</p></div></div>
      {page==="job"&&<><Card title="Job description" extra={<span className="subtle">{jobText.length.toLocaleString()} / 20,000</span>}><label className="sr-only" htmlFor="job-text">Paste job description</label><textarea id="job-text" rows={10} maxLength={20000} value={jobText} readOnly={demo} disabled={!!busy} placeholder="Paste the complete job description, including requirements and responsibilities…" onChange={e=>{setJobText(e.target.value);setJob(null);clearDerived();setError("")}}/><div className="actions">{btn("Analyze job description",analyzeJob,"job",jobText.trim().length<20)}{!demo&&<button className="btn secondary" disabled={!!busy} onClick={()=>{setJobText("");setJob(null);clearDerived()}}><RefreshCw size={16}/> Reset</button>}</div></Card>{job&&<div className="result"><div className="result-title"><CheckCircle2 size={22}/><div><h2>{String(job.job_title||"Job analysis")}</h2><p>{String(job.experience_requirement||"Experience not specified")}</p></div>{go("resume","Analyze resume")}</div><div className="result-grid"><Card title="Required skills"><Chips values={job.required_skills}/></Card><Card title="Preferred skills"><Chips values={job.preferred_skills} tone="violet" empty="No preferred skills specified."/></Card><Card title="Soft skills"><Chips values={job.soft_skills} tone="green"/></Card><Card title="Important keywords"><Chips values={job.important_keywords} tone="blue"/></Card><Card title="Responsibilities" className="full"><ul className="bullets">{items(job.main_responsibilities).map((s,i)=><li key={i}>{s}</li>)}</ul></Card></div></div>}</>}
      {page==="resume"&&<><Card title="Upload your resume"><div className={"dropzone "+(drag?"drag":"")} onDragOver={e=>{e.preventDefault();if(!demo&&!busy)setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);pickFile(e.dataTransfer.files[0]||null)}}><span className="upload-icon"><UploadCloud size={32}/></span><h3>{fileName||"Drag and drop your PDF"}</h3><p>{file?((file.size/1024).toFixed(1)+" KB"):demo?"Synthetic sample resume • no personal file uploaded":"PDF format · Maximum 5 MB"}</p><input ref={fileInput} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={(e:ChangeEvent<HTMLInputElement>)=>{pickFile(e.target.files?.[0]||null);e.target.value=""}} disabled={demo||!!busy}/>{!demo&&<button className="btn secondary" onClick={()=>fileInput.current?.click()} disabled={!!busy}><FileUp size={17}/> Browse files</button>}</div><p className="subtle privacy-note"><ShieldCheck size={15}/> Live resumes are processed by your FastAPI service and Gemini. Upload only files you have permission to process.</p><div className="actions">{btn("Analyze resume",analyzeResume,"resume",!file&&!demo)}{!demo&&<button className="btn secondary" disabled={!!busy} onClick={()=>{setFile(null);setFileName("");setResume(null);setReadiness(null);clearDerived()}}>Remove</button>}</div></Card>{resume&&<div className="result"><div className="result-title"><CheckCircle2 size={22}/><div><h2>{String(resume.candidate_name||"Resume analyzed")}</h2><p>{fileName}</p></div>{go("match","Compare skills")}</div><div className="result-grid">{["programming_languages","frameworks_and_libraries","generative_ai_skills","databases_and_tools","soft_skills"].map(k=><Card key={k} title={titleCase(k)}><Chips values={resume[k]}/></Card>)}{["projects","education","certifications","coding_achievements"].map(k=><Card key={k} title={titleCase(k)} className={k==="projects"?"full":""}>{items(resume[k]).length?<ul className="bullets">{items(resume[k]).map((s,i)=><li key={i}>{s}</li>)}</ul>:<p className="muted small">Not identified</p>}</Card>)}</div></div>}</>}
      {page==="match"&&<><Card title="Compare your job and resume"><div className="input-summary">{steps.slice(0,2).map(s=><div className="input-box" key={s.id}><span className={"step-icon "+(s.done?"done":"")} >{s.done?<Check size={17}/>:<Circle size={17}/>}</span><div><strong>{s.id==="job"?"Target role":"Resume"}</strong><p>{s.desc}</p></div>{go(s.id,s.done?"View":"Add")}</div>)}</div><div className="actions">{btn("Calculate skill match",calculate,"match",!job||!resume)}</div><p className="subtle">70% required + 30% preferred when both exist; one category receives the full weight if the other is absent. This is a skills heuristic, not a hiring prediction.</p></Card>{match&&<div className="result"><div className="result-grid"><Card title="Overall alignment"><div className="score-layout"><Ring score={match.match_score} label="Skill match"/><div className="score-details"><Bar label="Required" value={match.required_skill_match}/><Bar label="Preferred" value={match.preferred_skill_match}/></div></div></Card><Card title="Match breakdown"><div className="metric"><strong>{match.matched_skills.length}</strong><span>Matched skills</span></div><div className="metric gap-metric"><strong>{match.missing_required_skills.length}</strong><span>Required gaps</span></div><div className="metric"><strong>{match.missing_preferred_skills.length}</strong><span>Preferred gaps</span></div></Card><Card title="Matched skills"><Chips values={match.matched_skills} tone="green"/></Card><Card title="Evidence-inferred skills"><Chips values={match.evidence_matched_skills} tone="blue" empty="No additional evidence matches."/><p className="subtle">Inferred from resume text; verify manually.</p></Card><Card title="Missing required skills"><Chips values={match.missing_required_skills} tone="orange" empty="No required gaps identified."/></Card><Card title="Missing preferred skills"><Chips values={match.missing_preferred_skills} tone="violet" empty="No preferred gaps identified."/></Card></div><div className="actions">{go("learn","Explore learning plan")}{go("interview","Prepare for interview")}</div></div>}</>}
      {page==="readiness"&&<><Card title="Resume content check"><p className="muted">Review the extracted evidence for essential resume signals. This does not measure ATS parsing or predict shortlisting.</p><div className="actions">{btn("Check resume readiness",checkReadiness,"readiness",!resume)}{!resume&&go("resume","Analyze resume first")}</div></Card>{readiness&&<div className="result"><Card title="Content readiness"><div className="score-layout"><Ring score={readiness.score} label="Checklist score"/><div className="score-details">{readiness.checks.map(c=><div className="check-row" key={c.title}>{c.passed?<CheckCircle2 size={20} className="success"/>:<CircleAlert size={20} className="warning"/>}<div><strong>{c.title}</strong><p>{c.passed?"Signal found":c.suggestion}</p></div><span>{c.passed?c.weight:0}/{c.weight}</span></div>)}</div></div><p className="subtle">{readiness.disclaimer}</p></Card></div>}</>}
      {page==="learn"&&<><Card title="Your skill gap roadmap" extra={match&&<span className="subtle">{checked.length} completed</span>}><p className="muted">Prioritize required skills, then preferred skills. Mark a practice task complete when you have actually practiced it.</p>{!match&&<Empty message="Run skill matching to generate your learning recommendations." onClick={()=>navigate("match")} label="Go to matching"/>}{match&&<p className="subtle">{match.recommendations.message}</p>}</Card>{match&&<div className="result plan-grid">{[...match.recommendations.recommendations].sort((a,b)=>Number(match.missing_required_skills.includes(b.skill.toLowerCase()))-Number(match.missing_required_skills.includes(a.skill.toLowerCase()))).map((r:Recommendation,i)=><Card key={r.skill+i} title={r.skill} extra={<span className={"chip "+(match.missing_required_skills.includes(r.skill.toLowerCase())?"orange":"violet")}>{match.missing_required_skills.includes(r.skill.toLowerCase())?"Required":"Preferred"}</span>}><p className="muted">{r.why_it_matters}</p><h4>What to learn</h4><ul className="bullets">{r.what_to_learn.map(s=><li key={s}>{s}</li>)}</ul><div className="practice"><BookOpen size={19}/><div><strong>Practice task</strong><p>{r.practice_task}</p></div></div><label className="check-task"><input type="checkbox" checked={checked.includes(r.skill)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,r.skill]:prev.filter(s=>s!==r.skill))}/> Mark as completed</label></Card>)}</div>}</>}
      {page==="interview"&&<><Card title="Role-specific practice"><p className="muted">Generate technical, project and behavioral questions using your job and resume. Practice with truthful examples rather than invented experience.</p><div className="actions">{btn("Generate interview questions",prepare,"interview",!job||!resume)}{(!job||!resume)&&go(!job?"job":"resume","Complete analyses")}</div></Card>{interview&&<div className="result questions"><h2>Practice questions</h2>{interview.questions.map((q,i)=><details key={i} className="card question"><summary><span className="chip violet">{q.category}</span><strong>{q.question}</strong><ChevronDown size={19}/></summary><div className="answer"><h4>Answer guidance</h4><p>{q.answer_guidance}</p></div></details>)}</div>}</>}
      </>}
      <footer><span>CareerLens AI · Career decisions, made clearer.</span><span>Candidate-first insights · Verify AI recommendations</span></footer>
      </div>
    </main>
  </div>;
}
