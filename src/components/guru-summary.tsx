import { Users, BadgeCheck, CircleMinus, ChartNoAxesCombined, School, ArrowUpRight } from 'lucide-react'
import { summarize, type Guru } from '@/lib/guru-rules'
export function GuruSummary({guru}:{guru:Guru[]}) {
 const s=summarize(guru)
 const items=[{label:'Total Guru',value:s.total,icon:Users,foot:`Terdaftar di ${s.schools.length} sekolah`,tint:'info'},{label:'Berhak Sertifikat',value:s.berhak,icon:BadgeCheck,foot:`${s.percent}% dari total guru`,tint:''},{label:'Tidak Berhak',value:s.tidak,icon:CircleMinus,foot:`${100-(s.total?s.percent:100)}% dari total guru`,tint:'warning'},{label:'Persentase Berhak',value:`${s.percent}%`,icon:ChartNoAxesCombined,foot:'Dari keseluruhan data guru',tint:''}]
 return <div className="stats-grid">{items.map((item,i)=><article className="stat-card" key={item.label}><div className="stat-top"><span>{item.label}</span><div className={`stat-icon ${item.tint}`}><item.icon size={17}/></div></div><strong>{item.value}</strong>{i===3?<div className="progress-track"><progress max={100} value={s.percent}/></div>:null}<small>{i===0?<School size={11}/>:i===1?<ArrowUpRight size={12}/>:null}{item.foot}</small></article>)}</div>
}
export function StatusBadge({status}:{status:string}) { return <span className={`status-badge ${status==='Berhak'?'eligible':''}`}>{status}</span> }
