import { useState, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Area, AreaChart
} from "recharts";
import { monthly, categories, topProducts, regions } from "./data/salesData";

const COLORS = ["#4F46E5","#10B981","#F59E0B","#EF4444","#8B5CF6","#06B6D4"];

const fmt = (n) =>
  n >= 1000000 ? `$${(n/1000000).toFixed(1)}M`
  : n >= 1000 ? `$${(n/1000).toFixed(0)}K`
  : `$${n}`;

const fmtN = (n) => n >= 1000 ? `${(n/1000).toFixed(1)}K` : n;

function KPI({ label, value, sub, color }) {
  return (
    <div style={{
      background:"#fff", border:"1px solid #E5E7EB",
      borderRadius:12, padding:"18px 20px",
      borderTop:`3px solid ${color}`
    }}>
      <p style={{margin:"0 0 6px",fontSize:11,fontWeight:600,
        letterSpacing:"0.07em",color:"#9CA3AF",textTransform:"uppercase"}}>{label}</p>
      <p style={{margin:"0 0 4px",fontSize:26,fontWeight:700,color:"#111827"}}>{value}</p>
      <p style={{margin:0,fontSize:12,
        color: sub.startsWith("+") ? "#10B981" : sub.startsWith("-") ? "#EF4444" : "#6B7280"
      }}>{sub}</p>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#1F2937",borderRadius:8,padding:"10px 14px",
      fontSize:12,color:"#F9FAFB",boxShadow:"0 4px 16px rgba(0,0,0,0.3)"}}>
      <p style={{margin:"0 0 6px",fontWeight:600}}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{margin:"2px 0",color:p.color}}>
          {p.name}: <strong>
            {p.name?.toLowerCase().includes("revenue") || p.name === "Target"
              ? fmt(p.value) : p.value?.toLocaleString()}
          </strong>
        </p>
      ))}
    </div>
  );
}

export default function App() {
  const [range, setRange] = useState("12M");
  const [tab, setTab] = useState("overview");

  const months = useMemo(() =>
    monthly.slice(-({ "3M":3,"6M":6,"12M":12 }[range])), [range]);

  const totalRevenue = months.reduce((s,m) => s + m.revenue, 0);
  const totalOrders  = months.reduce((s,m) => s + m.orders, 0);
  const avgOrder     = Math.round(totalRevenue / totalOrders);
  const totalReturns = months.reduce((s,m) => s + m.returns, 0);

  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#F9FAFB",minHeight:"100vh",paddingBottom:40}}>
      {/* Header */}
      <div style={{background:"#fff",borderBottom:"1px solid #E5E7EB",
        padding:"16px 28px",display:"flex",justifyContent:"space-between",
        alignItems:"center",flexWrap:"wrap",gap:12}}>
        <div>
          <h1 style={{margin:0,fontSize:20,fontWeight:700,color:"#111827"}}>Sales Analytics</h1>
          <p style={{margin:0,fontSize:12,color:"#9CA3AF"}}>Jan – Dec 2024 · All regions</p>
        </div>
        <div style={{display:"flex",gap:6,background:"#F3F4F6",borderRadius:8,padding:3}}>
          {["3M","6M","12M"].map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",
              fontSize:12,fontWeight:600,
              background: range===r ? "#4F46E5":"transparent",
              color: range===r ? "#fff":"#6B7280"
            }}>{r}</button>
          ))}
        </div>
      </div>

      <div style={{padding:"20px 28px"}}>
        {/* KPIs */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginBottom:24}}>
          <KPI label="Total Revenue"   value={fmt(totalRevenue)}  sub="+18.4% vs last period" color="#4F46E5"/>
          <KPI label="Total Orders"    value={fmtN(totalOrders)}  sub="+12.1% vs last period" color="#10B981"/>
          <KPI label="Avg Order Value" value={`$${avgOrder}`}     sub="+5.6% vs last period"  color="#F59E0B"/>
          <KPI label="Return Rate"     value={`${((totalReturns/totalOrders)*100).toFixed(1)}%`} sub="-0.8pp improvement" color="#EF4444"/>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:4,marginBottom:20,borderBottom:"2px solid #E5E7EB"}}>
          {["overview","products","regions","categories"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:"8px 16px",border:"none",background:"transparent",
              cursor:"pointer",fontSize:13,fontWeight:600,textTransform:"capitalize",
              color: tab===t ? "#4F46E5":"#9CA3AF",
              borderBottom: tab===t ? "2px solid #4F46E5":"2px solid transparent",
              marginBottom:-2
            }}>{t}</button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:16}}>
            <div style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,padding:"18px 20px",gridColumn:"1/-1"}}>
              <p style={{margin:"0 0 16px",fontWeight:700,fontSize:14,color:"#111827"}}>Revenue vs Target</p>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={months}>
                  <defs>
                    <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#4F46E5" stopOpacity={0.15}/>
                      <stop offset="90%" stopColor="#4F46E5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:11,fill:"#9CA3AF"}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`$${v/1000}K`} tick={{fontSize:11,fill:"#9CA3AF"}} axisLine={false} tickLine={false} width={52}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Legend wrapperStyle={{fontSize:12,paddingTop:8}}/>
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#4F46E5" strokeWidth={2.5} fill="url(#rg)" dot={false}/>
                  <Line type="monotone" dataKey="target" name="Target" stroke="#9CA3AF" strokeWidth={1.5} strokeDasharray="5 5" dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,padding:"18px 20px"}}>
              <p style={{margin:"0 0 16px",fontWeight:700,fontSize:14,color:"#111827"}}>Monthly Orders</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={months} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false}/>
                  <XAxis dataKey="month" tick={{fontSize:11,fill:"#9CA3AF"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:"#9CA3AF"}} axisLine={false} tickLine={false} width={36}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="orders" name="Orders" fill="#10B981" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,padding:"18px 20px"}}>
              <p style={{margin:"0 0 16px",fontWeight:700,fontSize:14,color:"#111827"}}>Sales by category</p>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={categories} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                      {categories.map((_,i)=><Cell key={i} fill={COLORS[i]}/>)}
                    </Pie>
                    <Tooltip formatter={v=>`${v}%`}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{flex:1}}>
                  {categories.map((c,i)=>(
                    <div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:8,height:8,borderRadius:"50%",background:COLORS[i]}}/>
                        <span style={{fontSize:12,color:"#374151"}}>{c.name}</span>
                      </div>
                      <span style={{fontSize:12,fontWeight:600,color:"#111827"}}>{c.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {tab === "products" && (
          <div style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,overflow:"hidden"}}>
            <div style={{padding:"16px 20px",borderBottom:"1px solid #F3F4F6",display:"flex",justifyContent:"space-between"}}>
              <p style={{margin:0,fontWeight:700,fontSize:14,color:"#111827"}}>Top products</p>
              <span style={{fontSize:12,color:"#9CA3AF"}}>{topProducts.length} products</span>
            </div>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead>
                <tr style={{background:"#F9FAFB"}}>
                  {["Product","Units sold","Revenue","Growth",""].map(h=>(
                    <th key={h} style={{padding:"10px 20px",textAlign:"left",fontWeight:600,
                      fontSize:11,color:"#9CA3AF",letterSpacing:"0.05em",textTransform:"uppercase"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p,i)=>(
                  <tr key={i} style={{borderTop:"1px solid #F3F4F6"}}>
                    <td style={{padding:"12px 20px",fontWeight:600,color:"#111827"}}>{p.name}</td>
                    <td style={{padding:"12px 20px",color:"#374151"}}>{p.sales.toLocaleString()}</td>
                    <td style={{padding:"12px 20px",fontWeight:500,color:"#374151"}}>{fmt(p.revenue)}</td>
                    <td style={{padding:"12px 20px"}}>
                      <span style={{padding:"2px 8px",borderRadius:20,fontSize:11,fontWeight:700,
                        background:p.growth>0?"#D1FAE5":"#FEE2E2",
                        color:p.growth>0?"#065F46":"#991B1B"}}>
                        {p.growth>0?"+":""}{p.growth}%
                      </span>
                    </td>
                    <td style={{padding:"12px 20px",width:130}}>
                      <div style={{background:"#F3F4F6",borderRadius:4,height:6}}>
                        <div style={{height:"100%",borderRadius:4,background:COLORS[i%COLORS.length],
                          width:`${Math.round((p.revenue/topProducts[0].revenue)*100)}%`}}/>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Regions */}
        {tab === "regions" && (
          <div style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,padding:"18px 20px"}}>
            <p style={{margin:"0 0 16px",fontWeight:700,fontSize:14,color:"#111827"}}>Revenue by region — quarterly</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={regions} barSize={22} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false}/>
                <XAxis dataKey="region" tick={{fontSize:12,fill:"#6B7280"}} axisLine={false} tickLine={false}/>
                <YAxis tickFormatter={v=>`$${v/1000}K`} tick={{fontSize:11,fill:"#9CA3AF"}} axisLine={false} tickLine={false} width={52}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Legend wrapperStyle={{fontSize:12,paddingTop:12}}/>
                <Bar dataKey="q1" name="Q1" fill="#C7D2FE" radius={[3,3,0,0]}/>
                <Bar dataKey="q2" name="Q2" fill="#818CF8" radius={[3,3,0,0]}/>
                <Bar dataKey="q3" name="Q3" fill="#4F46E5" radius={[3,3,0,0]}/>
                <Bar dataKey="q4" name="Q4" fill="#312E81" radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Categories */}
        {tab === "categories" && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
            {categories.map((c,i)=>(
              <div key={i} style={{background:"#fff",border:"1px solid #E5E7EB",borderRadius:12,padding:"18px 20px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                  <div>
                    <p style={{margin:0,fontWeight:700,fontSize:15,color:"#111827"}}>{c.name}</p>
                    <p style={{margin:"4px 0 0",fontSize:12,color:"#9CA3AF"}}>{c.value}% of total</p>
                  </div>
                  <div style={{width:38,height:38,borderRadius:10,
                    background:COLORS[i]+"22",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <div style={{width:14,height:14,borderRadius:3,background:COLORS[i]}}/>
                  </div>
                </div>
                <p style={{margin:"0 0 10px",fontSize:24,fontWeight:700,color:"#111827"}}>{fmt(c.revenue)}</p>
                <div style={{background:"#F3F4F6",borderRadius:6,height:6}}>
                  <div style={{height:"100%",borderRadius:6,background:COLORS[i],width:`${c.value}%`}}/>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
