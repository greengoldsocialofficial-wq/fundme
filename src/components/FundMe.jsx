import { useState, useEffect, useRef } from "react";

const STRIPE_DOC_LINK  = "https://buy.stripe.com/YOUR_SINGLE_DOC_LINK";
const STRIPE_PACK_LINK = "https://buy.stripe.com/YOUR_PACK_LINK";
const CALENDLY_LINK    = "https://calendly.com/YOUR_CALENDLY_LINK/30min";
const DOC_PRICE = 7; const PACK_PRICE = 59; const CONSULT_PRICE = 75;

const FOCUS_OPTIONS = [
  "Environment & Climate","Agroforestry & Land Use","Reforestation",
  "Livelihoods & Economic Development","Agriculture & Food Security",
  "Gender & Inclusion","Youth Empowerment","Health","Education",
  "Water & Sanitation","Biodiversity & Conservation",
  "Governance & Accountability","Humanitarian Aid","Disability Inclusion",
];
const BUDGET_OPTIONS = ["Under $50,000","$50,000–$250,000","$250,000–$1M","$1M–$5M","Over $5M"];
const REGION_OPTIONS = ["Sub-Saharan Africa","East Africa","Southern Africa","West Africa","North Africa","South Asia","Southeast Asia","Latin America","Middle East","Pacific Islands","Global"];

const STANDARD_DOCS = [
  {id:"constitution",    label:"Organisational Constitution / Articles of Association", cat:"Governance"},
  {id:"strategic_plan",  label:"Strategic Plan (3–5 Year)",                             cat:"Governance"},
  {id:"board_policy",    label:"Board Governance Policy",                               cat:"Governance"},
  {id:"conflict",        label:"Conflict of Interest Policy",                           cat:"Governance"},
  {id:"finance_policy",  label:"Financial Management Policy",                           cat:"Finance"},
  {id:"procurement",     label:"Procurement & Tendering Policy",                        cat:"Finance"},
  {id:"audit_policy",    label:"External Audit Policy",                                 cat:"Finance"},
  {id:"safeguarding",    label:"Safeguarding & Child Protection Policy",                cat:"Safeguarding"},
  {id:"gender_policy",   label:"Gender & Inclusion Policy",                             cat:"Safeguarding"},
  {id:"anti_corruption", label:"Anti-Corruption & Anti-Bribery Policy",                cat:"Safeguarding"},
  {id:"complaints",      label:"Complaints & Feedback Mechanism",                       cat:"Accountability"},
  {id:"do_no_harm",      label:"Do No Harm Framework",                                  cat:"Accountability"},
  {id:"mel_framework",   label:"Monitoring, Evaluation & Learning (MEL) Framework",     cat:"M&E"},
  {id:"logframe",        label:"Logical Framework / Theory of Change",                  cat:"M&E"},
  {id:"hr_policy",       label:"Human Resources Policy",                                cat:"HR"},
  {id:"code_of_conduct", label:"Staff Code of Conduct",                                 cat:"HR"},
  {id:"data_protection", label:"Data Protection & Privacy Policy",                      cat:"Compliance"},
  {id:"env_policy",      label:"Environmental & Social Safeguards Policy",              cat:"Compliance"},
  {id:"comms_policy",    label:"Communications & Visibility Policy",                    cat:"Communications"},
  {id:"media_consent",   label:"Media Consent & Beneficiary Photography Policy",        cat:"Communications"},
];

const CAT_COLORS = {
  Governance:{bg:"#e8eef8",color:"#2c5282"}, Finance:{bg:"#fef5e4",color:"#92600a"},
  Safeguarding:{bg:"#fde8f0",color:"#9b2c5a"}, Accountability:{bg:"#f0e8f8",color:"#553c9a"},
  "M&E":{bg:"#e8f4f0",color:"#2a6654"}, HR:{bg:"#f5f0e8",color:"#7a5020"},
  Compliance:{bg:"#f0f0f0",color:"#444"}, Communications:{bg:"#e8f0f8",color:"#2c4a7a"},
};
const STATUS_META = {
  red:{label:"Gap",bg:"#fde8e8",color:"#9b2c2c",dot:"#e05252"},
  amber:{label:"Needs work",bg:"#fef5e4",color:"#92600a",dot:"#d4924a"},
  green:{label:"Good",bg:"#e8f4ed",color:"#2d7a4f",dot:"#2d7a4f"},
};
const TYPE_COLORS = {
  "Foundation":{bg:"#e8f4ed",color:"#2d7a4f"}, "Bilateral Donor":{bg:"#e8eef8",color:"#2c5282"},
  "Multilateral":{bg:"#f0e8f4",color:"#553c9a"}, "Trust":{bg:"#fef5e4",color:"#92600a"},
  "Corporate Foundation":{bg:"#fde8e8",color:"#9b2c2c"},
};

const callClaude = async (prompt, webSearch=false) => {
  const body = {model:"claude-sonnet-4-20250514",max_tokens:4000,messages:[{role:"user",content:prompt}]};
  if(webSearch) body.tools=[{type:"web_search_20250305",name:"web_search"}];
  const r = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const d = await r.json();
  return d.content.filter(b=>b.type==="text").map(b=>b.text).join("");
};
const parseJSON=(t,fb)=>{const m=t.match(/[\[{][\s\S]*[\]}]/);if(!m)return fb;try{return JSON.parse(m[0])}catch{return fb}};
const scoreCol=s=>s>=80?"#2d7a4f":s>=55?"#c9a84c":"#b05a5a";
const typeColor=t=>{const k=Object.keys(TYPE_COLORS).find(k=>(t||"").includes(k));return TYPE_COLORS[k]||{bg:"#f0f0f0",color:"#555"}};

const Typewriter=({text})=>{
  const[s,setS]=useState("");
  useEffect(()=>{setS("");let i=0;const t=setInterval(()=>{if(i<text.length)setS(text.slice(0,++i));else clearInterval(t)},16);return()=>clearInterval(t)},[text]);
  return <span>{s}<span style={{opacity:s.length<text.length?1:0}}>|</span></span>;
};

const Loader=({title,sub,logs})=>(
  <div style={{maxWidth:520,margin:"60px auto",padding:"0 20px",textAlign:"center"}}>
    <div style={{width:72,height:72,borderRadius:"50%",background:"#1a3a2a",margin:"0 auto 24px",display:"flex",alignItems:"center",justifyContent:"center",animation:"pulse 2s ease-in-out infinite"}}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#8ab49a" strokeWidth="2"/><path d="M16.5 16.5L21 21" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round"/></svg>
    </div>
    <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,color:"#1a3a2a",marginBottom:6}}>{title}</div>
    <div style={{fontSize:13,color:"#7a8a7d",fontFamily:"Georgia,serif",fontStyle:"italic",marginBottom:24}}>{sub}</div>
    <div style={{background:"#1a3a2a",borderRadius:12,padding:"18px 22px",textAlign:"left"}}>
      {logs.map((l,i)=>(
        <div key={i} style={{fontSize:13,color:i===logs.length-1?"#c9a84c":"#8ab49a",padding:"4px 0",display:"flex",alignItems:"center",gap:10}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:i===logs.length-1?"#c9a84c":"#2d7a4f",flexShrink:0,display:"inline-block"}}/>
          {i===logs.length-1?<Typewriter text={l}/>:<span>{l}</span>}
        </div>
      ))}
    </div>
  </div>
);

const BackBtn=({onClick})=>(
  <button onClick={onClick} style={{background:"none",border:"none",cursor:"pointer",color:"#4a5a4d",fontSize:13,fontWeight:500,display:"flex",alignItems:"center",gap:6,padding:"6px 0",marginBottom:20,fontFamily:"system-ui,sans-serif"}}>
    ← Back to services
  </button>
);

const S = {
  inp:{width:"100%",padding:"10px 13px",border:"1.5px solid #ddd8ce",borderRadius:8,fontSize:14,fontFamily:"system-ui,sans-serif",color:"#1c2b1e",background:"#fdfcfa",outline:"none",boxSizing:"border-box"},
  lbl:{display:"block",fontSize:13,fontWeight:500,color:"#4a5a4d",marginBottom:6,fontFamily:"system-ui,sans-serif"},
  btn:{width:"100%",padding:"14px",background:"#1a3a2a",color:"#f7f3ec",border:"none",borderRadius:10,fontSize:15,fontWeight:500,cursor:"pointer",marginTop:8,fontFamily:"system-ui,sans-serif"},
  card:{background:"#fff",borderRadius:16,padding:"32px 36px",boxShadow:"0 6px 30px rgba(26,58,42,.1)"},
  fg:{marginBottom:20},
  chip:(sel)=>({padding:"6px 13px",borderRadius:100,border:`1.5px solid ${sel?"#2d7a4f":"#ddd8ce"}`,fontSize:12.5,cursor:"pointer",background:sel?"#2d7a4f":"#fdfcfa",color:sel?"#fff":"#4a5a4d",fontWeight:sel?500:400,userSelect:"none",fontFamily:"system-ui,sans-serif"}),
};

// ─── FIND FUNDERS ─────────────────────────────────────────────────────────────
const FindFunders=({onBack})=>{
  const[stage,setStage]=useState("form");
  const[funders,setFunders]=useState([]);
  const[expanded,setExpanded]=useState(null);
  const[logs,setLogs]=useState([]);
  const[p,setP]=useState({orgName:"",country:"",region:"",focusAreas:[],description:"",beneficiaries:"",budget:""});
  const valid=p.orgName.trim()&&p.country.trim()&&p.focusAreas.length>0&&p.description.trim()&&p.budget;
  const LOGS=["Analysing your organisation…","Searching global funder databases…","Scanning foundation grant programmes…","Checking bilateral donor eligibility…","Evaluating match strength…","Compiling results…"];
  const tog=a=>setP(x=>({...x,focusAreas:x.focusAreas.includes(a)?x.focusAreas.filter(f=>f!==a):[...x.focusAreas,a]}));
  useEffect(()=>{if(stage!=="loading")return;setLogs([]);let i=0;const t=setInterval(()=>{if(i<LOGS.length)setLogs(l=>[...l,LOGS[i++]]);else clearInterval(t)},1400);return()=>clearInterval(t)},[stage]);
  const run=async()=>{setStage("loading");try{const txt=await callClaude(`Funding research specialist. Search web for REAL active funding opportunities.
NGO: ${p.orgName} | Country: ${p.country} | Region: ${p.region||"N/A"} | Focus: ${p.focusAreas.join(", ")} | Budget: ${p.budget}
Description: ${p.description} | Beneficiaries: ${p.beneficiaries||"N/A"}
Find 6 real active funders. Return ONLY raw JSON array (no markdown):
[{"funder_name":"","type":"Foundation|Bilateral Donor|Multilateral|Trust|Corporate Foundation","website":"https://...","grant_range":"","focus":"","eligibility":"","match_reason":"","deadline":"","geography":"","match_score":0}]`,true);
setFunders([...parseJSON(txt,[])].sort((a,b)=>(b.match_score||0)-(a.match_score||0)));setStage("results");}catch(e){console.error(e);setStage("form");}};
  if(stage==="loading")return<><BackBtn onClick={onBack}/><Loader title="Finding your funders…" sub="Searching active grant databases worldwide." logs={logs}/></>;
  if(stage==="results")return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:24,color:"#1a3a2a",fontWeight:700}}><span style={{color:"#2d7a4f"}}>{funders.length}</span> matches for {p.orgName}</div><div style={{fontSize:13,color:"#7a8a7d",marginTop:3,fontStyle:"italic"}}>{p.country} · {p.focusAreas.slice(0,3).join(", ")}</div></div>
        <button onClick={()=>{setStage("form");setFunders([]);setExpanded(null);}} style={{padding:"8px 16px",background:"transparent",border:"1.5px solid #1a3a2a",borderRadius:8,fontSize:13,cursor:"pointer",fontFamily:"system-ui,sans-serif"}}>New search</button>
      </div>
      {funders.map((f,i)=>{const sc=f.match_score||70;const col=scoreCol(sc);const tc=typeColor(f.type);const open=expanded===i;return(
        <div key={i} onClick={()=>setExpanded(open?null:i)} style={{background:"#fff",borderRadius:14,padding:"22px 26px",marginBottom:12,boxShadow:"0 2px 14px rgba(26,58,42,.07)",border:`1.5px solid ${open?"#2d7a4f":"transparent"}`,cursor:"pointer",transition:"border-color .2s"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:16}}>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:600,color:"#1a3a2a",marginBottom:7}}>{f.funder_name}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
                {f.type&&<span style={{fontSize:11,padding:"3px 9px",borderRadius:100,background:tc.bg,color:tc.color,fontWeight:500}}>{f.type}</span>}
                {f.grant_range&&<span style={{fontSize:11,padding:"3px 9px",borderRadius:100,background:"#f5f0e8",color:"#7a6020",fontWeight:500}}>{f.grant_range}</span>}
                {f.deadline&&<span style={{fontSize:11,padding:"3px 9px",borderRadius:100,background:"#f0f0f0",color:"#555",fontWeight:500}}>📅 {f.deadline}</span>}
              </div>
              <div style={{fontSize:13,color:"#6a7a6d",lineHeight:1.6,fontStyle:"italic"}}>{f.focus}</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,flexShrink:0}}>
              <div style={{width:54,height:54,borderRadius:"50%",border:`3px solid ${col}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:col,lineHeight:1}}>{sc}</div>
                <div style={{fontSize:9,textTransform:"uppercase",letterSpacing:.5,color:col,fontWeight:500,marginTop:2}}>match</div>
              </div>
              <span style={{fontSize:10,color:"#9ab5a0",transition:"transform .2s",display:"block",transform:open?"rotate(180deg)":"none"}}>▼</span>
            </div>
          </div>
          {open&&<div onClick={e=>e.stopPropagation()} style={{paddingTop:16,marginTop:16,borderTop:"1.5px solid #f0ece4",display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <div><div style={{fontSize:10,letterSpacing:1.2,textTransform:"uppercase",color:"#2d7a4f",fontWeight:600,marginBottom:4}}>Why you match</div><div style={{fontSize:13,color:"#3a4a3d",lineHeight:1.6,fontStyle:"italic"}}>{f.match_reason}</div></div>
            <div><div style={{fontSize:10,letterSpacing:1.2,textTransform:"uppercase",color:"#2d7a4f",fontWeight:600,marginBottom:4}}>Eligibility</div><div style={{fontSize:13,color:"#3a4a3d",lineHeight:1.6,fontStyle:"italic"}}>{f.eligibility}</div></div>
            <div><div style={{fontSize:10,letterSpacing:1.2,textTransform:"uppercase",color:"#2d7a4f",fontWeight:600,marginBottom:4}}>Geography</div><div style={{fontSize:13,color:"#3a4a3d",lineHeight:1.6,fontStyle:"italic"}}>{f.geography}</div></div>
            <div><div style={{fontSize:10,letterSpacing:1.2,textTransform:"uppercase",color:"#2d7a4f",fontWeight:600,marginBottom:4}}>Deadline</div><div style={{fontSize:13,color:"#3a4a3d",lineHeight:1.6,fontStyle:"italic"}}>{f.deadline||"Check website"}</div></div>
            {f.website&&<div style={{gridColumn:"1/-1"}}><a href={f.website} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#1a3a2a",color:"#f7f3ec",borderRadius:8,fontSize:13,fontWeight:500,textDecoration:"none"}}>Visit funder website →</a></div>}
          </div>}
        </div>
      );})}
    </div>
  );
  return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:40,marginBottom:12}}>🔍</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"#1a3a2a",marginBottom:8}}>Find Funders</div><div style={{fontSize:14,color:"#4a5a4d",fontStyle:"italic",maxWidth:500,margin:"0 auto",lineHeight:1.7}}>Tell us about your organisation and we'll search active grant databases for your best matches.</div></div>
      <div style={S.card}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}><div style={S.fg}><label style={S.lbl}>Organisation name *</label><input style={S.inp} placeholder="e.g. Green Gold Social" value={p.orgName} onChange={e=>setP(x=>({...x,orgName:e.target.value}))}/></div><div style={S.fg}><label style={S.lbl}>Country *</label><input style={S.inp} placeholder="e.g. Zambia" value={p.country} onChange={e=>setP(x=>({...x,country:e.target.value}))}/></div></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={S.fg}><label style={S.lbl}>Budget range *</label><select style={S.inp} value={p.budget} onChange={e=>setP(x=>({...x,budget:e.target.value}))}><option value="">Select…</option>{BUDGET_OPTIONS.map(b=><option key={b}>{b}</option>)}</select></div>
          <div style={S.fg}><label style={S.lbl}>Region</label><select style={S.inp} value={p.region} onChange={e=>setP(x=>({...x,region:e.target.value}))}><option value="">Select…</option>{REGION_OPTIONS.map(r=><option key={r}>{r}</option>)}</select></div>
        </div>
        <div style={S.fg}><label style={S.lbl}>What does your organisation do? *</label><textarea style={{...S.inp,minHeight:90,resize:"vertical",lineHeight:1.6}} placeholder="Describe your programmes, methods, and impact. Be specific." value={p.description} onChange={e=>setP(x=>({...x,description:e.target.value}))}/></div>
        <div style={S.fg}><label style={S.lbl}>Who do you serve?</label><input style={S.inp} placeholder="e.g. Smallholder farmers, youth, women" value={p.beneficiaries} onChange={e=>setP(x=>({...x,beneficiaries:e.target.value}))}/></div>
        <div style={S.fg}><label style={S.lbl}>Focus areas * <span style={{color:"#c9a84c",fontSize:12}}>— select all that apply</span></label><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:4}}>{FOCUS_OPTIONS.map(a=><span key={a} style={S.chip(p.focusAreas.includes(a))} onClick={()=>tog(a)}>{a}</span>)}</div></div>
        <button style={{...S.btn,opacity:valid?1:.6}} onClick={run} disabled={!valid}>Find my funders →</button>
      </div>
    </div>
  );
};

// ─── COMPLIANCE AUDIT ─────────────────────────────────────────────────────────
const ComplianceAudit=({onBack})=>{
  const[stage,setStage]=useState("form");
  const[result,setResult]=useState(null);
  const[logs,setLogs]=useState([]);
  const[p,setP]=useState({orgName:"",country:"",focusAreas:[],budget:"",yearsActive:"",reg:"registered",existingDocs:[]});
  const valid=p.orgName.trim()&&p.country.trim()&&p.budget;
  const LOGS=["Analysing profile…","Assessing governance…","Reviewing financial compliance…","Checking safeguarding…","Evaluating M&E…","Scoring readiness…"];
  const togDoc=id=>setP(x=>({...x,existingDocs:x.existingDocs.includes(id)?x.existingDocs.filter(d=>d!==id):[...x.existingDocs,id]}));
  useEffect(()=>{if(stage!=="loading")return;setLogs([]);let i=0;const t=setInterval(()=>{if(i<LOGS.length)setLogs(l=>[...l,LOGS[i++]]);else clearInterval(t)},1300);return()=>clearInterval(t)},[stage]);
  const run=async()=>{setStage("loading");try{const txt=await callClaude(`NGO compliance specialist. Assess donor readiness.
NGO: ${p.orgName} | Country: ${p.country} | Focus: ${p.focusAreas.join(", ")||"General"}
Budget: ${p.budget} | Registration: ${p.reg} | Years: ${p.yearsActive||"N/A"}
Documents they have: ${p.existingDocs.length?p.existingDocs.join(", "):"none"}
Return ONLY raw JSON (no markdown):
{"overall_score":0,"overall_summary":"","areas":[{"area":"Legal & Registration","status":"red|amber|green","finding":"","actions":["",""]},{"area":"Governance & Board"},{"area":"Financial Management"},{"area":"Safeguarding & Protection"},{"area":"Monitoring & Evaluation"},{"area":"HR & Staffing"},{"area":"Communications & Visibility"}],"priority_documents":["4-8 IDs from: constitution,strategic_plan,board_policy,conflict,finance_policy,procurement,audit_policy,safeguarding,gender_policy,anti_corruption,complaints,do_no_harm,mel_framework,logframe,hr_policy,code_of_conduct,data_protection,env_policy,comms_policy,media_consent"]}`);
setResult(parseJSON(txt,null));setStage("results");}catch(e){console.error(e);setStage("form");}};
  if(stage==="loading")return<><BackBtn onClick={onBack}/><Loader title="Running your compliance audit…" sub="Assessing seven compliance areas against donor standards." logs={logs}/></>;
  if(stage==="results"&&result){const sc=result.overall_score||0;const col=scoreCol(sc);return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:24,color:"#1a3a2a",fontWeight:700}}>Compliance Audit — <span style={{color:"#2d7a4f"}}>{p.orgName}</span></div><div style={{fontSize:13,color:"#7a8a7d",marginTop:3,fontStyle:"italic"}}>{p.country} · {p.reg}</div></div>
        <button onClick={()=>{setStage("form");setResult(null);}} style={{padding:"8px 16px",background:"transparent",border:"1.5px solid #1a3a2a",borderRadius:8,fontSize:13,cursor:"pointer"}}>Re-audit</button>
      </div>
      <div style={{background:"#fff",borderRadius:14,padding:"22px 28px",marginBottom:14,boxShadow:"0 2px 14px rgba(26,58,42,.07)",display:"flex",gap:22,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{width:80,height:80,borderRadius:"50%",border:`4px solid ${col}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:col,lineHeight:1}}>{sc}</div>
          <div style={{fontSize:9,textTransform:"uppercase",letterSpacing:.8,color:col,fontWeight:500,marginTop:3}}>/ 100</div>
        </div>
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:17,color:"#1a3a2a",marginBottom:6}}>Funder Readiness Score</div><div style={{fontSize:13.5,color:"#4a5a4d",lineHeight:1.7,fontStyle:"italic"}}>{result.overall_summary}</div></div>
      </div>
      {(result.areas||[]).map((area,i)=>{const m=STATUS_META[area.status]||STATUS_META.amber;return(
        <div key={i} style={{background:"#fff",borderRadius:12,padding:"18px 22px",marginBottom:10,boxShadow:"0 2px 10px rgba(26,58,42,.06)",borderLeft:`4px solid ${m.dot}`}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:600,color:"#1a3a2a"}}>{area.area}</div><span style={{fontSize:11,padding:"3px 11px",borderRadius:100,fontWeight:600,background:m.bg,color:m.color}}>{m.label}</span></div>
          <div style={{fontSize:13,color:"#4a5a4d",lineHeight:1.65,fontStyle:"italic",marginBottom:10}}>{area.finding}</div>
          {(area.actions||[]).map((a,j)=><div key={j} style={{fontSize:12.5,color:"#3a4a3d",padding:"3px 0",display:"flex",gap:8,lineHeight:1.5}}><span style={{color:"#2d7a4f",fontWeight:600,flexShrink:0}}>→</span>{a}</div>)}
        </div>
      );})}
      {result.priority_documents?.length>0&&<div style={{background:"#1a3a2a",borderRadius:14,padding:"22px 26px",marginTop:8}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:17,color:"#f7f3ec",marginBottom:6}}>Priority documents to produce first</div><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10}}>{result.priority_documents.slice(0,6).map(id=>{const doc=STANDARD_DOCS.find(d=>d.id===id);return doc?<span key={id} style={{fontSize:12,padding:"5px 12px",borderRadius:6,background:"#fef5e4",color:"#92600a",border:"1px solid #f0d898",fontWeight:500}}>⚑ {doc.label}</span>:null;})}</div></div>}
    </div>
  );}
  return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:40,marginBottom:12}}>✅</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"#1a3a2a",marginBottom:8}}>Compliance Audit</div><div style={{fontSize:14,color:"#4a5a4d",fontStyle:"italic",maxWidth:500,margin:"0 auto",lineHeight:1.7}}>We'll score your organisation across seven donor compliance areas and tell you exactly what to fix.</div></div>
      <div style={S.card}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}><div style={S.fg}><label style={S.lbl}>Organisation name *</label><input style={S.inp} placeholder="e.g. Green Gold Social" value={p.orgName} onChange={e=>setP(x=>({...x,orgName:e.target.value}))}/></div><div style={S.fg}><label style={S.lbl}>Country *</label><input style={S.inp} placeholder="e.g. Zambia" value={p.country} onChange={e=>setP(x=>({...x,country:e.target.value}))}/></div></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}><div style={S.fg}><label style={S.lbl}>Budget range *</label><select style={S.inp} value={p.budget} onChange={e=>setP(x=>({...x,budget:e.target.value}))}><option value="">Select…</option>{BUDGET_OPTIONS.map(b=><option key={b}>{b}</option>)}</select></div><div style={S.fg}><label style={S.lbl}>Years active</label><input style={S.inp} placeholder="e.g. 3 years" value={p.yearsActive} onChange={e=>setP(x=>({...x,yearsActive:e.target.value}))}/></div></div>
        <div style={S.fg}><label style={S.lbl}>Registration status</label><div style={{display:"flex",gap:16,marginTop:6}}>{["registered","unregistered","fiscal sponsor"].map(s=><label key={s} style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:14,color:"#4a5a4d"}}><input type="radio" name="reg" value={s} checked={p.reg===s} onChange={()=>setP(x=>({...x,reg:s}))}/>{s.charAt(0).toUpperCase()+s.slice(1)}</label>)}</div></div>
        <div style={S.fg}><label style={S.lbl}>Focus areas <span style={{color:"#c9a84c",fontSize:12}}>— optional</span></label><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:4}}>{FOCUS_OPTIONS.map(a=><span key={a} style={S.chip(p.focusAreas.includes(a))} onClick={()=>setP(x=>({...x,focusAreas:x.focusAreas.includes(a)?x.focusAreas.filter(f=>f!==a):[...x.focusAreas,a]}))}>{a}</span>)}</div></div>
        <div style={S.fg}><label style={S.lbl}>Documents you already have <span style={{color:"#7a8a7d",fontSize:12}}>— tick all that apply</span></label>
          {Object.keys(CAT_COLORS).map(cat=>{const docs=STANDARD_DOCS.filter(d=>d.cat===cat);return(<div key={cat}><div style={{fontSize:10.5,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,color:"#7a8a7d",margin:"12px 0 6px"}}>{cat}</div><div style={{display:"flex",flexWrap:"wrap",gap:7}}>{docs.map(d=><span key={d.id} style={{...S.chip(p.existingDocs.includes(d.id)),borderRadius:6,fontSize:11.5,padding:"5px 10px"}} onClick={()=>togDoc(d.id)}>{d.label}</span>)}</div></div>);})}
        </div>
        <button style={{...S.btn,opacity:valid?1:.6}} onClick={run} disabled={!valid}>Audit my organisation →</button>
      </div>
    </div>
  );
};

// ─── BUILD DOCUMENTS ──────────────────────────────────────────────────────────
const BuildDocuments=({onBack})=>{
  const[stage,setStage]=useState("form");
  const[p,setP]=useState({orgName:"",country:"",focusAreas:[],description:"",beneficiaries:""});
  const[genDoc,setGenDoc]=useState(null);
  const[genDocs,setGenDocs]=useState({});
  const[viewDoc,setViewDoc]=useState(null);
  const[payModal,setPayModal]=useState(null);
  const[freeUsed,setFreeUsed]=useState(false);
  const[paidIds,setPaidIds]=useState(new Set());
  const[packUnlocked,setPackUnlocked]=useState(false);
  const valid=p.orgName.trim()&&p.country.trim();
  const isUnlocked=id=>packUnlocked||paidIds.has(id);
  const generate=async(doc)=>{if(!freeUsed)setFreeUsed(true);setGenDoc(doc.id);try{const txt=await callClaude(`Expert NGO policy writer. Write complete "${doc.label}" for this org.
Org: ${p.orgName} | Country: ${p.country} | Focus: ${p.focusAreas.join(", ")||"general development"}
Beneficiaries: ${p.beneficiaries||"communities we serve"} | Work: ${p.description||"community development"}
Rules: Write FULL document, no placeholders, clear numbered sections, tailor entirely to this org. Start immediately.`);setGenDocs(prev=>({...prev,[doc.id]:txt}));setViewDoc(doc.id);}catch(e){console.error(e);}finally{setGenDoc(null);}};
  const request=doc=>{if(isUnlocked(doc.id)||!freeUsed)generate(doc);else setPayModal({doc});};
  const unlockDoc=id=>{setPaidIds(p=>new Set([...p,id]));setPayModal(null);const d=STANDARD_DOCS.find(x=>x.id===id);if(d)generate(d);};
  if(stage==="form")return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:40,marginBottom:12}}>📄</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"#1a3a2a",marginBottom:8}}>Build Documents</div><div style={{fontSize:14,color:"#4a5a4d",fontStyle:"italic",maxWidth:500,margin:"0 auto",lineHeight:1.7}}>Every funder-required document, written specifically for your organisation. First document free.</div></div>
      <div style={S.card}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}><div style={S.fg}><label style={S.lbl}>Organisation name *</label><input style={S.inp} placeholder="e.g. Green Gold Social" value={p.orgName} onChange={e=>setP(x=>({...x,orgName:e.target.value}))}/></div><div style={S.fg}><label style={S.lbl}>Country *</label><input style={S.inp} placeholder="e.g. Zambia" value={p.country} onChange={e=>setP(x=>({...x,country:e.target.value}))}/></div></div>
        <div style={S.fg}><label style={S.lbl}>What does your organisation do?</label><textarea style={{...S.inp,minHeight:86,resize:"vertical",lineHeight:1.6}} placeholder="Describe your work and the communities you serve." value={p.description} onChange={e=>setP(x=>({...x,description:e.target.value}))}/></div>
        <div style={S.fg}><label style={S.lbl}>Who do you serve?</label><input style={S.inp} placeholder="e.g. Smallholder farmers, youth, women, people with disabilities" value={p.beneficiaries} onChange={e=>setP(x=>({...x,beneficiaries:e.target.value}))}/></div>
        <div style={S.fg}><label style={S.lbl}>Focus areas <span style={{color:"#c9a84c",fontSize:12}}>— optional</span></label><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:4}}>{FOCUS_OPTIONS.map(a=><span key={a} style={S.chip(p.focusAreas.includes(a))} onClick={()=>setP(x=>({...x,focusAreas:x.focusAreas.includes(a)?x.focusAreas.filter(f=>f!==a):[...x.focusAreas,a]}))}>{a}</span>)}</div></div>
        <button style={{...S.btn,opacity:valid?1:.6}} onClick={()=>setStage("docs")} disabled={!valid}>Continue to documents →</button>
      </div>
    </div>
  );
  return(
    <div>
      {payModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(10,24,14,.7)",zIndex:600,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
          <div style={{background:"#fff",borderRadius:20,width:"100%",maxWidth:460,boxShadow:"0 32px 80px rgba(10,24,14,.4)",overflow:"hidden"}}>
            <div style={{background:"#1a3a2a",padding:"20px 24px 16px",position:"relative"}}>
              <button onClick={()=>setPayModal(null)} style={{position:"absolute",top:12,right:12,width:28,height:28,borderRadius:"50%",background:"rgba(255,255,255,.12)",border:"none",color:"#f7f3ec",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
              <div style={{fontSize:10,letterSpacing:2,textTransform:"uppercase",color:"#c9a84c",fontWeight:500,marginBottom:6}}>Unlock document</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,color:"#f7f3ec",fontWeight:600,lineHeight:1.3,paddingRight:32}}>{payModal.pack?"Full Document Pack":payModal.doc?.label}</div>
              <div style={{fontSize:12,color:"#8ab49a",fontStyle:"italic",marginTop:5}}>{payModal.pack?`All 20 documents for ${p.orgName}.`:`One complete document for ${p.orgName}.`}</div>
            </div>
            <div style={{padding:"20px 24px"}}>
              <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:16}}>
                {!payModal.pack&&<button style={{border:"1.5px solid #ddd8ce",borderRadius:11,padding:"12px 14px",cursor:"pointer",textAlign:"left",background:"#fdfcfa",width:"100%"}} onClick={()=>window.open(`${STRIPE_DOC_LINK}?client_reference_id=${payModal.doc?.id}`,"_blank")}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:14,fontWeight:600,color:"#1a3a2a"}}>This document only</span><span style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:"#1a3a2a"}}>${DOC_PRICE}</span></div><div style={{fontSize:12,color:"#4a5a4d",fontStyle:"italic"}}>Tailored to your organisation, ready for donors.</div></button>}
                <button style={{border:"1.5px solid #c9a84c",borderRadius:11,padding:"12px 14px",cursor:"pointer",textAlign:"left",background:"#fffdf5",width:"100%",position:"relative"}} onClick={()=>window.open(STRIPE_PACK_LINK,"_blank")}>
                  <div style={{position:"absolute",top:-9,left:12,fontSize:10,background:"#c9a84c",color:"#fff",padding:"2px 9px",borderRadius:100,fontWeight:600}}>Best value</div>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:14,fontWeight:600,color:"#1a3a2a"}}>Full Pack — all 20 docs</span><span style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:"#1a3a2a"}}>${PACK_PRICE}</span></div>
                  <div style={{fontSize:12,color:"#4a5a4d",fontStyle:"italic"}}>Save ${DOC_PRICE*20-PACK_PRICE} vs. buying individually.</div>
                </button>
              </div>
              <button onClick={()=>window.open(payModal.pack?STRIPE_PACK_LINK:`${STRIPE_DOC_LINK}?client_reference_id=${payModal.doc?.id}`,"_blank")} style={{width:"100%",padding:13,background:"#635bff",color:"#fff",border:"none",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",marginBottom:10}}>💳 Pay securely with Stripe</button>
              <div style={{textAlign:"center",fontSize:11,color:"#bbb",margin:"10px 0",position:"relative"}}><span style={{background:"#fff",padding:"0 8px",position:"relative",zIndex:1}}>or</span><div style={{position:"absolute",top:"50%",left:0,right:0,height:1,background:"#eee"}}/></div>
              <button onClick={()=>payModal.pack?(setPackUnlocked(true),setPayModal(null)):unlockDoc(payModal.doc?.id)} style={{width:"100%",padding:10,background:"transparent",border:"1.5px solid #ddd8ce",borderRadius:8,fontSize:12.5,color:"#7a8a7d",cursor:"pointer"}}>▶ Preview in demo mode (no payment)</button>
              <div style={{fontSize:11,color:"#aaa",textAlign:"center",marginTop:8,fontStyle:"italic"}}>Demo mode is for testing. Add real Stripe links before going live.</div>
            </div>
          </div>
        </div>
      )}
      {viewDoc&&genDocs[viewDoc]&&(
        <div style={{position:"fixed",inset:0,background:"rgba(10,24,14,.7)",zIndex:600,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
          <div style={{background:"#fff",borderRadius:16,width:"100%",maxWidth:720,maxHeight:"88vh",display:"flex",flexDirection:"column",boxShadow:"0 24px 80px rgba(10,24,14,.35)"}}>
            <div style={{padding:"18px 24px",borderBottom:"1.5px solid #f0ece4",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexShrink:0}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:"#1a3a2a",fontWeight:600}}>{STANDARD_DOCS.find(d=>d.id===viewDoc)?.label}</div>
              <button onClick={()=>setViewDoc(null)} style={{width:28,height:28,borderRadius:"50%",border:"1.5px solid #ddd8ce",background:"none",cursor:"pointer",fontSize:14,color:"#7a8a7d",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>✕</button>
            </div>
            <div style={{padding:"24px",overflowY:"auto",flex:1}}><div style={{fontSize:13.5,lineHeight:1.75,color:"#2a3a2d",fontFamily:"Georgia,serif",whiteSpace:"pre-wrap"}}>{genDocs[viewDoc]}</div></div>
            <div style={{padding:"14px 24px",borderTop:"1.5px solid #f0ece4",display:"flex",justifyContent:"flex-end",flexShrink:0}}>
              <button style={{padding:"9px 20px",background:"#1a3a2a",color:"#f7f3ec",border:"none",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer"}} onClick={()=>{const blob=new Blob([genDocs[viewDoc]],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${p.orgName.replace(/\s+/g,"_")}_${viewDoc}.txt`;a.click();}}>Download .txt</button>
            </div>
          </div>
        </div>
      )}
      <BackBtn onClick={onBack}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:22,color:"#1a3a2a",fontWeight:700}}>Document Pack — <span style={{color:"#2d7a4f"}}>{p.orgName}</span></div><div style={{fontSize:13,color:"#7a8a7d",marginTop:3,fontStyle:"italic"}}>{p.country}{p.focusAreas.length?` · ${p.focusAreas.slice(0,2).join(", ")}`:""}  {Object.keys(genDocs).length>0?`· ${Object.keys(genDocs).length} generated`:""}</div></div>
        <button onClick={()=>setStage("form")} style={{padding:"8px 16px",background:"transparent",border:"1.5px solid #1a3a2a",borderRadius:8,fontSize:13,cursor:"pointer"}}>Edit details</button>
      </div>
      {!packUnlocked&&(
        <div style={{borderRadius:14,overflow:"hidden",marginBottom:20,boxShadow:"0 4px 20px rgba(26,58,42,.1)"}}>
          <div style={{background:"#1a3a2a",padding:"16px 24px"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:16,color:"#f7f3ec",fontWeight:600}}>Document pricing</div><div style={{fontSize:12.5,color:"#8ab49a",fontStyle:"italic",marginTop:3}}>First document free. Pay only for what you need.</div></div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",background:"#fff"}}>
            <div style={{padding:"16px 18px",borderRight:"1px solid #f0ece4"}}><div style={{fontSize:10,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,color:"#7a8a7d",marginBottom:5}}>First document</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"#1a3a2a",lineHeight:1,marginBottom:5}}>Free</div><div style={{fontSize:12,color:"#4a5a4d",fontStyle:"italic",lineHeight:1.5}}>{freeUsed?"Used ✓":"Generate your first document at no cost."}</div></div>
            <div style={{padding:"16px 18px",borderRight:"1px solid #f0ece4"}}><div style={{fontSize:10,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,color:"#7a8a7d",marginBottom:5}}>Single document</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"#1a3a2a",lineHeight:1,marginBottom:5}}>${DOC_PRICE} <span style={{fontSize:13,fontWeight:400,color:"#7a8a7d"}}>each</span></div><div style={{fontSize:12,color:"#4a5a4d",fontStyle:"italic",lineHeight:1.5}}>Any additional document, tailored to your org.</div></div>
            <div style={{padding:"16px 18px",background:"#fffdf5",borderTop:"3px solid #c9a84c"}}><div style={{fontSize:10,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,color:"#7a8a7d",marginBottom:5}}>Full pack — all 20</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"#1a3a2a",lineHeight:1,marginBottom:5}}>${PACK_PRICE} <span style={{fontSize:13,fontWeight:400,color:"#7a8a7d"}}>once</span></div><div style={{fontSize:12,color:"#4a5a4d",fontStyle:"italic",lineHeight:1.5,marginBottom:10}}>Save ${DOC_PRICE*20-PACK_PRICE} vs. individually.</div><button onClick={()=>setPayModal({pack:true})} style={{width:"100%",padding:"8px 12px",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer",background:"#c9a84c",color:"#fff",border:"none"}}>Unlock full pack →</button></div>
          </div>
        </div>
      )}
      {packUnlocked&&<div style={{background:"linear-gradient(135deg,#1a3a2a,#2d5a40)",borderRadius:12,padding:"13px 18px",marginBottom:16,display:"flex",alignItems:"center",gap:12,color:"#c5d8c9",fontSize:13.5}}><span style={{fontSize:20}}>🔓</span><div><strong style={{color:"#f7f3ec"}}>Full pack unlocked.</strong> All 20 documents ready to generate for {p.orgName}.</div></div>}
      {Object.keys(CAT_COLORS).map(cat=>{const docs=STANDARD_DOCS.filter(d=>d.cat===cat);const cs=CAT_COLORS[cat];return(<div key={cat}><div style={{fontSize:10.5,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,color:"#7a8a7d",margin:"18px 0 7px"}}>{cat}</div>{docs.map(doc=>{const done=!!genDocs[doc.id];const isGen=genDoc===doc.id;const unlocked=isUnlocked(doc.id);const isFree=!freeUsed;return(<div key={doc.id} style={{background:"#fff",borderRadius:10,padding:"14px 18px",marginBottom:7,boxShadow:"0 1px 8px rgba(26,58,42,.06)",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,borderLeft:`3px solid ${done?"#2d7a4f":"transparent"}`,flexWrap:"wrap"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,flex:1,flexWrap:"wrap"}}><span style={{fontSize:10,padding:"3px 9px",borderRadius:100,fontWeight:600,background:cs.bg,color:cs.color,whiteSpace:"nowrap",flexShrink:0}}>{cat}</span><div style={{fontSize:13.5,fontWeight:500,color:"#1c2b1e"}}>{doc.label}</div>{isFree&&!done&&<span style={{fontSize:10.5,color:"#2d7a4f",fontWeight:600,background:"#e8f4ed",padding:"2px 8px",borderRadius:100}}>Free</span>}{!unlocked&&!isFree&&!done&&<span style={{fontSize:10.5,color:"#c9a84c",fontWeight:600}}>🔒 ${DOC_PRICE}</span>}</div>
      <div style={{display:"flex",gap:7,alignItems:"center",flexShrink:0}}>{done&&<><span style={{color:"#2d7a4f",fontSize:15}}>✓</span><button style={{padding:"6px 12px",borderRadius:7,fontSize:12,cursor:"pointer",background:"transparent",color:"#2d7a4f",border:"1.5px solid #2d7a4f"}} onClick={()=>setViewDoc(doc.id)}>View</button><button style={{padding:"6px 12px",borderRadius:7,fontSize:12,cursor:"pointer",background:"transparent",color:"#2d7a4f",border:"1.5px solid #2d7a4f"}} onClick={()=>request(doc)} disabled={!!genDoc}>Redo</button></>}{!done&&<button style={{padding:"7px 14px",background:"#1a3a2a",color:"#f7f3ec",border:"none",borderRadius:8,fontSize:12.5,fontWeight:500,cursor:genDoc?"not-allowed":"pointer",opacity:genDoc?.6:1}} onClick={()=>request(doc)} disabled={!!genDoc}>{isGen?"Writing…":(unlocked||isFree)?"Generate →":`Unlock $${DOC_PRICE} →`}</button>}</div>
    </div>);})}</div>);});}
};

// ─── REGISTRATION GUIDE ───────────────────────────────────────────────────────
const RegistrationGuide=({onBack})=>{
  const[stage,setStage]=useState("form");
  const[result,setResult]=useState(null);
  const[logs,setLogs]=useState([]);
  const[p,setP]=useState({orgName:"",country:"",focusAreas:[]});
  const valid=p.orgName.trim()&&p.country.trim();
  const LOGS=["Searching registration requirements…","Finding the government body…","Checking required documents…","Reviewing legal frameworks…","Confirming costs and timelines…","Compiling your guide…"];
  useEffect(()=>{if(stage!=="loading")return;setLogs([]);let i=0;const t=setInterval(()=>{if(i<LOGS.length)setLogs(l=>[...l,LOGS[i++]]);else clearInterval(t)},1300);return()=>clearInterval(t)},[stage]);
  const run=async()=>{setStage("loading");try{const txt=await callClaude(`NGO law expert. Search web for CURRENT requirements to register an NGO in ${p.country}.
Org: ${p.orgName} | Focus: ${p.focusAreas.join(", ")||"general development"}
Return ONLY raw JSON (no markdown):
{"country":"","overview":"2-3 sentences","registration_types":[{"type":"","best_for":"","recommended":false}],"registering_body":{"name":"","website":"https://...","department":""},"steps":[{"step_number":1,"title":"","description":"","documents_needed":[""],"estimated_time":"","cost":""}],"total_timeline":"","total_cost_estimate":"","key_requirements":[""],"common_pitfalls":[""],"post_registration":[""],"tips":[""],"useful_links":[{"label":"","url":"https://..."}]}`,true);
setResult(parseJSON(txt,null));setStage("results");}catch(e){console.error(e);setStage("form");}};
  if(stage==="loading")return<><BackBtn onClick={onBack}/><Loader title={`Finding registration steps for ${p.country}…`} sub="Searching current legal requirements and government sources." logs={logs}/></>;
  if(stage==="results"&&result)return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:22,color:"#1a3a2a",fontWeight:700}}>Registration Guide — <span style={{color:"#553c9a"}}>{result.country||p.country}</span></div><div style={{fontSize:13,color:"#7a8a7d",marginTop:3,fontStyle:"italic"}}>For {p.orgName}</div></div>
        <button onClick={()=>{setStage("form");setResult(null);}} style={{padding:"8px 16px",background:"transparent",border:"1.5px solid #1a3a2a",borderRadius:8,fontSize:13,cursor:"pointer"}}>New search</button>
      </div>
      <div style={{background:"linear-gradient(135deg,#1a3a2a,#2d5a40)",borderRadius:14,padding:"24px 28px",marginBottom:18,color:"#f7f3ec"}}>
        <div style={{fontSize:10.5,letterSpacing:2,textTransform:"uppercase",color:"#c9a84c",fontWeight:500,marginBottom:8}}>Registration Guide</div>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,marginBottom:8,lineHeight:1.3}}>How to register {p.orgName} in {result.country||p.country}</div>
        <div style={{fontSize:13,color:"#c5d8c9",lineHeight:1.7,fontStyle:"italic"}}>{result.overview}</div>
        <div style={{display:"flex",gap:10,marginTop:14,flexWrap:"wrap"}}>
          {result.total_timeline&&<span style={{background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.15)",borderRadius:100,padding:"5px 13px",fontSize:12,display:"flex",alignItems:"center",gap:6}}>⏱ <strong style={{color:"#c9a84c"}}>{result.total_timeline}</strong></span>}
          {result.total_cost_estimate&&<span style={{background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.15)",borderRadius:100,padding:"5px 13px",fontSize:12,display:"flex",alignItems:"center",gap:6}}>💰 <strong style={{color:"#c9a84c"}}>{result.total_cost_estimate}</strong></span>}
          {result.registering_body?.name&&<span style={{background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.15)",borderRadius:100,padding:"5px 13px",fontSize:12}}>🏛 {result.registering_body.name}</span>}
        </div>
      </div>
      {result.registration_types?.length>0&&<div style={{marginBottom:18}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:600,color:"#1a3a2a",marginBottom:12,paddingBottom:8,borderBottom:"1.5px solid #e8e2d8"}}>Choose your registration type</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12}}>{result.registration_types.map((rt,i)=><div key={i} style={{background:"#fff",borderRadius:12,padding:"14px 16px",boxShadow:"0 2px 10px rgba(26,58,42,.07)",border:`1.5px solid ${rt.recommended?"#c9a84c":"transparent"}`,background:rt.recommended?"#fffdf5":"#fff"}}>{rt.recommended&&<div style={{fontSize:10,padding:"2px 8px",background:"#c9a84c",color:"#fff",borderRadius:100,fontWeight:600,marginBottom:6,display:"inline-block"}}>✓ Recommended</div>}<div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:600,color:"#1a3a2a",marginBottom:5}}>{rt.type}</div><div style={{fontSize:12.5,color:"#4a5a4d",lineHeight:1.5,fontStyle:"italic"}}>{rt.best_for}</div></div>)}</div></div>}
      {result.steps?.length>0&&<div style={{background:"#fff",borderRadius:14,padding:"22px 26px",marginBottom:16,boxShadow:"0 2px 14px rgba(26,58,42,.07)"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:600,color:"#1a3a2a",marginBottom:16,paddingBottom:8,borderBottom:"1.5px solid #e8e2d8"}}>Step-by-step process</div>{result.steps.map((s,i)=><div key={i}><div style={{display:"flex",gap:14,marginBottom:16,alignItems:"flex-start"}}><div style={{width:30,height:30,borderRadius:"50%",background:"#1a3a2a",color:"#f7f3ec",fontFamily:"'Playfair Display',serif",fontSize:13,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>{s.step_number||i+1}</div><div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:"#1a3a2a",marginBottom:4}}>{s.title}</div><div style={{fontSize:13,color:"#4a5a4d",lineHeight:1.65,fontStyle:"italic",marginBottom:8}}>{s.description}</div><div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:8}}>{s.estimated_time&&<span style={{fontSize:11,padding:"3px 10px",borderRadius:100,background:"#e8eef8",color:"#2c5282",fontWeight:500}}>⏱ {s.estimated_time}</span>}{s.cost&&<span style={{fontSize:11,padding:"3px 10px",borderRadius:100,background:"#fef5e4",color:"#92600a",fontWeight:500}}>💰 {s.cost}</span>}</div>{s.documents_needed?.filter(Boolean).length>0&&<div><div style={{fontSize:10.5,letterSpacing:1,textTransform:"uppercase",color:"#7a8a7d",fontWeight:600,marginBottom:4}}>Documents needed</div>{s.documents_needed.filter(Boolean).map((d,j)=><div key={j} style={{fontSize:12.5,color:"#3a4a3d",padding:"2px 0",fontStyle:"italic"}}>📄 {d}</div>)}</div>}</div></div>{i<result.steps.length-1&&<div style={{width:2,background:"#e8e2d8",height:14,margin:"0 0 2px 14px"}}/>}</div>)}</div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        {result.key_requirements?.length>0&&<div style={{background:"#fff",borderRadius:12,padding:"18px 20px",boxShadow:"0 2px 10px rgba(26,58,42,.07)"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:600,color:"#1a3a2a",marginBottom:12,paddingBottom:8,borderBottom:"1.5px solid #e8e2d8"}}>Key requirements</div>{result.key_requirements.map((r,i)=><div key={i} style={{fontSize:13,color:"#3a4a3d",padding:"5px 0",display:"flex",gap:9,lineHeight:1.55,fontStyle:"italic",borderBottom:"1px solid #f5f2ec"}}><span style={{width:7,height:7,borderRadius:"50%",background:"#2d7a4f",flexShrink:0,marginTop:5,display:"inline-block"}}/>{r}</div>)}</div>}
        {result.common_pitfalls?.length>0&&<div style={{background:"#fff",borderRadius:12,padding:"18px 20px",boxShadow:"0 2px 10px rgba(26,58,42,.07)"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:600,color:"#1a3a2a",marginBottom:12,paddingBottom:8,borderBottom:"1.5px solid #e8e2d8"}}>Common pitfalls</div>{result.common_pitfalls.map((r,i)=><div key={i} style={{fontSize:13,color:"#3a4a3d",padding:"5px 0",display:"flex",gap:9,lineHeight:1.55,fontStyle:"italic",borderBottom:"1px solid #f5f2ec"}}><span style={{width:7,height:7,borderRadius:"50%",background:"#c9a84c",flexShrink:0,marginTop:5,display:"inline-block"}}/>{r}</div>)}</div>}
      </div>
      {(result.registering_body?.website||result.useful_links?.length>0)&&<div style={{background:"#fff",borderRadius:12,padding:"18px 20px",boxShadow:"0 2px 10px rgba(26,58,42,.07)"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:600,color:"#1a3a2a",marginBottom:12,paddingBottom:8,borderBottom:"1.5px solid #e8e2d8"}}>Useful links</div>{result.registering_body?.website&&<a href={result.registering_body.website} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 13px",background:"#f7f3ec",border:"1.5px solid #ddd8ce",borderRadius:8,fontSize:12.5,color:"#1a3a2a",textDecoration:"none",fontWeight:500,margin:"4px 6px 4px 0"}}>🏛 {result.registering_body.name} →</a>}{(result.useful_links||[]).map((l,i)=><a key={i} href={l.url} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 13px",background:"#f7f3ec",border:"1.5px solid #ddd8ce",borderRadius:8,fontSize:12.5,color:"#1a3a2a",textDecoration:"none",fontWeight:500,margin:"4px 6px 4px 0"}}>🔗 {l.label} →</a>)}</div>}
    </div>
  );
  return(
    <div>
      <BackBtn onClick={onBack}/>
      <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:40,marginBottom:12}}>🗺️</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"#1a3a2a",marginBottom:8}}>Registration Guide</div><div style={{fontSize:14,color:"#4a5a4d",fontStyle:"italic",maxWidth:500,margin:"0 auto",lineHeight:1.7}}>We'll find the exact steps, documents, costs, and government bodies for NGO registration in your country.</div></div>
      <div style={S.card}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}><div style={S.fg}><label style={S.lbl}>Organisation name *</label><input style={S.inp} placeholder="e.g. Green Gold Social" value={p.orgName} onChange={e=>setP(x=>({...x,orgName:e.target.value}))}/></div><div style={S.fg}><label style={S.lbl}>Country *</label><input style={S.inp} placeholder="e.g. Zambia" value={p.country} onChange={e=>setP(x=>({...x,country:e.target.value}))}/></div></div>
        <div style={S.fg}><label style={S.lbl}>Focus areas <span style={{color:"#7a8a7d",fontSize:12}}>— optional, helps tailor the guide</span></label><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:4}}>{FOCUS_OPTIONS.map(a=><span key={a} style={S.chip(p.focusAreas.includes(a))} onClick={()=>setP(x=>({...x,focusAreas:x.focusAreas.includes(a)?x.focusAreas.filter(f=>f!==a):[...x.focusAreas,a]}))}>{a}</span>)}</div></div>
        <button style={{...S.btn,opacity:valid?1:.6}} onClick={run} disabled={!valid}>Get my registration guide →</button>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function FundMe(){
  const[active,setActive]=useState(null);
  const SERVICES=[
    {id:"funders",icon:"🔍",title:"Find Funders",tagline:"Match to active grants worldwide",desc:"We search global funder databases in real time and return the grants you're actually eligible for — with match scores and direct links.",cta:"Find my funders",free:true},
    {id:"compliance",icon:"✅",title:"Compliance Audit",tagline:"See exactly where you stand with donors",desc:"We assess your organisation across seven compliance areas and tell you precisely what needs fixing before you approach funders.",cta:"Audit my organisation",free:true},
    {id:"documents",icon:"📄",title:"Build Documents",tagline:"Generate every policy you need",desc:"Choose from 20 funder-required documents. Claude writes each one in full — tailored to your organisation, ready for donor review.",cta:"Generate documents",free:false,badge:`First doc free · then $${DOC_PRICE}`},
    {id:"registration",icon:"🗺️",title:"Registration Guide",tagline:"Get legally registered in your country",desc:"We find the exact steps, required documents, costs, and government bodies for NGO registration where you operate — searched in real time.",cta:"Get registration guide",free:true},
  ];
  return(
    <div style={{minHeight:"100vh",background:"#f7f3ec",fontFamily:"system-ui,-apple-system,sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(26,58,42,.4)}50%{box-shadow:0 0 0 14px rgba(26,58,42,0)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
        * { box-sizing: border-box; }
        input, select, textarea, button { box-sizing: border-box; }
      `}</style>

      {/* Header */}
      <div style={{background:"#1a3a2a",padding:"15px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:200}}>
        <div onClick={()=>setActive(null)} style={{fontFamily:"'Playfair Display',serif",fontSize:21,fontWeight:700,color:"#f7f3ec",cursor:"pointer"}}>Fund<span style={{color:"#c9a84c"}}>Me</span></div>
        <a href={CALENDLY_LINK} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:8,padding:"8px 16px",background:"transparent",border:"1.5px solid rgba(201,168,76,.5)",borderRadius:100,fontSize:12.5,fontWeight:500,color:"#c9a84c",textDecoration:"none"}}>
          <span style={{width:7,height:7,borderRadius:"50%",background:"#c9a84c",animation:"blink .9s ease-in-out infinite",display:"inline-block"}}/>
          Book a strategy session · ${CONSULT_PRICE}
        </a>
      </div>

      {/* Home */}
      {!active&&(
        <>
          <div style={{background:"#1a3a2a",padding:"64px 32px 80px",textAlign:"center",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-60,left:-60,width:300,height:300,background:"radial-gradient(circle,rgba(201,168,76,.12) 0%,transparent 70%)",pointerEvents:"none"}}/>
            <div style={{position:"absolute",bottom:-80,right:-40,width:400,height:400,background:"radial-gradient(circle,rgba(45,122,79,.16) 0%,transparent 70%)",pointerEvents:"none"}}/>
            <div style={{fontSize:11,letterSpacing:2.5,textTransform:"uppercase",color:"#c9a84c",fontWeight:500,marginBottom:13,position:"relative",zIndex:1}}>AI-powered · Real-time · Built for NGOs</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(34px,5vw,54px)",fontWeight:700,color:"#f7f3ec",lineHeight:1.1,marginBottom:16,position:"relative",zIndex:1}}>Everything your NGO needs<br/>to <span style={{color:"#c9a84c"}}>get funded</span></h1>
            <p style={{fontSize:15,color:"#8ab49a",maxWidth:500,margin:"0 auto",lineHeight:1.75,fontStyle:"italic",position:"relative",zIndex:1}}>Choose a service. Each one runs its own focused search — no waiting for things you don't need.</p>
          </div>

          <div style={{maxWidth:960,margin:"-32px auto 0",padding:"0 20px 80px",display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14,position:"relative",zIndex:10}}>
            {SERVICES.map(svc=>(
              <div key={svc.id} onClick={()=>setActive(svc.id)} style={{background:"#fff",borderRadius:16,padding:"26px 24px 22px",boxShadow:"0 4px 22px rgba(26,58,42,.09)",border:"1.5px solid transparent",cursor:"pointer",display:"flex",flexDirection:"column",transition:"transform .2s, box-shadow .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 8px 30px rgba(26,58,42,.14)";}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 4px 22px rgba(26,58,42,.09)";}}>
                <span style={{fontSize:32,marginBottom:12,display:"block"}}>{svc.icon}</span>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:19,fontWeight:700,color:"#1a3a2a",marginBottom:5}}>{svc.title}</div>
                <div style={{fontSize:12.5,fontWeight:500,color:"#2d7a4f",marginBottom:9}}>{svc.tagline}</div>
                <div style={{fontSize:13,color:"#4a5a4d",lineHeight:1.65,fontStyle:"italic",flex:1}}>{svc.desc}</div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:16,paddingTop:14,borderTop:"1px solid #f0ece4"}}>
                  <span style={{fontSize:13,fontWeight:600,color:"#1a3a2a"}}>{svc.cta}</span>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {svc.badge?<span style={{fontSize:10.5,padding:"3px 10px",borderRadius:100,fontWeight:600,background:"#fef5e4",color:"#92600a"}}>{svc.badge}</span>:<span style={{fontSize:10.5,padding:"3px 10px",borderRadius:100,fontWeight:600,background:"#e8f4ed",color:"#2d7a4f"}}>Free</span>}
                    <span style={{fontSize:16,color:"#9ab5a0"}}>→</span>
                  </div>
                </div>
              </div>
            ))}

            {/* Consultancy — full width */}
            <div onClick={()=>window.open(CALENDLY_LINK,"_blank")} style={{gridColumn:"span 2",background:"linear-gradient(135deg,#1a3a2a,#2d5a40)",borderRadius:16,padding:"24px 28px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",gap:20,flexWrap:"wrap",boxShadow:"0 4px 22px rgba(26,58,42,.15)"}}>
              <div><span style={{fontSize:28,display:"block",marginBottom:8}}>📅</span><div style={{fontFamily:"'Playfair Display',serif",fontSize:19,fontWeight:700,color:"#f7f3ec",marginBottom:5}}>Book a Grant Readiness Session</div><div style={{fontSize:13,color:"#c5d8c9",lineHeight:1.6,fontStyle:"italic",maxWidth:500}}>Work directly with a funding expert to review your audit, prioritise your documents, and build a funding strategy. 30 minutes via Zoom.</div></div>
              <div style={{textAlign:"center",flexShrink:0}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:"#c9a84c",fontWeight:700,marginBottom:10}}>${CONSULT_PRICE} <span style={{fontSize:13,fontWeight:400,color:"#8ab49a"}}>/ 30 min</span></div><div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"11px 22px",background:"#c9a84c",color:"#1a3a2a",borderRadius:10,fontSize:14,fontWeight:600}}>Book via Calendly →</div></div>
            </div>
          </div>
        </>
      )}

      {/* Active flow */}
      {active&&(
        <div style={{maxWidth:820,margin:"0 auto",padding:"28px 20px 80px"}}>
          {active==="funders"      &&<FindFunders       onBack={()=>setActive(null)}/>}
          {active==="compliance"   &&<ComplianceAudit   onBack={()=>setActive(null)}/>}
          {active==="documents"    &&<BuildDocuments     onBack={()=>setActive(null)}/>}
          {active==="registration" &&<RegistrationGuide  onBack={()=>setActive(null)}/>}
        </div>
      )}

      {/* Footer */}
      <div style={{background:"#1a3a2a",padding:"24px 32px",textAlign:"center"}}>
        <div style={{fontSize:12,color:"#4a7a5a",lineHeight:1.9}}>
          FundMe uses AI-powered web search to surface funding opportunities in real time.<br/>
          Verify eligibility and deadlines directly with funders. Documents are AI-drafted — review with a legal advisor before submission.<br/><br/>
          Built for the NGO community · Powered by Claude
        </div>
      </div>
    </div>
  );
}
