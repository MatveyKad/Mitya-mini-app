/* Shared technical drawing, synthetic demo only. Dimensions are preliminary. */
(function(root){
"use strict";
const formatAmount=new Intl.NumberFormat("ru-RU");
function fmtCm(n){return formatAmount.format(Math.round(n*10)/10);}
function svgEl(parent,tag,attrs,label){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(label!==undefined)el.textContent=label;parent.appendChild(el);return el;}
function draw(svg,p,coords){
 const metric=Boolean(coords),pts=coords||p.points.map(q=>({x:q.x*500,y:q.y*700}));
 svg.replaceChildren();
 const xx=metric?[...new Set([0,p.width,...pts.map(q=>q.x)])].sort((a,b)=>a-b):[...new Set(pts.map(q=>q.x))].sort((a,b)=>a-b);
 const yy=metric?[...new Set([0,p.length,...pts.map(q=>q.y)])].sort((a,b)=>a-b):[...new Set(pts.map(q=>q.y))].sort((a,b)=>a-b);
 const minX=metric?0:xx[0],maxX=metric?p.width:xx.at(-1),minY=metric?0:yy[0],maxY=metric?p.length:yy.at(-1);
 const dw=Math.max(1,maxX-minX),dh=Math.max(1,maxY-minY);
 const gaps=a=>a.slice(1).map((v,i)=>v-a[i]).filter(v=>v>0);
 // Keep the drawing within a bounded canvas even for nearly coincident axes.
 const minGap=Math.min(...gaps(xx),...gaps(yy),Math.max(dw,dh));
 const scale=Math.min(590/dw,1100/dh);
 const left=205,top=145,w=dw*scale,h=dh*scale,W=Math.max(850,left+w+85),H=top+h+235;

 const x=v=>left+(v-minX)*scale,y=v=>top+(v-minY)*scale;
 svg.setAttribute("viewBox","0 0 "+W+" "+H);
 const add=(tag,attrs,label,parent=svg)=>svgEl(parent,tag,attrs,label);
 add("rect",{x:0,y:0,width:W,height:H,fill:"#fff"});
 const defs=add("defs",{}),arrow=add("marker",{id:"tech-arrow",markerWidth:6,markerHeight:6,refX:5.5,refY:3,orient:"auto-start-reverse"},undefined,defs);
 add("path",{d:"M0 0 L6 3 L0 6 Z",fill:"#222"},undefined,arrow);
 const line=(a,b,c,d,attrs={})=>add("line",{x1:a,y1:b,x2:c,y2:d,stroke:"#222","stroke-width":1.35,...attrs});
 const txt=(a,b,label,attrs={})=>add("text",{x:a,y:b,"text-anchor":"middle","font-size":15,fill:"#222",...attrs},label);
 const arrows={"marker-start":"url(#tech-arrow)","marker-end":"url(#tech-arrow)"};
 const axis={stroke:"#c3a04b","stroke-width":1.2,"stroke-dasharray":"14 5 2 5"};
 txt(W/2,24,"СВАЙНОЕ ПОЛЕ · ПРЕДВАРИТЕЛЬНЫЙ ЧЕРТЁЖ",{"font-size":19,fill:"#242286"});
 if(metric){
  const labelSize=17;
  for(const v of xx){line(x(v),top,x(v),top+h,axis);line(x(v),top-4,x(v),top-70);}
  let previousLabel=-Infinity;
  for(const v of yy){line(left,y(v),left+w,y(v),axis);line(left-115,y(v),left-5,y(v));add("circle",{cx:left-115,cy:y(v),r:2,fill:"#222"});if(y(v)-previousLabel>=24){txt(left-126,y(v)+5,fmtCm(v),{"font-size":labelSize,"text-anchor":"end"});previousLabel=y(v);}}
  for(let i=1;i<xx.length;i++){const a=xx[i-1],b=xx[i];if((b-a)*scale>=55){line(x(a),top-39,x(b),top-39,arrows);txt((x(a)+x(b))/2,top-49,fmtCm(b-a),{"font-size":labelSize});}}
  line(left,top-78,left+w,top-78,arrows);txt(left+w/2,top-89,fmtCm(p.width),{"font-size":19,class:"total-width"});
  line(left-115,top,left-115,top+h);
  for(let i=1;i<yy.length;i++){const a=yy[i-1],b=yy[i],my=(y(a)+y(b))/2;if((b-a)*scale>=44){line(left-48,y(a),left-48,y(b),arrows);txt(left-61,my,fmtCm(b-a),{"font-size":labelSize,transform:"rotate(-90 "+(left-61)+" "+my+")"});}}
  line(left-180,top,left-180,top+h,arrows);txt(left-192,top+h/2,fmtCm(p.length),{"font-size":19,class:"total-length",transform:"rotate(-90 "+(left-192)+" "+(top+h/2)+")"});
  
 }else{
  for(const v of xx)line(x(v),top,x(v),top+h,axis);
  for(const v of yy)line(left,y(v),left+w,y(v),axis);
  txt(W/2,top-40,"БЕЗ МАСШТАБА · РАЗМЕРЫ НЕ ОПРЕДЕЛЕНЫ",{"font-size":16});
 }
 // Full reference rectangle is not an outline of the foundation; no piles
 // are created at empty intersections.
 add("rect",{class:"reference-contour",x:left,y:top,width:w,height:h,fill:"none",stroke:"#222","stroke-width":1.3,"stroke-dasharray":"8 4"});
 if(metric){
  for(const v of xx)line(x(v),top+h,x(v),top+h+63,{stroke:"#555"});
  for(let i=1;i<xx.length;i++){const a=xx[i-1],b=xx[i];if((b-a)*scale>=55){line(x(a),top+h+35,x(b),top+h+35,arrows);txt((x(a)+x(b))/2,top+h+27,fmtCm(b-a),{"font-size":17});}}
  line(left,top+h+63,left+w,top+h+63,arrows);txt(left+w/2,top+h+55,fmtCm(p.width),{"font-size":18,class:"total-width"});
  txt(left+w/2,top+h+90,"Габаритный контур · пустые пересечения без свай",{"font-size":13,fill:"#555"});
 }
 const chosen=p.diagonals||[],labels=[];
 for(const [i,j] of p.diagonalPairs||[]){const a=pts[chosen[i]],b=pts[chosen[j]],ax=x(a.x),ay=y(a.y),bx=x(b.x),by=y(b.y),mx=(ax+bx)/2,my=(ay+by)/2;
  line(ax,ay,bx,by,{class:"selected-diagonal",stroke:"#242286","stroke-width":1.6,...arrows});
  const value=metric?fmtCm(Math.hypot(b.x-a.x,b.y-a.y))+" см":"размер не определён";
  const tag=(i+1)+"–"+(j+1);
  labels.push(tag+": "+(metric?"≈ "+value:value));
  txt(mx,my-9,tag+(metric?" · ≈ "+value:""),{fill:"#242286","font-size":15,stroke:"#fff","stroke-width":3,"paint-order":"stroke"});
 }
 const mark=12;
 for(let i=0;i<pts.length;i++){const q=pts[i],px=x(q.x),py=y(q.y);add("rect",{class:"pile",x:px-mark/2,y:py-mark/2,width:mark,height:mark,fill:"#fff",stroke:"#248b8b","stroke-width":2.4,"data-index":i});const n=chosen.indexOf(i);if(n>=0){add("circle",{cx:px+12,cy:py-12,r:10,fill:"#242286"});txt(px+12,py-8,n+1,{fill:"#fff","font-size":12});}add("circle",{cx:px,cy:py,r:12,fill:"transparent","data-index":i});}
 const stampY=H-78,split=262;
 add("rect",{x:22,y:stampY,width:W-44,height:59,fill:"none",stroke:"#242286","stroke-width":1.4});
 for(const a of [130,199,split])line(a,stampY,a,stampY+59,{stroke:"#242286"});
 for(const a of [stampY+19,stampY+39])line(22,a,split,a,{stroke:"#242286"});
 txt(76,stampY+53,"№ докум.",{"font-size":12});txt(164,stampY+53,"Подп.",{"font-size":12});txt(231,stampY+53,"Дата",{"font-size":12});
 txt((split+W-22)/2,stampY+25,"Заказ №"+(p.id??"образец")+" · "+p.unit+"-я установка · "+p.count+" шт.",{"font-size":15,fill:"#242286"});
 txt((split+W-22)/2,stampY+45,"ТЕСТ · НЕ ДЛЯ МОНТАЖА",{"font-size":12,fill:"#555"});

 return {width:W,xx:metric?xx:[],yy:metric?yy:[],labels,points:pts,metric};
}
root.MityaDrawing=Object.freeze({draw});
})(window);
