import { useState, useRef, useCallback } from "react";

const SECTIONS = ["summary","skills","experience","education","projects","certifications"];
const SECTION_LABELS = { summary:"Summary", skills:"Skills", experience:"Experience", education:"Education", projects:"Projects", certifications:"Certifications" };
const LOADING_STEPS = ["Analyzing job description…","Extracting ATS keywords…","Tailoring your resume…","Polishing language…","Almost ready…"];

// ─── 50 CURATED STYLES ───────────────────────────────────────────────────────
// Each style defines: font stack, accent color, name color, bg color, section title style,
// skill pill style, bullet style, layout variant, decorative elements
const STYLES = [
  // CORPORATE
  { id:"executive",      cat:"Corporate",  name:"Executive",       accent:"#1a3a5c", nameFont:"Georgia,serif",       nameColor:"#0d1f33", bodyFont:"'Arial',sans-serif",     bg:"#fff",    sectionStyle:"border-bottom:2px solid #1a3a5c", skillBg:"#e8eef5", skillColor:"#1a3a5c", nameSize:28, summaryItalic:false },
  { id:"boardroom",      cat:"Corporate",  name:"Boardroom",       accent:"#2c2c2c", nameFont:"'Times New Roman',serif", nameColor:"#1a1a1a", bodyFont:"Georgia,serif",       bg:"#fafafa", sectionStyle:"border-bottom:1px solid #888;text-transform:uppercase;letter-spacing:2px", skillBg:"#f0f0f0", skillColor:"#333", nameSize:30, summaryItalic:false },
  { id:"wallstreet",     cat:"Corporate",  name:"Wall Street",     accent:"#8B0000", nameFont:"Georgia,serif",       nameColor:"#1a1a1a", bodyFont:"'Arial',sans-serif",     bg:"#fff",    sectionStyle:"border-left:4px solid #8B0000;padding-left:10px", skillBg:"#fff0f0", skillColor:"#8B0000", nameSize:32, summaryItalic:false },
  { id:"consulting",     cat:"Corporate",  name:"Consulting",      accent:"#00538C", nameFont:"'Palatino',serif",    nameColor:"#00538C", bodyFont:"'Georgia',serif",        bg:"#fff",    sectionStyle:"background:#00538C;color:#fff;padding:3px 8px;border-radius:3px", skillBg:"#e6f2fa", skillColor:"#00538C", nameSize:30, summaryItalic:true },
  { id:"finance",        cat:"Corporate",  name:"Finance",         accent:"#1B4332", nameFont:"'Cambria',serif",     nameColor:"#1B4332", bodyFont:"'Georgia',serif",        bg:"#fff",    sectionStyle:"border-bottom:2px solid #1B4332", skillBg:"#d8f3dc", skillColor:"#1B4332", nameSize:29, summaryItalic:false },
  { id:"legal",          cat:"Corporate",  name:"Legal",           accent:"#4a4a2a", nameFont:"'Book Antiqua',serif",nameColor:"#2a2a0a", bodyFont:"'Georgia',serif",        bg:"#fffef5", sectionStyle:"border-bottom:1px solid #4a4a2a", skillBg:"#f5f5e0", skillColor:"#4a4a2a", nameSize:28, summaryItalic:true },

  // TECH
  { id:"silicon",        cat:"Tech",       name:"Silicon",         accent:"#6366f1", nameFont:"'Courier New',monospace", nameColor:"#312e81", bodyFont:"'Arial',sans-serif", bg:"#fff",    sectionStyle:"border-bottom:2px solid #6366f1", skillBg:"#ede9fe", skillColor:"#4c1d95", nameSize:30, summaryItalic:false },
  { id:"terminal",       cat:"Tech",       name:"Terminal",        accent:"#00ff41", nameFont:"'Courier New',monospace", nameColor:"#00ff41", bodyFont:"'Courier New',monospace", bg:"#0d0d0d", sectionStyle:"color:#00ff41;border-bottom:1px solid #00ff41", skillBg:"#0a2a0a", skillColor:"#00ff41", nameSize:26, summaryItalic:false, dark:true },
  { id:"github",         cat:"Tech",       name:"GitHub",          accent:"#24292e", nameFont:"'-apple-system',sans-serif", nameColor:"#24292e", bodyFont:"'-apple-system',sans-serif", bg:"#fff", sectionStyle:"border-bottom:1px solid #e1e4e8", skillBg:"#f1f8ff", skillColor:"#0366d6", nameSize:28, summaryItalic:false },
  { id:"hackathon",      cat:"Tech",       name:"Hackathon",       accent:"#ff6b35", nameFont:"'Courier New',monospace", nameColor:"#1a1a2e", bodyFont:"'Arial',sans-serif", bg:"#f8f9fa", sectionStyle:"border-left:3px solid #ff6b35;padding-left:8px", skillBg:"#fff2ee", skillColor:"#ff6b35", nameSize:28, summaryItalic:false },
  { id:"startup",        cat:"Tech",       name:"Startup",         accent:"#7c3aed", nameFont:"'Arial Black',sans-serif", nameColor:"#3b0764", bodyFont:"'Arial',sans-serif", bg:"#fff",   sectionStyle:"background:linear-gradient(90deg,#7c3aed22,transparent);padding:4px 8px", skillBg:"#f3f0ff", skillColor:"#7c3aed", nameSize:32, summaryItalic:false },
  { id:"devops",         cat:"Tech",       name:"DevOps",          accent:"#0ea5e9", nameFont:"'Courier New',monospace", nameColor:"#0c4a6e", bodyFont:"'Arial',sans-serif", bg:"#f0f9ff", sectionStyle:"border-bottom:2px solid #0ea5e9", skillBg:"#e0f2fe", skillColor:"#0369a1", nameSize:28, summaryItalic:false },
  { id:"datatech",       cat:"Tech",       name:"Data Science",    accent:"#f59e0b", nameFont:"'Georgia',serif",      nameColor:"#1a1a1a", bodyFont:"'Arial',sans-serif",    bg:"#fff",    sectionStyle:"border-bottom:2px dashed #f59e0b", skillBg:"#fef3c7", skillColor:"#92400e", nameSize:28, summaryItalic:false },
  { id:"cyber",          cat:"Tech",       name:"Cybersecurity",   accent:"#10b981", nameFont:"'Courier New',monospace", nameColor:"#064e3b", bodyFont:"'Courier New',monospace", bg:"#f0fdf4", sectionStyle:"border-left:3px solid #10b981;padding-left:8px", skillBg:"#d1fae5", skillColor:"#065f46", nameSize:26, summaryItalic:false },

  // CREATIVE
  { id:"portfolio",      cat:"Creative",   name:"Portfolio",       accent:"#ec4899", nameFont:"'Georgia',serif",     nameColor:"#831843", bodyFont:"'Arial',sans-serif",     bg:"#fff",    sectionStyle:"border-bottom:3px solid #ec4899", skillBg:"#fce7f3", skillColor:"#9d174d", nameSize:34, summaryItalic:true },
  { id:"agency",         cat:"Creative",   name:"Agency",          accent:"#f97316", nameFont:"'Arial Black',sans-serif", nameColor:"#431407", bodyFont:"'Arial',sans-serif", bg:"#fff",   sectionStyle:"border-left:5px solid #f97316;padding-left:10px", skillBg:"#ffedd5", skillColor:"#9a3412", nameSize:30, summaryItalic:false },
  { id:"designer",       cat:"Creative",   name:"Designer",        accent:"#a855f7", nameFont:"'Georgia',serif",     nameColor:"#581c87", bodyFont:"'Arial',sans-serif",     bg:"#faf5ff", sectionStyle:"border-bottom:2px dotted #a855f7", skillBg:"#f3e8ff", skillColor:"#7e22ce", nameSize:30, summaryItalic:true },
  { id:"branding",       cat:"Creative",   name:"Branding",        accent:"#dc2626", nameFont:"'Arial Black',sans-serif", nameColor:"#7f1d1d", bodyFont:"'Georgia',serif",   bg:"#fff",    sectionStyle:"border-bottom:4px double #dc2626", skillBg:"#fee2e2", skillColor:"#991b1b", nameSize:32, summaryItalic:false },
  { id:"motion",         cat:"Creative",   name:"Motion",          accent:"#0891b2", nameFont:"'Courier New',monospace", nameColor:"#164e63", bodyFont:"'Arial',sans-serif", bg:"#f0fdff", sectionStyle:"border-bottom:2px solid #0891b2", skillBg:"#cffafe", skillColor:"#155e75", nameSize:28, summaryItalic:false },
  { id:"editorial",      cat:"Creative",   name:"Editorial",       accent:"#334155", nameFont:"'Times New Roman',serif", nameColor:"#0f172a", bodyFont:"'Times New Roman',serif", bg:"#fffef7", sectionStyle:"border-top:1px solid #334155;padding-top:6px", skillBg:"#f8fafc", skillColor:"#334155", nameSize:36, summaryItalic:true },

  // MINIMAL
  { id:"zen",            cat:"Minimal",    name:"Zen",             accent:"#9ca3af", nameFont:"'Georgia',serif",     nameColor:"#111827", bodyFont:"'Georgia',serif",        bg:"#fff",    sectionStyle:"border-bottom:1px solid #e5e7eb", skillBg:"#f9fafb", skillColor:"#6b7280", nameSize:28, summaryItalic:true },
  { id:"swiss",          cat:"Minimal",    name:"Swiss",           accent:"#111827", nameFont:"'Helvetica',sans-serif", nameColor:"#111827", bodyFont:"'Helvetica',sans-serif", bg:"#fff",  sectionStyle:"border-bottom:2px solid #111827", skillBg:"#f3f4f6", skillColor:"#374151", nameSize:30, summaryItalic:false },
  { id:"japanese",       cat:"Minimal",    name:"Japanese",        accent:"#dc2626", nameFont:"'Georgia',serif",     nameColor:"#1a1a1a", bodyFont:"'Arial',sans-serif",     bg:"#fafafa", sectionStyle:"border-left:3px solid #dc2626;padding-left:10px", skillBg:"#f9fafb", skillColor:"#6b7280", nameSize:28, summaryItalic:false },
  { id:"nordic",         cat:"Minimal",    name:"Nordic",          accent:"#6b7280", nameFont:"'Arial',sans-serif",  nameColor:"#111827", bodyFont:"'Arial',sans-serif",     bg:"#f9fafb", sectionStyle:"border-bottom:1px solid #d1d5db", skillBg:"#f3f4f6", skillColor:"#374151", nameSize:26, summaryItalic:false },
  { id:"muji",           cat:"Minimal",    name:"Muji",            accent:"#b45309", nameFont:"'Georgia',serif",     nameColor:"#1c1917", bodyFont:"'Georgia',serif",        bg:"#fafaf9", sectionStyle:"border-bottom:1px solid #d6d3d1", skillBg:"#f5f5f4", skillColor:"#78716c", nameSize:26, summaryItalic:true },

  // ACADEMIC
  { id:"academic",       cat:"Academic",   name:"Academic",        accent:"#1e3a5f", nameFont:"'Times New Roman',serif", nameColor:"#1e3a5f", bodyFont:"'Times New Roman',serif", bg:"#fff", sectionStyle:"border-bottom:1px solid #1e3a5f", skillBg:"#eff6ff", skillColor:"#1e3a5f", nameSize:26, summaryItalic:false },
  { id:"phd",            cat:"Academic",   name:"PhD",             accent:"#4a1942", nameFont:"'Palatino',serif",    nameColor:"#4a1942", bodyFont:"'Palatino',serif",       bg:"#fff",    sectionStyle:"border-bottom:1px solid #9333ea", skillBg:"#faf5ff", skillColor:"#7e22ce", nameSize:28, summaryItalic:true },
  { id:"ivy",            cat:"Academic",   name:"Ivy League",      accent:"#7f1d1d", nameFont:"'Book Antiqua',serif", nameColor:"#7f1d1d", bodyFont:"'Georgia',serif",       bg:"#fffef5", sectionStyle:"border-bottom:2px solid #7f1d1d", skillBg:"#fef2f2", skillColor:"#991b1b", nameSize:30, summaryItalic:false },
  { id:"research",       cat:"Academic",   name:"Research",        accent:"#065f46", nameFont:"'Times New Roman',serif", nameColor:"#064e3b", bodyFont:"'Times New Roman',serif", bg:"#f0fdf4", sectionStyle:"border-bottom:1px solid #065f46", skillBg:"#d1fae5", skillColor:"#065f46", nameSize:26, summaryItalic:true },

  // BOLD
  { id:"impact",         cat:"Bold",       name:"Impact",          accent:"#dc2626", nameFont:"'Arial Black',sans-serif", nameColor:"#fff",   bodyFont:"'Arial',sans-serif",  bg:"#1a1a1a", sectionStyle:"background:#dc2626;color:#fff;padding:3px 8px", skillBg:"#dc2626", skillColor:"#fff", nameSize:36, summaryItalic:false, dark:true },
  { id:"manifesto",      cat:"Bold",       name:"Manifesto",       accent:"#f59e0b", nameFont:"'Arial Black',sans-serif", nameColor:"#1a1a1a", bodyFont:"'Arial',sans-serif", bg:"#fff",   sectionStyle:"border-left:6px solid #f59e0b;padding-left:10px;font-weight:700", skillBg:"#fef3c7", skillColor:"#92400e", nameSize:38, summaryItalic:false },
  { id:"powerplay",      cat:"Bold",       name:"Power Play",      accent:"#7c3aed", nameFont:"'Arial Black',sans-serif", nameColor:"#fff",   bodyFont:"'Arial',sans-serif",  bg:"#1e1b4b", sectionStyle:"background:#7c3aed;color:#fff;padding:4px 10px;border-radius:4px", skillBg:"#4c1d95", skillColor:"#ede9fe", nameSize:34, summaryItalic:false, dark:true },
  { id:"champion",       cat:"Bold",       name:"Champion",        accent:"#ea580c", nameFont:"'Georgia',serif",     nameColor:"#431407", bodyFont:"'Arial',sans-serif",     bg:"#fff7ed", sectionStyle:"border-bottom:3px solid #ea580c", skillBg:"#ffedd5", skillColor:"#9a3412", nameSize:32, summaryItalic:false },
  { id:"maverick",       cat:"Bold",       name:"Maverick",        accent:"#0f172a", nameFont:"'Arial Black',sans-serif", nameColor:"#0f172a", bodyFont:"'Arial',sans-serif", bg:"#fff",   sectionStyle:"border-bottom:4px solid #0f172a", skillBg:"#0f172a", skillColor:"#f8fafc", nameSize:34, summaryItalic:false },

  // ELEGANT
  { id:"luxury",         cat:"Elegant",    name:"Luxury",          accent:"#b7950b", nameFont:"'Palatino',serif",    nameColor:"#1a1a1a", bodyFont:"'Palatino',serif",       bg:"#fffff8", sectionStyle:"border-bottom:1px solid #b7950b", skillBg:"#fef9e7", skillColor:"#7d6608", nameSize:30, summaryItalic:true },
  { id:"noir",           cat:"Elegant",    name:"Noir",            accent:"#d4af37", nameFont:"'Times New Roman',serif", nameColor:"#d4af37", bodyFont:"'Georgia',serif",    bg:"#1a1a1a", sectionStyle:"border-bottom:1px solid #d4af37", skillBg:"#2c2c2c", skillColor:"#d4af37", nameSize:30, summaryItalic:true, dark:true },
  { id:"parisian",       cat:"Elegant",    name:"Parisian",        accent:"#9b59b6", nameFont:"'Palatino',serif",    nameColor:"#4a235a", bodyFont:"'Palatino',serif",       bg:"#fdf2f8", sectionStyle:"border-bottom:1px dotted #9b59b6", skillBg:"#f5eef8", skillColor:"#7d3c98", nameSize:30, summaryItalic:true },
  { id:"renaissance",    cat:"Elegant",    name:"Renaissance",     accent:"#8B4513", nameFont:"'Book Antiqua',serif", nameColor:"#4a200a", bodyFont:"'Book Antiqua',serif",  bg:"#fffef0", sectionStyle:"border-bottom:1px solid #8B4513", skillBg:"#fdf5e6", skillColor:"#6b3410", nameSize:28, summaryItalic:true },
  { id:"velvet",         cat:"Elegant",    name:"Velvet",          accent:"#c084fc", nameFont:"'Georgia',serif",     nameColor:"#fff",   bodyFont:"'Arial',sans-serif",     bg:"#1e1035", sectionStyle:"border-bottom:1px solid #c084fc", skillBg:"#2e1a55", skillColor:"#e9d5ff", nameSize:30, summaryItalic:true, dark:true },

  // INDUSTRY
  { id:"medical",        cat:"Industry",   name:"Medical",         accent:"#0284c7", nameFont:"'Arial',sans-serif",  nameColor:"#0c4a6e", bodyFont:"'Arial',sans-serif",     bg:"#f0f9ff", sectionStyle:"border-bottom:2px solid #0284c7", skillBg:"#e0f2fe", skillColor:"#0369a1", nameSize:26, summaryItalic:false },
  { id:"engineering",    cat:"Industry",   name:"Engineering",     accent:"#374151", nameFont:"'Courier New',monospace", nameColor:"#1f2937", bodyFont:"'Arial',sans-serif", bg:"#fff",    sectionStyle:"border-bottom:2px solid #374151", skillBg:"#f3f4f6", skillColor:"#374151", nameSize:26, summaryItalic:false },
  { id:"military",       cat:"Industry",   name:"Military",        accent:"#4d5d23", nameFont:"'Arial',sans-serif",  nameColor:"#1a2a0a", bodyFont:"'Arial',sans-serif",     bg:"#f5f5f0", sectionStyle:"border-left:5px solid #4d5d23;padding-left:10px;text-transform:uppercase", skillBg:"#eaecdc", skillColor:"#3a4a1a", nameSize:24, summaryItalic:false },
  { id:"nonprofit",      cat:"Industry",   name:"Nonprofit",       accent:"#16a34a", nameFont:"'Georgia',serif",     nameColor:"#14532d", bodyFont:"'Georgia',serif",        bg:"#f0fdf4", sectionStyle:"border-bottom:1px solid #16a34a", skillBg:"#dcfce7", skillColor:"#15803d", nameSize:28, summaryItalic:true },
  { id:"education",      cat:"Industry",   name:"Education",       accent:"#2563eb", nameFont:"'Georgia',serif",     nameColor:"#1e3a8a", bodyFont:"'Georgia',serif",        bg:"#eff6ff", sectionStyle:"border-bottom:2px solid #2563eb", skillBg:"#dbeafe", skillColor:"#1d4ed8", nameSize:28, summaryItalic:false },
  { id:"hospitality",    cat:"Industry",   name:"Hospitality",     accent:"#b45309", nameFont:"'Palatino',serif",    nameColor:"#451a03", bodyFont:"'Palatino',serif",       bg:"#fffbeb", sectionStyle:"border-bottom:1px solid #b45309", skillBg:"#fef3c7", skillColor:"#92400e", nameSize:28, summaryItalic:true },
  { id:"sales",          cat:"Industry",   name:"Sales",           accent:"#059669", nameFont:"'Arial Black',sans-serif", nameColor:"#064e3b", bodyFont:"'Arial',sans-serif", bg:"#ecfdf5", sectionStyle:"border-left:4px solid #059669;padding-left:10px", skillBg:"#d1fae5", skillColor:"#065f46", nameSize:30, summaryItalic:false },
];

const CATS = ["All", ...Array.from(new Set(STYLES.map(s=>s.cat)))];

const SYSTEM_PROMPT = `You are an elite resume strategist and ATS optimization expert.
RULES:
- Never invent fake jobs, fake education, or fabricate work history
- If no real candidate info is provided, use "[Your Name]" and placeholder contact info, but write realistic, job-relevant bullet points
- Match keywords from the job description naturally
- Write strong action-verb bullet points
- Always respond with ONLY valid JSON — no markdown, no backticks, no explanation

JSON FORMAT:
{"name":"string","contact":{"email":"string","phone":"string","location":"string","linkedin":"string"},"summary":"string","skills":["string"],"experience":[{"title":"string","company":"string","dates":"string","bullets":["string"]}],"education":[{"degree":"string","school":"string","year":"string"}],"projects":[{"name":"string","description":"string"}],"certifications":["string"]}

Use [] for sections with no data. Return ONLY the JSON object.`;

export default function ResumeBuilder() {
  const [tab, setTab] = useState("upload");
  const [uploadedText, setUploadedText] = useState("");
  const [uploadedName, setUploadedName] = useState("");
  const [linkedinText, setLinkedinText] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [manual, setManual] = useState({ name:"", email:"", phone:"", location:"", exp:"", edu:"", proj:"" });
  const [jobDesc, setJobDesc] = useState("");
  const [jdError, setJdError] = useState(false);
  const [resume, setResume] = useState(null);
  const [visible, setVisible] = useState({});
  const [styleId, setStyleId] = useState("executive");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState("");
  const [styleSearch, setStyleSearch] = useState("");
  const [styleCat, setStyleCat] = useState("All");
  const [showStylePanel, setShowStylePanel] = useState(false);
  const fileRef = useRef();
  const loadingRef = useRef(null);

  const currentStyle = STYLES.find(s=>s.id===styleId) || STYLES[0];

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedName(file.name);
    const reader = new FileReader();
    reader.onload = ev => setUploadedText(ev.target.result || "");
    reader.readAsText(file);
  }

  function buildPrompt() {
    let ctx = "";
    if (uploadedText) ctx += `\n\nUPLOADED RESUME:\n${uploadedText.slice(0,3000)}`;
    if (linkedinText) ctx += `\n\nLINKEDIN:\n${linkedinText}`;
    if (skillsText) ctx += `\n\nSKILLS:\n${skillsText}`;
    const { name,email,phone,location,exp,edu,proj } = manual;
    if (name||email||phone||location) ctx += `\n\nCONTACT: Name:${name} Email:${email} Phone:${phone} Location:${location}`;
    if (exp) ctx += `\n\nEXPERIENCE:\n${exp}`;
    if (edu) ctx += `\n\nEDUCATION:\n${edu}`;
    if (proj) ctx += `\n\nPROJECTS/CERTS:\n${proj}`;
    return `JOB DESCRIPTION:\n${jobDesc}\n${ctx || "\n\nNo candidate info — generate a tailored template with placeholders."}`;
  }

  async function generate() {
    if (!jobDesc.trim()) { setJdError(true); return; }
    setJdError(false); setError(""); setLoading(true); setResume(null);
    let step = 0;
    setLoadingMsg(LOADING_STEPS[0]);
    loadingRef.current = setInterval(() => { step=(step+1)%LOADING_STEPS.length; setLoadingMsg(LOADING_STEPS[step]); }, 1400);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000, system:SYSTEM_PROMPT, messages:[{role:"user",content:buildPrompt()}] })
      });
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      const raw = (data.content||[]).map(b=>b.text||"").join("");
      const parsed = JSON.parse(raw.replace(/```json|```/g,"").trim());
      const vis = {};
      SECTIONS.forEach(s => { vis[s] = !!(Array.isArray(parsed[s]) ? parsed[s].length : parsed[s]); });
      setVisible(vis);
      setResume(parsed);
      setShowStylePanel(true);
    } catch(err) {
      setError("Error: " + err.message);
    } finally {
      clearInterval(loadingRef.current);
      setLoading(false);
    }
  }

  const filteredStyles = STYLES.filter(s => {
    const matchCat = styleCat==="All" || s.cat===styleCat;
    const matchSearch = !styleSearch || s.name.toLowerCase().includes(styleSearch.toLowerCase()) || s.cat.toLowerCase().includes(styleSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  function downloadHTML() {
    if (!resume) return;
    const el = document.getElementById("resume-output");
    if (!el) return;
    const st = currentStyle;
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:${st.bodyFont};font-size:13.5px;color:${st.dark?"#e5e7eb":"#1a1a1a"};padding:48px;max-width:760px;margin:0 auto;line-height:1.65;background:${st.bg}}
h1{font-family:${st.nameFont};font-size:${st.nameSize}px;color:${st.nameColor};margin-bottom:4px}
.contact{font-size:12px;color:${st.dark?"#9ca3af":"#555"};margin-bottom:20px;padding-bottom:14px;border-bottom:2px solid ${st.accent}33;display:flex;flex-wrap:wrap;gap:14px}
.st{font-size:10px;font-weight:700;color:${st.accent};text-transform:uppercase;letter-spacing:1.5px;margin-bottom:8px;padding-bottom:5px;${st.sectionStyle}}
.sec{margin-bottom:18px}
.skills{display:flex;flex-wrap:wrap;gap:5px}
.skill{background:${st.skillBg};color:${st.skillColor};padding:3px 10px;border-radius:12px;font-size:12px}
.jt{font-weight:600;font-size:14px}
.jm{font-size:12px;color:${st.dark?"#9ca3af":"#777"};margin-bottom:5px}
ul{padding-left:16px}li{margin-bottom:3px;font-size:13px}
.deg{font-weight:600}.dm{font-size:12px;color:${st.dark?"#9ca3af":"#777"}}
@media print{body{padding:32px}}
</style></head><body>${el.innerHTML}</body></html>`;
    const blob = new Blob([html],{type:"text/html"});
    const a = document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=(resume.name||"resume").replace(/[\[\] ]/g,"-")+"-"+styleId+".html";
    a.click();
  }

  const S = currentStyle;
  const isDark = !!S.dark;
  const textColor = isDark ? "#e5e7eb" : "#1a1a1a";
  const mutedColor = isDark ? "#9ca3af" : "#666";

  return (
    <div style={{background:"#0a0a0c",minHeight:"100vh",color:"#f0ece4",fontFamily:"'DM Sans',Arial,sans-serif",padding:"0 0 80px"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>

      {/* HEADER */}
      <div style={{textAlign:"center",padding:"44px 24px 28px",borderBottom:"1px solid #1e1e28"}}>
        <div style={{display:"inline-block",background:"#16161e",border:"1px solid #2a2a3a",borderRadius:20,padding:"4px 16px",fontSize:11,color:"#7a7a8c",marginBottom:14,letterSpacing:"0.8px"}}>AI-POWERED · ATS OPTIMIZED</div>
        <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(34px,6vw,54px)",color:"#e8d5b0",letterSpacing:"-1.5px",lineHeight:1.05,marginBottom:8}}>Resume Builder</h1>
        <p style={{color:"#6a6a7c",fontSize:14}}>Paste a job description → get a tailored resume → choose from <strong style={{color:"#c4a97d"}}>{STYLES.length}+ styles</strong></p>
      </div>

      <div style={{maxWidth:960,margin:"0 auto",padding:"28px 20px"}}>

        {/* STEP 1 */}
        <Card>
          <CardHead num={1} title="Your Background" sub="optional"/>
          <div style={{padding:"0 20px 20px"}}>
            <div style={{display:"flex",gap:4,background:"#13131a",padding:4,borderRadius:10,marginBottom:14,flexWrap:"wrap"}}>
              {[["upload","📄 Upload"],["linkedin","🔗 LinkedIn"],["skills","⚡ Skills"],["manual","✏️ Manual"]].map(([id,label])=>(
                <button key={id} onClick={()=>setTab(id)} style={{flex:1,minWidth:80,padding:"6px 10px",borderRadius:7,fontSize:12,cursor:"pointer",border:"none",fontFamily:"inherit",background:tab===id?"#2a2a38":"transparent",color:tab===id?"#f0ece4":"#7a7a8c",transition:"all 0.15s"}}>{label}</button>
              ))}
            </div>
            {tab==="upload" && (
              <div>
                <div onClick={()=>fileRef.current.click()} style={{border:"1px dashed #2a2a38",borderRadius:10,padding:20,textAlign:"center",cursor:"pointer"}} onMouseEnter={e=>e.currentTarget.style.borderColor="#c4a97d"} onMouseLeave={e=>e.currentTarget.style.borderColor="#2a2a38"}>
                  <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" onChange={handleFile} style={{display:"none"}}/>
                  <div style={{fontSize:28,marginBottom:6}}>📄</div>
                  <p style={{color:"#7a7a8c",fontSize:13}}>{uploadedName?`✓ ${uploadedName}`:"Click to upload (TXT works best)"}</p>
                </div>
                {uploadedText && <div style={{marginTop:8,background:"#0f2a1a",border:"1px solid #4ade80",borderRadius:8,padding:"7px 12px",fontSize:12,color:"#4ade80"}}>✓ {uploadedText.length} chars extracted</div>}
              </div>
            )}
            {tab==="linkedin" && <TA value={linkedinText} onChange={e=>setLinkedinText(e.target.value)} rows={4} placeholder="Paste your LinkedIn About section or profile summary…"/>}
            {tab==="skills" && <TA value={skillsText} onChange={e=>setSkillsText(e.target.value)} rows={3} placeholder="React, TypeScript, Node.js, AWS, Docker, PostgreSQL…"/>}
            {tab==="manual" && (
              <div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
                  {[["name","Name","Alex Johnson"],["email","Email","alex@email.com"],["phone","Phone","+1 555 000 0000"],["location","Location","San Francisco, CA"]].map(([k,l,p])=>(
                    <div key={k}><div style={{fontSize:11,color:"#7a7a8c",marginBottom:4}}>{l}</div><input type="text" value={manual[k]} onChange={e=>setManual(m=>({...m,[k]:e.target.value}))} placeholder={p} style={{width:"100%",background:"#13131a",border:"1px solid #2a2a38",borderRadius:8,color:"#f0ece4",fontFamily:"inherit",fontSize:13,padding:"8px 11px",outline:"none"}}/></div>
                  ))}
                </div>
                {[["exp","Experience","Senior Dev at Acme (2020–2024)…",3],["edu","Education","BSc CS, MIT, 2019",2],["proj","Projects / Certs","Open-source tool, AWS cert…",2]].map(([k,l,p,r])=>(
                  <div key={k} style={{marginBottom:8}}><div style={{fontSize:11,color:"#7a7a8c",marginBottom:4}}>{l}</div><TA value={manual[k]} onChange={e=>setManual(m=>({...m,[k]:e.target.value}))} rows={r} placeholder={p}/></div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* STEP 2 */}
        <Card style={{border:`1px solid ${jdError?"#f87171":"#1e1e28"}`}}>
          <CardHead num={2} title="Job Description" sub="required" subColor="#f87171" done={!!jobDesc}/>
          <div style={{padding:"0 20px 20px"}}>
            <TA value={jobDesc} onChange={e=>{setJobDesc(e.target.value);if(e.target.value)setJdError(false);}} rows={8} placeholder={"Paste the full job description here…\n\nExample: We are looking for a Senior React Developer with TypeScript experience…"} style={{border:`1px solid ${jdError?"#f87171":"#2a2a38"}`}}/>
            {jdError && <div style={{color:"#f87171",fontSize:13,marginTop:6}}>⚠ Please paste a job description to continue.</div>}
          </div>
        </Card>

        {/* GENERATE */}
        <button onClick={generate} disabled={loading} style={{width:"100%",padding:18,background:loading?"#1e1e28":"#e8d5b0",color:loading?"#7a7a8c":"#0a0a0c",fontFamily:"'DM Serif Display',serif",fontSize:22,letterSpacing:"-0.5px",border:"none",borderRadius:14,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s",display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:8}}>
          {loading ? (
            <><span style={{display:"flex",gap:5}}>{[0,1,2].map(i=><span key={i} style={{width:7,height:7,borderRadius:"50%",background:"#c4a97d",display:"inline-block",animation:`pulse 1.4s ${i*0.2}s ease-in-out infinite`}}/>)}</span><span style={{fontFamily:"inherit",fontSize:15,fontWeight:400,color:"#7a7a8c"}}>{loadingMsg}</span></>
          ):<><span>Generate My Resume</span><span>→</span></>}
        </button>
        <style>{`@keyframes pulse{0%,80%,100%{opacity:.3;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}`}</style>
        {error && <div style={{background:"#1a0a0a",border:"1px solid #f87171",borderRadius:8,padding:"10px 14px",fontSize:13,color:"#f87171",marginTop:8}}>{error}</div>}

        {/* OUTPUT */}
        {resume && (
          <div style={{marginTop:32}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:10}}>
              <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:26,color:"#e8d5b0"}}>Your Resume</h2>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <button onClick={generate} style={btnStyle}>↺ Regenerate</button>
                <button onClick={downloadHTML} style={{...btnStyle,background:"#e8d5b0",color:"#0a0a0c",borderColor:"#e8d5b0",fontWeight:600}}>⬇ Download</button>
              </div>
            </div>

            {/* SECTION TOGGLES */}
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,color:"#6a6a7c",marginBottom:8,textTransform:"uppercase",letterSpacing:"0.8px"}}>Sections</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {SECTIONS.map(s=>(
                  <button key={s} onClick={()=>setVisible(v=>({...v,[s]:!v[s]}))} style={{padding:"5px 14px",borderRadius:20,fontSize:12,cursor:"pointer",border:`1px solid ${visible[s]?"#4ade80":"#2a2a38"}`,background:visible[s]?"#0f2a1a":"#13131a",color:visible[s]?"#4ade80":"#6a6a7c",fontFamily:"inherit",transition:"all 0.15s"}}>
                    {visible[s]?"✓ ":""}{SECTION_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* STYLE PANEL */}
            <div style={{background:"#0e0e16",border:"1px solid #1e1e28",borderRadius:14,padding:"16px 18px",marginBottom:16}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:8}}>
                <div>
                  <div style={{fontSize:11,color:"#6a6a7c",textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:4}}>Style</div>
                  <div style={{fontSize:15,color:"#e8d5b0",fontWeight:500}}>{S.name} <span style={{fontSize:12,color:"#6a6a7c",fontWeight:400}}>— {S.cat}</span></div>
                </div>
                <button onClick={()=>setShowStylePanel(v=>!v)} style={{...btnStyle,fontSize:12}}>
                  {showStylePanel?"▲ Hide Styles":"▼ Browse All Styles"}
                </button>
              </div>

              {showStylePanel && (
                <div>
                  {/* Search + filter */}
                  <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                    <input type="text" value={styleSearch} onChange={e=>setStyleSearch(e.target.value)} placeholder="Search styles…" style={{flex:1,minWidth:140,background:"#13131a",border:"1px solid #2a2a38",borderRadius:8,color:"#f0ece4",fontFamily:"inherit",fontSize:13,padding:"7px 12px",outline:"none"}}/>
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      {CATS.map(c=>(
                        <button key={c} onClick={()=>setStyleCat(c)} style={{padding:"6px 12px",borderRadius:8,fontSize:11,cursor:"pointer",border:`1px solid ${styleCat===c?"#c4a97d":"#2a2a38"}`,background:styleCat===c?"#2a1e10":"#13131a",color:styleCat===c?"#e8d5b0":"#6a6a7c",fontFamily:"inherit",transition:"all 0.15s"}}>{c}</button>
                      ))}
                    </div>
                  </div>
                  {/* Style grid */}
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8,maxHeight:320,overflowY:"auto",paddingRight:4}}>
                    {filteredStyles.map(s=>(
                      <button key={s.id} onClick={()=>setStyleId(s.id)} style={{padding:"10px 12px",borderRadius:10,fontSize:12,cursor:"pointer",border:`2px solid ${styleId===s.id?"#e8d5b0":"#1e1e28"}`,background:styleId===s.id?"#2a1e10":"#13131a",color:styleId===s.id?"#e8d5b0":"#9a9aa8",fontFamily:"inherit",transition:"all 0.15s",textAlign:"left",display:"flex",flexDirection:"column",gap:4}}>
                        <span style={{width:20,height:20,borderRadius:4,background:s.accent,display:"inline-block",flexShrink:0}}/>
                        <span style={{fontWeight:500,fontSize:12,color:styleId===s.id?"#e8d5b0":"#d0d0e0"}}>{s.name}</span>
                        <span style={{fontSize:10,color:"#6a6a7c"}}>{s.cat}</span>
                      </button>
                    ))}
                  </div>
                  {filteredStyles.length===0 && <div style={{textAlign:"center",color:"#6a6a7c",fontSize:13,padding:20}}>No styles match your search</div>}
                </div>
              )}
            </div>

            {/* RESUME PREVIEW */}
            <div style={{background:S.bg,borderRadius:14,boxShadow:"0 8px 40px rgba(0,0,0,0.5)",overflow:"hidden"}}>
              <div id="resume-output" style={{padding:"44px 52px",color:textColor,fontFamily:S.bodyFont,fontSize:13.5,lineHeight:1.65,minHeight:500}}>
                {/* Name */}
                <div style={{fontFamily:S.nameFont,fontSize:S.nameSize,color:S.nameColor,letterSpacing:"-0.5px",marginBottom:4}}>{resume.name||"[Your Name]"}</div>
                {/* Contact */}
                <div style={{fontSize:12,color:mutedColor,marginBottom:20,paddingBottom:14,borderBottom:`2px solid ${S.accent}33`,display:"flex",flexWrap:"wrap",gap:14}}>
                  {[resume.contact?.email,resume.contact?.phone,resume.contact?.location,resume.contact?.linkedin].filter(Boolean).map((c,i)=><span key={i}>{c}</span>)}
                </div>
                {/* Summary */}
                {visible.summary && resume.summary && <ResumeSection title="Professional Summary" accent={S.accent} secStyle={S.sectionStyle}><p style={{color:isDark?"#d1d5db":"#333",fontStyle:S.summaryItalic?"italic":"normal",fontSize:13.5,lineHeight:1.7}}>{resume.summary}</p></ResumeSection>}
                {/* Skills */}
                {visible.skills && resume.skills?.length > 0 && <ResumeSection title="Skills" accent={S.accent} secStyle={S.sectionStyle}><div style={{display:"flex",flexWrap:"wrap",gap:5}}>{resume.skills.map((s,i)=><span key={i} style={{background:S.skillBg,color:S.skillColor,padding:"3px 10px",borderRadius:12,fontSize:12}}>{s}</span>)}</div></ResumeSection>}
                {/* Experience */}
                {visible.experience && resume.experience?.length > 0 && (
                  <ResumeSection title="Experience" accent={S.accent} secStyle={S.sectionStyle}>
                    {resume.experience.map((j,i)=>(
                      <div key={i} style={{marginBottom:14}}>
                        <div style={{fontWeight:600,fontSize:14,color:isDark?"#f3f4f6":S.nameColor}}>{j.title}</div>
                        <div style={{fontSize:12,color:mutedColor,marginBottom:5}}>{j.company} · {j.dates}</div>
                        {j.bullets?.length>0 && <ul style={{paddingLeft:16,margin:0}}>{j.bullets.map((b,bi)=><li key={bi} style={{fontSize:13,color:isDark?"#d1d5db":"#333",marginBottom:3}}>{b}</li>)}</ul>}
                      </div>
                    ))}
                  </ResumeSection>
                )}
                {/* Education */}
                {visible.education && resume.education?.length > 0 && (
                  <ResumeSection title="Education" accent={S.accent} secStyle={S.sectionStyle}>
                    {resume.education.map((e,i)=>(
                      <div key={i} style={{marginBottom:10}}>
                        <div style={{fontWeight:600,fontSize:13.5,color:isDark?"#f3f4f6":S.nameColor}}>{e.degree}</div>
                        <div style={{fontSize:12,color:mutedColor}}>{e.school} · {e.year}</div>
                      </div>
                    ))}
                  </ResumeSection>
                )}
                {/* Projects */}
                {visible.projects && resume.projects?.length > 0 && (
                  <ResumeSection title="Projects" accent={S.accent} secStyle={S.sectionStyle}>
                    {resume.projects.map((p,i)=>(
                      <div key={i} style={{marginBottom:12}}>
                        <div style={{fontWeight:600,fontSize:13.5,color:isDark?"#f3f4f6":S.nameColor}}>{p.name}</div>
                        <div style={{fontSize:13,color:isDark?"#d1d5db":"#444",marginTop:2}}>{p.description}</div>
                      </div>
                    ))}
                  </ResumeSection>
                )}
                {/* Certifications */}
                {visible.certifications && resume.certifications?.length > 0 && (
                  <ResumeSection title="Certifications" accent={S.accent} secStyle={S.sectionStyle}>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>{resume.certifications.map((c,i)=><span key={i} style={{background:S.skillBg,color:S.skillColor,padding:"3px 10px",borderRadius:12,fontSize:12}}>{c}</span>)}</div>
                  </ResumeSection>
                )}
              </div>
            </div>
            <p style={{fontSize:11,color:"#4a4a5a",marginTop:10,textAlign:"center"}}>Download → open in browser → Print → Save as PDF</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Card({children,style:s={}}) {
  return <div style={{background:"#0e0e16",border:"1px solid #1e1e28",borderRadius:16,marginBottom:14,overflow:"hidden",...s}}>{children}</div>;
}
function CardHead({num,title,sub,subColor="#6a6a7c",done}) {
  return (
    <div style={{padding:"14px 20px",display:"flex",alignItems:"center",gap:12}}>
      <div style={{width:28,height:28,borderRadius:"50%",background:done?"#0f2a1a":"#13131a",border:`1px solid ${done?"#4ade80":"#2a2a38"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:done?"#4ade80":"#6a6a7c",flexShrink:0}}>{done?"✓":num}</div>
      <span style={{fontSize:15,fontWeight:500}}>{title}</span>
      {sub && <span style={{fontSize:12,color:subColor}}>— {sub}</span>}
    </div>
  );
}
function TA({value,onChange,rows,placeholder,style:s={}}) {
  return <textarea value={value} onChange={onChange} rows={rows} placeholder={placeholder} style={{width:"100%",background:"#13131a",border:"1px solid #2a2a38",borderRadius:10,color:"#f0ece4",fontFamily:"inherit",fontSize:14,padding:"11px 13px",resize:"vertical",outline:"none",lineHeight:1.6,...s}}/>;
}
function ResumeSection({title,accent,secStyle,children}) {
  return (
    <div style={{marginBottom:18}}>
      <div style={{fontSize:10,fontWeight:700,color:accent,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:8,paddingBottom:5,...parseSectionStyle(secStyle)}}>{title}</div>
      {children}
    </div>
  );
}
function parseSectionStyle(css="") {
  const obj={};
  css.split(";").filter(Boolean).forEach(rule=>{
    const [k,...v]=rule.split(":");
    if(k&&v.length){
      const key=k.trim().replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
      obj[key]=v.join(":").trim();
    }
  });
  return obj;
}
const btnStyle={padding:"8px 14px",borderRadius:8,fontSize:13,cursor:"pointer",border:"1px solid #2a2a38",background:"#13131a",color:"#d0d0e0",fontFamily:"inherit",transition:"all 0.15s"};
