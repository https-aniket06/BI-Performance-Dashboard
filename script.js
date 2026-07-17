
let raw=[], headers=[], numericCols=[], textCols=[], chart;
let currentSlide = 0;

function loadCSV(){
 const f=document.getElementById("csvFile").files[0];
 if(!f) return;

 const r=new FileReader();
 r.onload=e=>{
  const rows=e.target.result.trim().split("\n").map(r=>r.split(","));
  headers=rows[0];
  raw=rows.slice(1).map(r=>{
    let o={}; headers.forEach((h,i)=>o[h]=r[i]); return o;
  });
  detectTypes();
  populate();
  render();
 };
 r.readAsText(f);
}

function detectTypes(){
 numericCols=[]; textCols=[];
 headers.forEach(h=>{
  if(raw.every(d=>!isNaN(Number(d[h])))) numericCols.push(h);
  else textCols.push(h);
 });
}

function populate(){
 const d=document.getElementById("dimension");
 const m=document.getElementById("measure");
 d.innerHTML=""; m.innerHTML="";
 textCols.forEach(c=>d.innerHTML+=`<option>${c}</option>`);
 numericCols.forEach(c=>m.innerHTML+=`<option>${c}</option>`);
}

function render(){
 if(!numericCols.length || !textCols.length){
  document.getElementById("warning").innerText =
   "Dataset must contain at least one text and one numeric column.";
  return;
 }

 const dim=document.getElementById("dimension").value;
 const mea=document.getElementById("measure").value;

 let grouped={};
 raw.forEach(r=>{
  grouped[r[dim]]=(grouped[r[dim]]||0)+Number(r[mea]);
 });

 const labels=Object.keys(grouped);
 const values=Object.values(grouped);

 const total=values.reduce((a,b)=>a+b,0);
 const avg=(total/values.length).toFixed(2);

 document.getElementById("total").innerText=total.toFixed(2);
 document.getElementById("avg").innerText=avg;

 if(chart) chart.destroy();
 chart=new Chart(document.getElementById("chart"),{
  type:"bar",
  data:{labels,datasets:[{data:values}]}
 });

 buildTable(labels,values,dim,mea);
}

function buildTable(l,v,d,m){
 let h="<table><tr><th>"+d+"</th><th>"+m+"</th></tr>";
 l.forEach((x,i)=>h+=`<tr><td>${x}</td><td>${v[i]}</td></tr>`);
 h+="</table>";
 document.getElementById("table").innerHTML=h;
}

document.getElementById("dimension").onchange=render;
document.getElementById("measure").onchange=render;

/* Scroll-controlled carousel */
const carousel=document.getElementById("carousel");
carousel.addEventListener("wheel", e=>{
 e.preventDefault();
 currentSlide = e.deltaY > 0 ? 1 : 0;
 document.querySelector(".slides").style.transform =
  `translateX(-${currentSlide*100}%)`;
},{passive:false});
