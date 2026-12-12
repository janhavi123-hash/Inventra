import { useId } from "react";
import { currency } from "../utils/analytics";

export default function SalesAreaChart({ points }) {
  const id = useId().replaceAll(":", "");
  if (!points.length) return <div className="chart-empty">No sales records in this period.</div>;
  const width = 760, height = 270, left = 58, right = 18, top = 20, bottom = 42;
  const max = Math.max(...points.map((point) => point.amount), 1);
  const x = (index) => left + (points.length < 2 ? 0 : index * (width-left-right)/(points.length-1));
  const y = (value) => top + (max-value)/max*(height-top-bottom);
  const coords = points.map((point,index) => [x(index), y(point.amount)]);
  const line = coords.map(([px,py], index) => `${index ? "L" : "M"}${px},${py}`).join(" ");
  const area = `${line} L${x(points.length-1)},${height-bottom} L${left},${height-bottom} Z`;
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  return <div className="area-chart-wrap"><svg className="area-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Sales trend area chart">
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4f8b61" stopOpacity=".28"/><stop offset="100%" stopColor="#4f8b61" stopOpacity=".02"/></linearGradient></defs>
    {[0,.25,.5,.75,1].map((fraction) => { const yy=top+(height-top-bottom)*fraction; return <g key={fraction}><line x1={left} x2={width-right} y1={yy} y2={yy} stroke="#e9eee9"/><text x={left-8} y={yy+4} textAnchor="end">{currency(max*(1-fraction)).replace("₹", "₹")}</text></g>; })}
    <g className="chart-series"><path d={area} fill={`url(#${id})`} className="chart-area"/><path d={line} fill="none" stroke="#4f8b61" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="chart-line"/>
    {coords.map(([px,py], index) => <g key={points[index].key}><circle className="chart-point" style={{ animationDelay: `${index * 90}ms` }} cx={px} cy={py} r="4" fill="#fff" stroke="#4f8b61" strokeWidth="2"><title>{points[index].date.toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}: {currency(points[index].amount)}</title></circle>{index % labelEvery === 0 && <text x={px} y={height-12} textAnchor="middle">{points[index].date.toLocaleDateString("en-IN", { day:"numeric", month:"short" })}</text>}</g>)}</g>
  </svg></div>;
}
