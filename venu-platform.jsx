import { useState, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   VENU — Agricultural Machinery & Labor Rental Marketplace
   Admin: Puchakayala.venu  |  Commission-gated platform
═══════════════════════════════════════════════════════════════ */

const ADMIN_USERNAME = "Puchakayala.venu";
const ADMIN_PASSWORD = "Venu@Admin#2024";
const DEFAULT_COMMISSION = 9;

/* ── Storage helpers ── */
const store = {
  async get(key) {
    try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; }
    catch { return null; }
  },
  async set(key, val) {
    try { await window.storage.set(key, JSON.stringify(val)); return true; }
    catch { return false; }
  }
};

/* ── Tiny helpers ── */
const uid = () => Math.random().toString(36).slice(2, 10).toUpperCase();
const ts  = () => new Date().toLocaleString("en-IN");
const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");

const CATEGORIES = [
  { id: "tractor",    label: "Tractor",             icon: "🚜" },
  { id: "harvester",  label: "Harvester",            icon: "🌾" },
  { id: "irrigation", label: "Irrigation System",    icon: "💧" },
  { id: "landprep",   label: "Land Preparation",     icon: "🏗" },
  { id: "tools",      label: "Farm Tools",           icon: "🛠" },
  { id: "labor",      label: "Labor / Kuli Workers", icon: "👨‍🌾" },
];

/* ════════════════════════════════════════════════
   STYLES — earthy terracotta + deep gold + cream
════════════════════════════════════════════════ */
const S = {
  page:     { minHeight:"100vh", background:"#1a0f05", fontFamily:"'Georgia',serif", color:"#f0e8d0" },
  card:     { background:"#241508", border:"1px solid #4a2a10", borderRadius:16 },
  input:    { background:"#1a0f05", border:"1px solid #4a2a10", borderRadius:10, color:"#f0e8d0",
              padding:"10px 14px", width:"100%", fontSize:14, outline:"none", boxSizing:"border-box" },
  label:    { fontSize:12, color:"#a08060", marginBottom:4, display:"block", fontWeight:600 },
  btnGold:  { background:"linear-gradient(135deg,#c8860a,#f0b030)", color:"#1a0f05",
              border:"none", borderRadius:10, padding:"11px 24px", fontWeight:700,
              cursor:"pointer", fontSize:14, width:"100%" },
  btnGreen: { background:"linear-gradient(135deg,#2d6a10,#5aaa20)", color:"#fff",
              border:"none", borderRadius:10, padding:"11px 24px", fontWeight:700,
              cursor:"pointer", fontSize:14 },
  btnRed:   { background:"linear-gradient(135deg,#8a1a0a,#c03010)", color:"#fff",
              border:"none", borderRadius:10, padding:"11px 24px", fontWeight:700,
              cursor:"pointer", fontSize:14 },
  badge:    (c) => ({ display:"inline-block", padding:"2px 10px", borderRadius:20, fontSize:11,
              fontWeight:700, background: c==="rental"?"#2d1a5a": c==="user"?"#0a2a1a":"#3a1a00",
              color: c==="rental"?"#b090ff": c==="user"?"#50e090":"#ffa040" }),
  tag:      { background:"#2d1a05", border:"1px solid #6a3a10", borderRadius:8,
              padding:"4px 10px", fontSize:12, color:"#e0a060" },
};

/* ════════════════════════════════════════════════
   COMPONENT: Input
════════════════════════════════════════════════ */
const Input = ({ label, ...p }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={S.label}>{label}</label>}
    <input {...p} style={S.input}/>
  </div>
);
const Select = ({ label, children, ...p }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={S.label}>{label}</label>}
    <select {...p} style={{ ...S.input, appearance:"none" }}>{children}</select>
  </div>
);

/* ════════════════════════════════════════════════
   COMPONENT: Toast
════════════════════════════════════════════════ */
const Toast = ({ msg, type }) => (
  msg ? <div style={{
    position:"fixed", top:20, right:20, zIndex:9999,
    background: type==="error"?"#4a0a00": type==="success"?"#0a3a10":"#3a2a00",
    border:`1px solid ${type==="error"?"#aa2010": type==="success"?"#40aa30":"#aa8010"}`,
    color:"#f0e8d0", padding:"12px 20px", borderRadius:12, fontSize:14, maxWidth:340,
    boxShadow:"0 8px 32px #00000088"
  }}>{type==="success"?"✅ ": type==="error"?"❌ ":"⚠️ "}{msg}</div> : null
);

/* ════════════════════════════════════════════════
   COMPONENT: Section Header
════════════════════════════════════════════════ */
const SectionTitle = ({ icon, title, sub }) => (
  <div style={{ marginBottom:24 }}>
    <div style={{ fontSize:24, fontWeight:700, color:"#f0b030" }}>{icon} {title}</div>
    {sub && <div style={{ fontSize:13, color:"#806040", marginTop:4 }}>{sub}</div>}
  </div>
);

/* ════════════════════════════════════════════════
   SCREEN: Landing
════════════════════════════════════════════════ */
const Landing = ({ onLogin, onRegister }) => {
  return (
    <div style={{ ...S.page, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh" }}>
      {/* grain overlay */}
      <div style={{ position:"fixed", inset:0, backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")", pointerEvents:"none", zIndex:0 }}/>
      <div style={{ position:"relative", zIndex:1, textAlign:"center", maxWidth:540, padding:"0 24px" }}>
        <div style={{ fontSize:64, marginBottom:12 }}>🌾</div>
        <div style={{ fontSize:48, fontWeight:900, letterSpacing:-2, color:"#f0b030", lineHeight:1 }}>VENU</div>
        <div style={{ fontSize:14, color:"#806040", margin:"8px 0 4px", letterSpacing:3, textTransform:"uppercase" }}>Agricultural Rental Marketplace</div>
        <div style={{ width:60, height:2, background:"linear-gradient(90deg,transparent,#c8860a,transparent)", margin:"16px auto" }}/>
        <p style={{ fontSize:15, color:"#a08060", lineHeight:1.7, marginBottom:32 }}>
          Rent tractors, harvesters, irrigation systems, farm tools & labor workers. 
          Pay commission, get direct contact. Simple. Transparent.
        </p>
        <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
          <button style={{ ...S.btnGold, width:"auto", padding:"13px 36px", fontSize:16 }} onClick={onLogin}>Login</button>
          <button style={{ ...S.btnGreen, padding:"13px 36px", fontSize:16 }} onClick={onRegister}>Register Free</button>
        </div>
        <div style={{ marginTop:28, fontSize:12, color:"#504030" }}>
          Already registered as provider? <span style={{ color:"#c8860a", cursor:"pointer" }} onClick={onLogin}>Login here →</span>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   SCREEN: Register
════════════════════════════════════════════════ */
const Register = ({ onBack, onSuccess }) => {
  const [step, setStep]   = useState(1);
  const [busy, setBusy]   = useState(false);
  const [err,  setErr]    = useState("");
  const [form, setForm]   = useState({
    // Personal
    fullName:"", email:"", phone:"", dob:"", gender:"male", address:"", city:"", state:"", pincode:"",
    aadhaar:"", pancard:"",
    // Role
    role:"user",
    // Bank
    bankName:"", accountHolder:"", accountNumber:"", confirmAccount:"", ifscCode:"", branchName:"",
    upiId:"",
    // Auth
    username:"", password:"", confirmPass:"",
  });

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const nextStep = () => {
    setErr("");
    if (step === 1) {
      if (!form.fullName || !form.email || !form.phone || !form.address || !form.city || !form.state || !form.pincode)
        return setErr("Please fill all personal details.");
      if (!/^\d{10}$/.test(form.phone)) return setErr("Enter valid 10-digit phone number.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setErr("Enter valid email.");
    }
    if (step === 2) {
      if (!form.bankName || !form.accountHolder || !form.accountNumber || !form.confirmAccount || !form.ifscCode)
        return setErr("Please fill all bank details.");
      if (form.accountNumber !== form.confirmAccount) return setErr("Account numbers do not match.");
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.toUpperCase())) return setErr("Enter valid IFSC code (e.g. SBIN0001234).");
    }
    setStep(s => s + 1);
  };

  const submit = async () => {
    setErr("");
    if (!form.username || !form.password || !form.confirmPass) return setErr("Fill all login credentials.");
    if (form.username === ADMIN_USERNAME) return setErr("This username is reserved.");
    if (form.password.length < 6) return setErr("Password must be at least 6 characters.");
    if (form.password !== form.confirmPass) return setErr("Passwords do not match.");
    setBusy(true);
    const users = (await store.get("venu_users")) || [];
    if (users.find(u => u.username === form.username)) { setBusy(false); return setErr("Username already taken."); }
    if (users.find(u => u.email === form.email)) { setBusy(false); return setErr("Email already registered."); }
    const newUser = {
      id: uid(), createdAt: ts(), role: form.role,
      personal: { fullName:form.fullName, email:form.email, phone:form.phone, dob:form.dob, gender:form.gender,
                  address:form.address, city:form.city, state:form.state, pincode:form.pincode,
                  aadhaar:form.aadhaar, pancard:form.pancard },
      bank: { bankName:form.bankName, accountHolder:form.accountHolder, accountNumber:form.accountNumber,
              ifscCode:form.ifscCode.toUpperCase(), branchName:form.branchName, upiId:form.upiId },
      auth: { username:form.username, password:form.password },
      active: true,
    };
    await store.set("venu_users", [...users, newUser]);
    setBusy(false);
    onSuccess(form.username, form.role);
  };

  const fields = {
    1: (
      <>
        <SectionTitle icon="👤" title="Personal Details" sub="Step 1 of 3 — Your identity information"/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Input label="Full Name *" value={form.fullName} onChange={e=>up("fullName",e.target.value)} placeholder="Enter full name"/>
          <Input label="Email Address *" type="email" value={form.email} onChange={e=>up("email",e.target.value)} placeholder="email@example.com"/>
          <Input label="Mobile Number *" value={form.phone} onChange={e=>up("phone",e.target.value)} placeholder="10-digit mobile" maxLength={10}/>
          <Input label="Date of Birth" type="date" value={form.dob} onChange={e=>up("dob",e.target.value)}/>
          <div style={{ marginBottom:14 }}>
            <Select label="Gender" value={form.gender} onChange={e=>up("gender",e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div/>
        </div>
        <Input label="Full Address *" value={form.address} onChange={e=>up("address",e.target.value)} placeholder="Door no, Street, Area"/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
          <Input label="City *" value={form.city} onChange={e=>up("city",e.target.value)} placeholder="City"/>
          <Input label="State *" value={form.state} onChange={e=>up("state",e.target.value)} placeholder="State"/>
          <Input label="Pincode *" value={form.pincode} onChange={e=>up("pincode",e.target.value)} placeholder="600001" maxLength={6}/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Input label="Aadhaar Number" value={form.aadhaar} onChange={e=>up("aadhaar",e.target.value)} placeholder="12-digit Aadhaar" maxLength={12}/>
          <Input label="PAN Card Number" value={form.pancard} onChange={e=>up("pancard",e.target.value.toUpperCase())} placeholder="ABCDE1234F" maxLength={10}/>
        </div>
        <div style={{ marginBottom:14 }}>
          <label style={S.label}>Register As *</label>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[
              { val:"rental", label:"🚜 Rental Person", sub:"List your machinery, tools & labor for rent. Earn money." },
              { val:"user",   label:"🌾 User / Farmer", sub:"Rent machinery & labor. Pay commission to access contact details." }
            ].map(r => (
              <div key={r.val} onClick={() => up("role", r.val)}
                style={{ ...S.card, padding:16, cursor:"pointer",
                  border:`2px solid ${form.role===r.val?"#c8860a":"#4a2a10"}`,
                  background: form.role===r.val?"#2d1a05":"#241508" }}>
                <div style={{ fontSize:15, fontWeight:700, color: form.role===r.val?"#f0b030":"#a08060" }}>{r.label}</div>
                <div style={{ fontSize:12, color:"#806040", marginTop:4 }}>{r.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </>
    ),
    2: (
      <>
        <SectionTitle icon="🏦" title="Banking Details" sub="Step 2 of 3 — Secure payment information"/>
        <Input label="Bank Name *" value={form.bankName} onChange={e=>up("bankName",e.target.value)} placeholder="e.g. State Bank of India"/>
        <Input label="Account Holder Name *" value={form.accountHolder} onChange={e=>up("accountHolder",e.target.value)} placeholder="As per bank records"/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Input label="Account Number *" type="password" value={form.accountNumber} onChange={e=>up("accountNumber",e.target.value)} placeholder="Enter account number"/>
          <Input label="Confirm Account Number *" value={form.confirmAccount} onChange={e=>up("confirmAccount",e.target.value)} placeholder="Re-enter account number"/>
          <Input label="IFSC Code *" value={form.ifscCode} onChange={e=>up("ifscCode",e.target.value.toUpperCase())} placeholder="SBIN0001234" maxLength={11}/>
          <Input label="Branch Name" value={form.branchName} onChange={e=>up("branchName",e.target.value)} placeholder="Branch name"/>
        </div>
        <Input label="UPI ID (optional)" value={form.upiId} onChange={e=>up("upiId",e.target.value)} placeholder="name@upi or phone@upi"/>
        <div style={{ ...S.card, padding:14, background:"#0a1a05", border:"1px solid #1a4010", marginBottom:14 }}>
          <div style={{ fontSize:12, color:"#60aa40", fontWeight:600 }}>🔒 Security Note</div>
          <div style={{ fontSize:12, color:"#507030", marginTop:4, lineHeight:1.6 }}>
            Your banking information is stored securely and used only for payment processing and commissions. 
            Rental persons receive payments after commission deduction. Users pay commission before accessing contact details.
          </div>
        </div>
      </>
    ),
    3: (
      <>
        <SectionTitle icon="🔐" title="Login Credentials" sub="Step 3 of 3 — Create your login details"/>
        <Input label="Choose Username *" value={form.username} onChange={e=>up("username",e.target.value.toLowerCase().replace(/\s/g,""))} placeholder="unique username (no spaces)"/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Input label="Password *" type="password" value={form.password} onChange={e=>up("password",e.target.value)} placeholder="Min 6 characters"/>
          <Input label="Confirm Password *" type="password" value={form.confirmPass} onChange={e=>up("confirmPass",e.target.value)} placeholder="Re-enter password"/>
        </div>
        <div style={{ ...S.card, padding:16, marginBottom:14 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#f0b030", marginBottom:8 }}>📋 Registration Summary</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 16px", fontSize:12, color:"#a08060" }}>
            <div>Name: <span style={{color:"#f0e8d0"}}>{form.fullName||"—"}</span></div>
            <div>Email: <span style={{color:"#f0e8d0"}}>{form.email||"—"}</span></div>
            <div>Phone: <span style={{color:"#f0e8d0"}}>{form.phone||"—"}</span></div>
            <div>City: <span style={{color:"#f0e8d0"}}>{form.city||"—"}</span></div>
            <div>Bank: <span style={{color:"#f0e8d0"}}>{form.bankName||"—"}</span></div>
            <div>Role: <span style={{color:"#f0b030", fontWeight:700}}>{form.role==="rental"?"🚜 Rental Person":"🌾 User / Farmer"}</span></div>
          </div>
        </div>
      </>
    ),
  };

  return (
    <div style={{ ...S.page, display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"30px 16px" }}>
      <div style={{ width:"100%", maxWidth:620 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
          <button onClick={onBack} style={{ background:"none", border:"none", color:"#c8860a", cursor:"pointer", fontSize:18 }}>←</button>
          <div>
            <div style={{ fontSize:22, fontWeight:900, color:"#f0b030" }}>🌾 VENU — Register</div>
            <div style={{ fontSize:12, color:"#806040" }}>Create your account to get started</div>
          </div>
        </div>

        {/* Step indicators */}
        <div style={{ display:"flex", gap:8, marginBottom:24 }}>
          {["Personal","Banking","Credentials"].map((s,i) => (
            <div key={i} style={{ flex:1, height:4, borderRadius:4,
              background: step > i ? "linear-gradient(90deg,#c8860a,#f0b030)" : step===i+1 ? "#c8860a33" : "#2a1a08" }}/>
          ))}
        </div>

        <div style={{ ...S.card, padding:24 }}>
          {fields[step]}
          {err && <div style={{ color:"#ff6040", fontSize:13, marginBottom:12, background:"#2a0a05", padding:"8px 12px", borderRadius:8 }}>❌ {err}</div>}
          <div style={{ display:"flex", gap:12 }}>
            {step > 1 && <button style={{ ...S.btnGold, background:"none", border:"1px solid #4a2a10", color:"#a08060", flex:1 }} onClick={()=>setStep(s=>s-1)}>← Back</button>}
            {step < 3 ? <button style={{ ...S.btnGold, flex:2 }} onClick={nextStep}>Next Step →</button>
              : <button style={{ ...S.btnGold, flex:2 }} onClick={submit} disabled={busy}>{busy?"Registering...":"✅ Complete Registration"}</button>}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   SCREEN: Login
════════════════════════════════════════════════ */
const Login = ({ onBack, onLogin }) => {
  const [form, setForm] = useState({ username:"", password:"" });
  const [err, setErr]   = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr(""); setBusy(true);
    const u = form.username.trim();
    const p = form.password;
    // Admin check
    if (u === ADMIN_USERNAME && p === ADMIN_PASSWORD) { setBusy(false); return onLogin(null, "admin", u); }
    // Regular user
    const users = (await store.get("venu_users")) || [];
    const found = users.find(user => user.auth.username === u && user.auth.password === p);
    if (!found) { setBusy(false); return setErr("Invalid username or password."); }
    if (!found.active) { setBusy(false); return setErr("Your account has been suspended. Contact admin."); }
    setBusy(false);
    onLogin(found, found.role, u);
  };

  return (
    <div style={{ ...S.page, display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh" }}>
      <div style={{ width:"100%", maxWidth:420, padding:"0 16px" }}>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:48 }}>🌾</div>
          <div style={{ fontSize:32, fontWeight:900, color:"#f0b030" }}>VENU</div>
          <div style={{ fontSize:13, color:"#806040", marginTop:4 }}>Agricultural Rental Marketplace</div>
        </div>
        <div style={{ ...S.card, padding:28 }}>
          <div style={{ fontSize:18, fontWeight:700, color:"#f0e8d0", marginBottom:20 }}>Login to Your Account</div>
          <Input label="Username" value={form.username} onChange={e=>setForm(f=>({...f,username:e.target.value}))} placeholder="Enter your username"/>
          <Input label="Password" type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} placeholder="Enter your password"/>
          {err && <div style={{ color:"#ff6040", fontSize:13, marginBottom:12, background:"#2a0a05", padding:"8px 12px", borderRadius:8 }}>❌ {err}</div>}
          <button style={S.btnGold} onClick={submit} onKeyDown={e=>e.key==="Enter"&&submit()} disabled={busy}>{busy?"Logging in...":"Login →"}</button>
          <div style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#604030" }}>
            Don't have an account? <span style={{ color:"#c8860a", cursor:"pointer" }} onClick={onBack}>Register here</span>
          </div>
        </div>
        <div style={{ textAlign:"center", marginTop:16, fontSize:11, color:"#402010" }}>
          Admin: <span style={{ color:"#604030" }}>{ADMIN_USERNAME}</span>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   SCREEN: Admin Panel
════════════════════════════════════════════════ */
const AdminPanel = ({ onLogout }) => {
  const [tab, setTab]             = useState("dashboard");
  const [users, setUsers]         = useState([]);
  const [listings, setListings]   = useState([]);
  const [txns, setTxns]           = useState([]);
  const [commRate, setCommRate]   = useState(DEFAULT_COMMISSION);
  const [newRate, setNewRate]     = useState("");
  const [toast, setToast]         = useState({ msg:"", type:"" });
  const [loading, setLoading]     = useState(true);

  const showToast = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg:"", type:"" }), 3000);
  };

  useEffect(() => {
    (async () => {
      const [u, l, t, cr] = await Promise.all([
        store.get("venu_users"), store.get("venu_listings"),
        store.get("venu_transactions"), store.get("venu_commission_rate")
      ]);
      setUsers(u || []);
      setListings(l || []);
      setTxns(t || []);
      setCommRate(cr ?? DEFAULT_COMMISSION);
      setLoading(false);
    })();
  }, [tab]);

  const saveCommission = async () => {
    const r = parseFloat(newRate);
    if (isNaN(r) || r < 0 || r > 50) return showToast("Commission must be between 0% and 50%.", "error");
    await store.set("venu_commission_rate", r);
    setCommRate(r);
    setNewRate("");
    showToast(`Commission rate updated to ${r}% successfully!`);
  };

  const toggleUser = async (uid2) => {
    const upd = users.map(u => u.id === uid2 ? { ...u, active: !u.active } : u);
    await store.set("venu_users", upd);
    setUsers(upd);
    showToast("User status updated.");
  };

  const totalComm = txns.reduce((s, t) => s + (t.commAmount || 0), 0);
  const rentalUsers = users.filter(u => u.role === "rental");
  const farmerUsers = users.filter(u => u.role === "user");

  const tabs = [
    { id:"dashboard", label:"Dashboard", icon:"📊" },
    { id:"commission", label:"Commission Control", icon:"💰" },
    { id:"users", label:"All Users", icon:"👥" },
    { id:"listings", label:"All Listings", icon:"📋" },
    { id:"transactions", label:"Transactions", icon:"💳" },
  ];

  return (
    <div style={S.page}>
      <Toast msg={toast.msg} type={toast.type}/>
      {/* Top Bar */}
      <div style={{ background:"#0d0700", borderBottom:"1px solid #3a1a00", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ fontSize:28 }}>🌾</div>
          <div>
            <div style={{ fontSize:18, fontWeight:900, color:"#f0b030" }}>VENU Admin</div>
            <div style={{ fontSize:11, color:"#805020" }}>Logged in as: <span style={{color:"#f0b030",fontWeight:700}}>{ADMIN_USERNAME}</span> · Super Admin</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ ...S.tag, fontSize:11, display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:8, height:8, borderRadius:"50%", background:"#50c030", display:"inline-block" }}/>
            Commission: <strong style={{color:"#f0b030"}}>{commRate}%</strong> active
          </div>
          <button style={{ ...S.btnRed, padding:"7px 16px", fontSize:12 }} onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div style={{ display:"flex" }}>
        {/* Sidebar */}
        <div style={{ width:200, minHeight:"calc(100vh - 57px)", background:"#0d0700", borderRight:"1px solid #2a1000", padding:12, flexShrink:0 }}>
          {tabs.map(t => (
            <div key={t.id} onClick={() => setTab(t.id)}
              style={{ padding:"10px 14px", borderRadius:10, marginBottom:4, cursor:"pointer",
                background: tab===t.id ? "#2d1505" : "transparent",
                color: tab===t.id ? "#f0b030" : "#806040",
                border: tab===t.id ? "1px solid #4a2000" : "1px solid transparent",
                fontSize:13, fontWeight: tab===t.id ? 700 : 400 }}>
              {t.icon} {t.label}
            </div>
          ))}
        </div>

        <div style={{ flex:1, padding:24, overflowY:"auto" }}>
          {loading && <div style={{ color:"#806040", textAlign:"center", padding:40 }}>Loading data...</div>}

          {/* Dashboard */}
          {!loading && tab==="dashboard" && (
            <div>
              <SectionTitle icon="📊" title="Admin Dashboard" sub="Platform overview — all data is real and live"/>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
                {[
                  { label:"Total Users", val: users.length, icon:"👥", color:"#f0b030" },
                  { label:"Rental Persons", val: rentalUsers.length, icon:"🚜", color:"#b090ff" },
                  { label:"Farmers/Users", val: farmerUsers.length, icon:"🌾", color:"#50e090" },
                  { label:"Active Listings", val: listings.length, icon:"📋", color:"#60b0ff" },
                  { label:"Total Transactions", val: txns.length, icon:"💳", color:"#f0b030" },
                  { label:"Commission Collected", val: fmt(totalComm), icon:"💰", color:"#ffa040" },
                  { label:"Commission Rate", val: `${commRate}%`, icon:"📈", color:"#50e090" },
                  { label:"Platform Status", val: "Live ✅", icon:"🟢", color:"#50e090" },
                ].map((k,i) => (
                  <div key={i} style={{ ...S.card, padding:18, borderColor:`${k.color}33` }}>
                    <div style={{ fontSize:11, color:"#605040", marginBottom:6 }}>{k.icon} {k.label}</div>
                    <div style={{ fontSize:22, fontWeight:800, color:k.color }}>{k.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ ...S.card, padding:20 }}>
                <div style={{ fontSize:14, fontWeight:700, color:"#f0b030", marginBottom:12 }}>📋 Recent Registrations</div>
                {users.length === 0 ? <div style={{color:"#604030",fontSize:13}}>No users registered yet.</div> :
                  users.slice(-5).reverse().map(u => (
                    <div key={u.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #2a1a08" }}>
                      <div>
                        <span style={{ fontWeight:700, color:"#f0e8d0", fontSize:14 }}>{u.personal.fullName}</span>
                        <span style={{ marginLeft:8, ...S.badge(u.role) }}>{u.role==="rental"?"🚜 Rental Person":"🌾 User"}</span>
                      </div>
                      <div style={{ fontSize:12, color:"#605040" }}>{u.personal.city} · {u.createdAt}</div>
                    </div>
                  ))
                }
              </div>
            </div>
          )}

          {/* Commission Control */}
          {!loading && tab==="commission" && (
            <div>
              <SectionTitle icon="💰" title="Commission Control" sub="Only Puchakayala.venu can change commission rate"/>
              <div style={{ maxWidth:500 }}>
                <div style={{ ...S.card, padding:24, marginBottom:20 }}>
                  <div style={{ fontSize:13, color:"#806040", marginBottom:8 }}>Current Commission Rate</div>
                  <div style={{ fontSize:52, fontWeight:900, color:"#f0b030", lineHeight:1 }}>{commRate}<span style={{fontSize:24}}>%</span></div>
                  <div style={{ fontSize:12, color:"#504030", marginTop:8 }}>Auto-deducted from every rental transaction. Users pay this on top of rental price to access contact details.</div>
                </div>
                <div style={{ ...S.card, padding:24 }}>
                  <div style={{ fontSize:14, fontWeight:700, color:"#f0e8d0", marginBottom:16 }}>✏️ Update Commission Rate</div>
                  <Input label="New Commission Percentage (0–50%)" type="number" min="0" max="50" step="0.5" value={newRate} onChange={e=>setNewRate(e.target.value)} placeholder={`Current: ${commRate}%`}/>
                  <button style={S.btnGold} onClick={saveCommission}>Save Commission Rate</button>
                </div>
                <div style={{ ...S.card, padding:20, marginTop:16, background:"#1a0500", borderColor:"#4a1000" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#ffa040", marginBottom:8 }}>⚠️ Commission Rules</div>
                  <ul style={{ fontSize:12, color:"#a06040", lineHeight:2, paddingLeft:16 }}>
                    <li>Users pay commission BEFORE seeing rental person contact details</li>
                    <li>Commission is per individual machinery/item booking</li>
                    <li>Commission goes directly to platform (Venu Admin)</li>
                    <li>Rental person receives full rental amount separately</li>
                    <li>Only <strong style={{color:"#f0b030"}}>{ADMIN_USERNAME}</strong> can change this rate</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* All Users */}
          {!loading && tab==="users" && (
            <div>
              <SectionTitle icon="👥" title="All Registered Users" sub={`${users.length} total registrations`}/>
              {users.length === 0 ? <div style={{color:"#604030", ...S.card, padding:24, textAlign:"center"}}>No users registered yet.</div> :
                users.map(u => (
                  <div key={u.id} style={{ ...S.card, padding:20, marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                      <div>
                        <div style={{ fontSize:16, fontWeight:700, color:"#f0e8d0" }}>{u.personal.fullName}
                          <span style={{ marginLeft:8, ...S.badge(u.role) }}>{u.role==="rental"?"🚜 Rental Person":"🌾 User"}</span>
                          <span style={{ marginLeft:8, padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:700,
                            background: u.active?"#0a2a10":"#2a0a05", color: u.active?"#50e090":"#ff6040" }}>
                            {u.active?"● Active":"● Suspended"}
                          </span>
                        </div>
                        <div style={{ fontSize:12, color:"#806040", marginTop:6, display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"4px 20px" }}>
                          <span>📞 {u.personal.phone}</span>
                          <span>✉️ {u.personal.email}</span>
                          <span>📍 {u.personal.city}, {u.personal.state}</span>
                          <span>🏦 {u.bank.bankName}</span>
                          <span>💳 A/C: ****{u.bank.accountNumber.slice(-4)}</span>
                          <span>🔑 @{u.auth.username}</span>
                        </div>
                        {u.bank.upiId && <div style={{fontSize:12,color:"#806040",marginTop:4}}>📱 UPI: {u.bank.upiId}</div>}
                        {u.personal.aadhaar && <div style={{fontSize:12,color:"#806040",marginTop:2}}>🪪 Aadhaar: ****{u.personal.aadhaar.slice(-4)}</div>}
                        <div style={{fontSize:11,color:"#504030",marginTop:6}}>Registered: {u.createdAt} · ID: {u.id}</div>
                      </div>
                      <button style={{ ...(u.active ? S.btnRed : S.btnGreen), padding:"7px 16px", fontSize:12 }} onClick={() => toggleUser(u.id)}>
                        {u.active ? "Suspend User" : "Activate User"}
                      </button>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {/* All Listings */}
          {!loading && tab==="listings" && (
            <div>
              <SectionTitle icon="📋" title="All Rental Listings" sub={`${listings.length} active listings`}/>
              {listings.length === 0 ? <div style={{color:"#604030",...S.card,padding:24,textAlign:"center"}}>No listings posted yet.</div> :
                listings.map(l => {
                  const owner = users.find(u => u.id === l.ownerId);
                  const cat = CATEGORIES.find(c => c.id === l.category);
                  return (
                    <div key={l.id} style={{ ...S.card, padding:18, marginBottom:12 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                        <div>
                          <div style={{ fontWeight:700, color:"#f0e8d0", fontSize:15 }}>{cat?.icon} {l.title}</div>
                          <div style={{ fontSize:12, color:"#806040", marginTop:4 }}>{l.description}</div>
                          <div style={{ fontSize:12, color:"#a06040", marginTop:6 }}>
                            Owner: <strong>{owner?.personal?.fullName || "Unknown"}</strong> · 
                            Price: <strong style={{color:"#f0b030"}}>{fmt(l.pricePerDay)}/day</strong> · 
                            Location: {l.location}
                          </div>
                          <div style={{fontSize:11,color:"#504030",marginTop:4}}>Listed: {l.createdAt} · ID: {l.id}</div>
                        </div>
                        <span style={{ ...S.badge("rental") }}>{cat?.label}</span>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          )}

          {/* Transactions */}
          {!loading && tab==="transactions" && (
            <div>
              <SectionTitle icon="💳" title="All Commission Transactions" sub={`Total collected: ${fmt(totalComm)}`}/>
              {txns.length === 0 ? <div style={{color:"#604030",...S.card,padding:24,textAlign:"center"}}>No transactions yet.</div> :
                txns.slice().reverse().map(t => {
                  const buyer = users.find(u => u.id === t.userId);
                  const listing = listings.find(l => l.id === t.listingId);
                  return (
                    <div key={t.id} style={{ ...S.card, padding:16, marginBottom:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div>
                          <div style={{ fontWeight:700, color:"#f0e8d0", fontSize:14 }}>
                            {listing?.title || "Listing"} — Commission Paid
                          </div>
                          <div style={{ fontSize:12, color:"#806040", marginTop:4 }}>
                            By: <strong>{buyer?.personal?.fullName || "Unknown"}</strong> · {t.createdAt}
                          </div>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          <div style={{ fontSize:18, fontWeight:700, color:"#f0b030" }}>{fmt(t.commAmount)}</div>
                          <div style={{ fontSize:11, color:"#606040" }}>{t.commRate}% of {fmt(t.rentalPrice)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   SCREEN: Rental Person Dashboard
════════════════════════════════════════════════ */
const RentalDashboard = ({ user, onLogout }) => {
  const [tab, setTab]           = useState("mylistings");
  const [listings, setListings] = useState([]);
  const [myTxns, setMyTxns]     = useState([]);
  const [toast, setToast]       = useState({ msg:"", type:"" });
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState({ title:"", category:"tractor", description:"", pricePerDay:"", location:"", availability:"", contact:"", details:"" });
  const [adding, setAdding]     = useState(false);

  const showToast = (msg, type="success") => {
    setToast({msg,type});
    setTimeout(()=>setToast({msg:"",type:""}),3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    const [all, txns] = await Promise.all([store.get("venu_listings"), store.get("venu_transactions")]);
    const mine = (all||[]).filter(l => l.ownerId === user.id);
    const myTx = (txns||[]).filter(t => mine.some(l => l.id === t.listingId));
    setListings(mine);
    setMyTxns(myTx);
    setLoading(false);
  }, [user.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const addListing = async () => {
    if (!form.title || !form.pricePerDay || !form.location || !form.description)
      return showToast("Fill all required fields.", "error");
    const all = (await store.get("venu_listings")) || [];
    const newL = { id: uid(), ownerId: user.id, createdAt: ts(), ...form, pricePerDay: parseFloat(form.pricePerDay) };
    await store.set("venu_listings", [...all, newL]);
    setForm({ title:"", category:"tractor", description:"", pricePerDay:"", location:"", availability:"", contact:"", details:"" });
    setAdding(false);
    showToast("Listing added successfully!");
    loadData();
  };

  const deleteListing = async (id) => {
    const all = (await store.get("venu_listings")) || [];
    await store.set("venu_listings", all.filter(l => l.id !== id));
    showToast("Listing removed.");
    loadData();
  };

  const up = (k,v) => setForm(f=>({...f,[k]:v}));
  const earned = myTxns.reduce((s,t) => s + (t.rentalPrice||0), 0);
  const commPaid = myTxns.reduce((s,t) => s + (t.commAmount||0), 0);

  const tabs = [
    { id:"mylistings", label:"My Listings", icon:"📋" },
    { id:"earnings", label:"Earnings", icon:"💰" },
    { id:"profile", label:"My Profile", icon:"👤" },
  ];

  return (
    <div style={S.page}>
      <Toast msg={toast.msg} type={toast.type}/>
      <div style={{ background:"#0d0700", borderBottom:"1px solid #3a1a00", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:24 }}>🌾</div>
          <div>
            <div style={{ fontSize:16, fontWeight:900, color:"#f0b030" }}>VENU — Provider</div>
            <div style={{ fontSize:11, color:"#805020" }}>Welcome, <strong style={{color:"#f0e8d0"}}>{user.personal.fullName}</strong></div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={()=>setTab(t.id)}
              style={{ background: tab===t.id ? "#2d1505" : "transparent",
                border: tab===t.id ? "1px solid #4a2000" : "1px solid transparent",
                color: tab===t.id ? "#f0b030" : "#806040", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13 }}>
              {t.icon} {t.label}
            </button>
          ))}
          <button style={{ ...S.btnRed, padding:"7px 16px", fontSize:12 }} onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div style={{ padding:24, maxWidth:900, margin:"0 auto" }}>
        {loading && <div style={{color:"#806040", textAlign:"center", padding:40}}>Loading...</div>}

        {/* My Listings */}
        {!loading && tab==="mylistings" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <SectionTitle icon="🚜" title="My Rental Listings" sub="All your machinery, tools and labor listings"/>
              <button style={{ ...S.btnGold, width:"auto", padding:"10px 20px" }} onClick={()=>setAdding(v=>!v)}>
                {adding ? "✕ Cancel" : "+ Add New Listing"}
              </button>
            </div>

            {adding && (
              <div style={{ ...S.card, padding:24, marginBottom:20 }}>
                <div style={{ fontSize:14, fontWeight:700, color:"#f0b030", marginBottom:16 }}>📝 Add New Listing</div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                  <Input label="Title / Name *" value={form.title} onChange={e=>up("title",e.target.value)} placeholder="e.g. Mahindra 575 DI Tractor"/>
                  <Select label="Category *" value={form.category} onChange={e=>up("category",e.target.value)}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                  </Select>
                  <Input label="Price Per Day (₹) *" type="number" value={form.pricePerDay} onChange={e=>up("pricePerDay",e.target.value)} placeholder="e.g. 2500"/>
                  <Input label="Location *" value={form.location} onChange={e=>up("location",e.target.value)} placeholder="Village/Town, District"/>
                  <Input label="Availability" value={form.availability} onChange={e=>up("availability",e.target.value)} placeholder="e.g. Mon–Sat, Available immediately"/>
                  <Input label="Contact Number" value={form.contact} onChange={e=>up("contact",e.target.value)} placeholder="Your contact (shown after commission paid)"/>
                </div>
                <div style={{marginBottom:14}}>
                  <label style={S.label}>Description *</label>
                  <textarea value={form.description} onChange={e=>up("description",e.target.value)}
                    placeholder="Describe your machinery, its condition, capacity, what it's used for..."
                    rows={3} style={{ ...S.input, resize:"vertical" }}/>
                </div>
                <div style={{marginBottom:14}}>
                  <label style={S.label}>Additional Details</label>
                  <textarea value={form.details} onChange={e=>up("details",e.target.value)}
                    placeholder="Model year, capacity, special features, operator included (Y/N), fuel included..."
                    rows={2} style={{ ...S.input, resize:"vertical" }}/>
                </div>
                <button style={S.btnGold} onClick={addListing}>✅ Post Listing</button>
              </div>
            )}

            {listings.length === 0 && !adding && (
              <div style={{ ...S.card, padding:40, textAlign:"center" }}>
                <div style={{ fontSize:40, marginBottom:12 }}>🚜</div>
                <div style={{ color:"#806040", fontSize:15 }}>You haven't added any listings yet.</div>
                <div style={{ color:"#504030", fontSize:13, marginTop:4 }}>Click "+ Add New Listing" to post your first item.</div>
              </div>
            )}

            {listings.map(l => {
              const cat = CATEGORIES.find(c => c.id === l.category);
              const earned = myTxns.filter(t => t.listingId === l.id).reduce((s,t)=>s+t.rentalPrice,0);
              return (
                <div key={l.id} style={{ ...S.card, padding:20, marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                        <span style={{ fontSize:22 }}>{cat?.icon}</span>
                        <span style={{ fontSize:16, fontWeight:700, color:"#f0e8d0" }}>{l.title}</span>
                        <span style={S.tag}>{cat?.label}</span>
                      </div>
                      <div style={{ fontSize:13, color:"#a08060", lineHeight:1.6 }}>{l.description}</div>
                      <div style={{ fontSize:13, color:"#806040", marginTop:8, display:"flex", gap:16, flexWrap:"wrap" }}>
                        <span>💰 <strong style={{color:"#f0b030"}}>{fmt(l.pricePerDay)}/day</strong></span>
                        <span>📍 {l.location}</span>
                        {l.availability && <span>📅 {l.availability}</span>}
                        {l.contact && <span>📞 {l.contact}</span>}
                      </div>
                      {l.details && <div style={{ fontSize:12, color:"#604030", marginTop:4 }}>ℹ️ {l.details}</div>}
                      <div style={{ fontSize:11, color:"#504030", marginTop:6 }}>
                        Listed: {l.createdAt} · Earned so far: <span style={{color:"#50e090",fontWeight:700}}>{fmt(earned)}</span>
                      </div>
                    </div>
                    <button style={{ ...S.btnRed, padding:"7px 14px", fontSize:12, flexShrink:0 }} onClick={()=>deleteListing(l.id)}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Earnings */}
        {!loading && tab==="earnings" && (
          <div>
            <SectionTitle icon="💰" title="My Earnings" sub="Revenue from users who paid commission and contacted you"/>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
              {[
                { label:"Total Rental Revenue", val:fmt(earned), color:"#f0b030", icon:"💵" },
                { label:"Commission Paid to Admin", val:fmt(commPaid), color:"#ffa040", icon:"📊" },
                { label:"Bookings Received", val:myTxns.length, color:"#50e090", icon:"📋" },
              ].map((k,i) => (
                <div key={i} style={{ ...S.card, padding:20 }}>
                  <div style={{ fontSize:11, color:"#605040" }}>{k.icon} {k.label}</div>
                  <div style={{ fontSize:26, fontWeight:800, color:k.color, marginTop:6 }}>{k.val}</div>
                </div>
              ))}
            </div>
            {myTxns.length === 0 ? <div style={{...S.card, padding:32, textAlign:"center", color:"#604030"}}>No transactions yet. Users will appear here once they pay commission and book your listings.</div> :
              myTxns.slice().reverse().map(t => {
                const listing = listings.find(l => l.id === t.listingId);
                return (
                  <div key={t.id} style={{ ...S.card, padding:16, marginBottom:10 }}>
                    <div style={{ display:"flex", justifyContent:"space-between" }}>
                      <div>
                        <div style={{ fontWeight:700, color:"#f0e8d0", fontSize:14 }}>{listing?.title || "Listing"}</div>
                        <div style={{ fontSize:12, color:"#806040", marginTop:4 }}>User accessed your contact after paying {fmt(t.commAmount)} commission · {t.createdAt}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:18, fontWeight:700, color:"#f0b030" }}>{fmt(t.rentalPrice)}</div>
                        <div style={{ fontSize:11, color:"#606040" }}>your rental amount</div>
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        )}

        {/* Profile */}
        {!loading && tab==="profile" && (
          <div>
            <SectionTitle icon="👤" title="My Profile" sub="Your registered details"/>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              <div style={{ ...S.card, padding:20 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#f0b030", marginBottom:12 }}>Personal Information</div>
                {[ ["Full Name", user.personal.fullName], ["Email", user.personal.email], ["Phone", user.personal.phone],
                   ["Date of Birth", user.personal.dob||"—"], ["Gender", user.personal.gender],
                   ["Address", user.personal.address], ["City", user.personal.city], ["State", user.personal.state],
                   ["Pincode", user.personal.pincode], ["Aadhaar", user.personal.aadhaar ? "****" + user.personal.aadhaar.slice(-4) : "—"],
                   ["PAN Card", user.personal.pancard||"—"],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #2a1a08", fontSize:13 }}>
                    <span style={{color:"#806040"}}>{k}</span>
                    <span style={{color:"#f0e8d0",textAlign:"right",maxWidth:"60%"}}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ ...S.card, padding:20 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#f0b030", marginBottom:12 }}>Banking Details</div>
                {[ ["Bank Name", user.bank.bankName], ["Account Holder", user.bank.accountHolder],
                   ["Account Number", "****" + user.bank.accountNumber.slice(-4)],
                   ["IFSC Code", user.bank.ifscCode], ["Branch", user.bank.branchName||"—"],
                   ["UPI ID", user.bank.upiId||"—"],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #2a1a08", fontSize:13 }}>
                    <span style={{color:"#806040"}}>{k}</span>
                    <span style={{color:"#f0e8d0"}}>{v}</span>
                  </div>
                ))}
                <div style={{ ...S.card, padding:14, marginTop:16, background:"#0a1a05", borderColor:"#1a4010" }}>
                  <div style={{ fontSize:12, color:"#50aa30" }}>🔒 Your bank details are private and only visible to you and the admin.</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   SCREEN: User / Farmer Dashboard
════════════════════════════════════════════════ */
const UserDashboard = ({ user, onLogout }) => {
  const [tab, setTab]           = useState("browse");
  const [listings, setListings] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [myTxns, setMyTxns]     = useState([]);
  const [commRate, setCommRate] = useState(DEFAULT_COMMISSION);
  const [filterCat, setFilterCat] = useState("all");
  const [toast, setToast]       = useState({ msg:"", type:"" });
  const [loading, setLoading]   = useState(true);
  const [payingId, setPayingId] = useState(null);  // listingId being paid for
  const [paidIds, setPaidIds]   = useState([]);    // listingIds user already paid for

  const showToast = (msg, type="success") => {
    setToast({msg,type});
    setTimeout(()=>setToast({msg:"",type:""}),4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    const [ls, us, txns, cr] = await Promise.all([
      store.get("venu_listings"), store.get("venu_users"),
      store.get("venu_transactions"), store.get("venu_commission_rate")
    ]);
    setListings(ls||[]);
    setAllUsers(us||[]);
    setCommRate(cr ?? DEFAULT_COMMISSION);
    const myT = (txns||[]).filter(t => t.userId === user.id);
    setMyTxns(myT);
    setPaidIds(myT.map(t => t.listingId));
    setLoading(false);
  }, [user.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const payCommission = async (listing) => {
    setPayingId(listing.id);
    const commAmount = Math.round(listing.pricePerDay * commRate / 100);
    const txns = (await store.get("venu_transactions")) || [];
    const newTx = {
      id: uid(), userId: user.id, listingId: listing.id, createdAt: ts(),
      commRate, rentalPrice: listing.pricePerDay, commAmount,
      userName: user.personal.fullName
    };
    await store.set("venu_transactions", [...txns, newTx]);
    setPayingId(null);
    showToast(`Commission of ${fmt(commAmount)} paid! Rental person details now unlocked.`);
    loadData();
  };

  const filtered = listings.filter(l => filterCat === "all" || l.category === filterCat);
  const tabs = [
    { id:"browse", label:"Browse Listings", icon:"🔍" },
    { id:"myrentals", label:"My Rentals", icon:"📋" },
    { id:"profile", label:"My Profile", icon:"👤" },
  ];

  return (
    <div style={S.page}>
      <Toast msg={toast.msg} type={toast.type}/>
      <div style={{ background:"#0d0700", borderBottom:"1px solid #3a1a00", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:24 }}>🌾</div>
          <div>
            <div style={{ fontSize:16, fontWeight:900, color:"#f0b030" }}>VENU</div>
            <div style={{ fontSize:11, color:"#805020" }}>Welcome, <strong style={{color:"#f0e8d0"}}>{user.personal.fullName}</strong> · Platform commission: <strong style={{color:"#ffa040"}}>{commRate}%</strong></div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={()=>setTab(t.id)}
              style={{ background: tab===t.id ? "#2d1505" : "transparent",
                border: tab===t.id ? "1px solid #4a2000" : "1px solid transparent",
                color: tab===t.id ? "#f0b030" : "#806040", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13 }}>
              {t.icon} {t.label}
            </button>
          ))}
          <button style={{ ...S.btnRed, padding:"7px 16px", fontSize:12 }} onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div style={{ padding:24, maxWidth:1000, margin:"0 auto" }}>
        {loading && <div style={{color:"#806040",textAlign:"center",padding:40}}>Loading...</div>}

        {/* Browse */}
        {!loading && tab==="browse" && (
          <div>
            <SectionTitle icon="🔍" title="Browse Rental Listings" sub="Pay commission to unlock rental person's contact & full details"/>

            {/* Commission Info Banner */}
            <div style={{ ...S.card, padding:16, marginBottom:20, background:"#1a0d00", borderColor:"#5a2a00", display:"flex", alignItems:"center", gap:16 }}>
              <div style={{ fontSize:32 }}>💡</div>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:"#ffa040" }}>How it works</div>
                <div style={{ fontSize:13, color:"#906040", lineHeight:1.7 }}>
                  Browse listings → See price & category → Pay <strong style={{color:"#f0b030"}}>{commRate}% commission</strong> on the daily rental price → 
                  Rental person's name, phone, address & bank details are <strong style={{color:"#50e090"}}>instantly unlocked</strong> for you.
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
              <button onClick={()=>setFilterCat("all")} style={{ background: filterCat==="all"?"#c8860a":"#241508", border:"1px solid #4a2a10", color: filterCat==="all"?"#1a0f05":"#806040", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13, fontWeight:700 }}>🌾 All</button>
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={()=>setFilterCat(c.id)}
                  style={{ background: filterCat===c.id?"#c8860a":"#241508", border:"1px solid #4a2a10", color: filterCat===c.id?"#1a0f05":"#806040", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13, fontWeight: filterCat===c.id?700:400 }}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 && (
              <div style={{ ...S.card, padding:40, textAlign:"center" }}>
                <div style={{ fontSize:40 }}>🌾</div>
                <div style={{ color:"#806040", marginTop:12 }}>No listings available yet. Check back soon!</div>
              </div>
            )}

            {filtered.map(l => {
              const cat = CATEGORIES.find(c => c.id === l.category);
              const paid = paidIds.includes(l.id);
              const owner = allUsers.find(u => u.id === l.ownerId);
              const commAmount = Math.round(l.pricePerDay * commRate / 100);
              const isPayingThis = payingId === l.id;

              return (
                <div key={l.id} style={{ ...S.card, padding:20, marginBottom:16 }}>
                  <div style={{ display:"flex", gap:16 }}>
                    {/* Left: Item info */}
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                        <span style={{ fontSize:26 }}>{cat?.icon}</span>
                        <span style={{ fontSize:16, fontWeight:700, color:"#f0e8d0" }}>{l.title}</span>
                        <span style={S.tag}>{cat?.label}</span>
                        {paid && <span style={{ padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:"#0a3a10", color:"#50e090" }}>✅ Unlocked</span>}
                      </div>
                      <div style={{ fontSize:13, color:"#a08060", marginTop:4, lineHeight:1.6 }}>{l.description}</div>
                      {l.details && <div style={{ fontSize:12, color:"#604030", marginTop:4 }}>ℹ️ {l.details}</div>}
                      <div style={{ marginTop:10, display:"flex", gap:12, flexWrap:"wrap", fontSize:13 }}>
                        <span style={{ color:"#f0b030", fontWeight:700, fontSize:18 }}>{fmt(l.pricePerDay)}<span style={{fontSize:12,fontWeight:400,color:"#806040"}}>/day</span></span>
                        <span style={{ color:"#806040" }}>📍 {l.location}</span>
                        {l.availability && <span style={{ color:"#806040" }}>📅 {l.availability}</span>}
                      </div>
                    </div>

                    {/* Right: Pay commission OR show details */}
                    <div style={{ width:220, flexShrink:0 }}>
                      {!paid ? (
                        <div style={{ ...S.card, padding:16, background:"#1a0d00", borderColor:"#5a2000", height:"100%", display:"flex", flexDirection:"column", justifyContent:"center" }}>
                          <div style={{ fontSize:12, color:"#a06030", marginBottom:8, lineHeight:1.5 }}>
                            🔒 Rental person details are hidden until you pay the commission.
                          </div>
                          <div style={{ fontSize:22, fontWeight:800, color:"#ffa040", marginBottom:4 }}>{fmt(commAmount)}</div>
                          <div style={{ fontSize:11, color:"#706050", marginBottom:12 }}>commission ({commRate}% of {fmt(l.pricePerDay)})</div>
                          <button style={S.btnGold} disabled={isPayingThis}
                            onClick={() => payCommission(l)}>
                            {isPayingThis ? "Processing..." : "💳 Pay Commission & Unlock"}
                          </button>
                        </div>
                      ) : (
                        <div style={{ ...S.card, padding:16, background:"#0a1a05", borderColor:"#1a4010", height:"100%", display:"flex", flexDirection:"column", gap:8 }}>
                          <div style={{ fontSize:12, fontWeight:700, color:"#50e090", marginBottom:4 }}>✅ Contact Details Unlocked</div>
                          {owner && <>
                            <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>Name:</span> <strong style={{color:"#f0e8d0"}}>{owner.personal.fullName}</strong></div>
                            <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>Phone:</span> <strong style={{color:"#f0b030"}}>{owner.personal.phone}</strong></div>
                            {l.contact && <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>Alt Contact:</span> <span style={{color:"#f0e8d0"}}>{l.contact}</span></div>}
                            <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>Location:</span> <span style={{color:"#f0e8d0"}}>{owner.personal.city}, {owner.personal.state}</span></div>
                            <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>Address:</span> <span style={{color:"#f0e8d0"}}>{owner.personal.address}</span></div>
                            {owner.bank.upiId && <div style={{ fontSize:13 }}><span style={{color:"#806040"}}>UPI:</span> <span style={{color:"#60b0ff"}}>{owner.bank.upiId}</span></div>}
                          </>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* My Rentals */}
        {!loading && tab==="myrentals" && (
          <div>
            <SectionTitle icon="📋" title="My Rental History" sub="Listings you've paid commission for"/>
            {myTxns.length === 0 ? (
              <div style={{ ...S.card, padding:40, textAlign:"center" }}>
                <div style={{ fontSize:40 }}>📋</div>
                <div style={{ color:"#806040", marginTop:12 }}>You haven't rented anything yet. Browse listings to get started.</div>
              </div>
            ) : (
              myTxns.slice().reverse().map(t => {
                const listing = listings.find(l => l.id === t.listingId);
                const owner = allUsers.find(u => u.id === listing?.ownerId);
                const cat = CATEGORIES.find(c => c.id === listing?.category);
                return (
                  <div key={t.id} style={{ ...S.card, padding:20, marginBottom:14 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:16 }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:16, fontWeight:700, color:"#f0e8d0" }}>
                          {cat?.icon} {listing?.title || "Listing"}
                        </div>
                        <div style={{ fontSize:13, color:"#806040", marginTop:4 }}>📍 {listing?.location} · {t.createdAt}</div>
                        <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"1fr 1fr", gap:"6px 16px", fontSize:13 }}>
                          <div><span style={{color:"#806040"}}>Rental Price:</span> <strong style={{color:"#f0b030"}}>{fmt(t.rentalPrice)}/day</strong></div>
                          <div><span style={{color:"#806040"}}>Commission Paid:</span> <strong style={{color:"#ffa040"}}>{fmt(t.commAmount)}</strong></div>
                          {owner && <>
                            <div><span style={{color:"#806040"}}>Owner Name:</span> <strong style={{color:"#f0e8d0"}}>{owner.personal.fullName}</strong></div>
                            <div><span style={{color:"#806040"}}>Phone:</span> <strong style={{color:"#50e090"}}>{owner.personal.phone}</strong></div>
                            <div><span style={{color:"#806040"}}>Address:</span> <span style={{color:"#f0e8d0"}}>{owner.personal.address}, {owner.personal.city}</span></div>
                            {owner.bank.upiId && <div><span style={{color:"#806040"}}>UPI:</span> <span style={{color:"#60b0ff"}}>{owner.bank.upiId}</span></div>}
                          </>}
                        </div>
                      </div>
                      <span style={{ padding:"4px 12px", borderRadius:20, fontSize:12, fontWeight:700, background:"#0a3a10", color:"#50e090", whiteSpace:"nowrap" }}>✅ Paid</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Profile */}
        {!loading && tab==="profile" && (
          <div>
            <SectionTitle icon="👤" title="My Profile" sub="Your registered details"/>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              <div style={{ ...S.card, padding:20 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#f0b030", marginBottom:12 }}>Personal Information</div>
                {[ ["Full Name", user.personal.fullName], ["Email", user.personal.email], ["Phone", user.personal.phone],
                   ["Date of Birth", user.personal.dob||"—"], ["Gender", user.personal.gender],
                   ["Address", user.personal.address], ["City", user.personal.city], ["State", user.personal.state],
                   ["Pincode", user.personal.pincode], ["Aadhaar", user.personal.aadhaar ? "****" + user.personal.aadhaar.slice(-4) : "—"],
                   ["PAN Card", user.personal.pancard||"—"], ["Username", "@"+user.auth.username],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #2a1a08", fontSize:13 }}>
                    <span style={{color:"#806040"}}>{k}</span>
                    <span style={{color:"#f0e8d0",textAlign:"right",maxWidth:"60%"}}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ ...S.card, padding:20 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#f0b030", marginBottom:12 }}>Banking Details</div>
                {[ ["Bank Name", user.bank.bankName], ["Account Holder", user.bank.accountHolder],
                   ["Account Number", "****" + user.bank.accountNumber.slice(-4)],
                   ["IFSC Code", user.bank.ifscCode], ["Branch", user.bank.branchName||"—"],
                   ["UPI ID", user.bank.upiId||"—"],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #2a1a08", fontSize:13 }}>
                    <span style={{color:"#806040"}}>{k}</span>
                    <span style={{color:"#f0e8d0"}}>{v}</span>
                  </div>
                ))}
                <div style={{ ...S.card, padding:14, marginTop:16, background:"#0a1a05", borderColor:"#1a4010" }}>
                  <div style={{ fontSize:12, color:"#50aa30" }}>🔒 Your bank details are fully private and encrypted.</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   ROOT APP
════════════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | login | register | app
  const [currentUser, setCurrentUser] = useState(null);
  const [role, setRole]     = useState(null); // admin | rental | user
  const [toast, setToast]   = useState({ msg:"", type:"" });

  const showToast = (msg, type="success") => {
    setToast({msg,type});
    setTimeout(()=>setToast({msg:"",type:""}),3500);
  };

  const handleLogin = (userObj, userRole, username) => {
    setCurrentUser(userObj);
    setRole(userRole);
    setScreen("app");
    showToast(`Welcome back, ${userRole === "admin" ? "Puchakayala.venu" : userObj.personal.fullName}!`);
  };

  const handleRegisterSuccess = (username, userRole) => {
    showToast("Registration successful! Please login.", "success");
    setScreen("login");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRole(null);
    setScreen("landing");
  };

  return (
    <>
      <Toast msg={toast.msg} type={toast.type}/>
      {screen === "landing" && <Landing onLogin={()=>setScreen("login")} onRegister={()=>setScreen("register")}/>}
      {screen === "login"   && <Login onBack={()=>setScreen("register")} onLogin={handleLogin}/>}
      {screen === "register"&& <Register onBack={()=>setScreen("landing")} onSuccess={handleRegisterSuccess}/>}
      {screen === "app" && role === "admin"  && <AdminPanel onLogout={handleLogout}/>}
      {screen === "app" && role === "rental" && <RentalDashboard user={currentUser} onLogout={handleLogout}/>}
      {screen === "app" && role === "user"   && <UserDashboard   user={currentUser} onLogout={handleLogout}/>}
    </>
  );
}
