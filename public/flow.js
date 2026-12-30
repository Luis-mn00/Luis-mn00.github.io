// The flat illustration stays visible until a complete WebGL frame is ready.
const host=document.querySelector('.scene')
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
try {
  if(!gl) throw Error('WebGL 2 unavailable')
  const T=await import('./three.min.js')
  start(T)
} catch(error) {
  console.warn('Using 2D airflow',error)
  await import('./flow-flat.js')
}

function start(T){
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1.5,.1,80)
  const V=(...xyz)=>new T.Vector3(...xyz)
  const palette=[]
  function material(kind,night,day,opacity=1){
    const m=new kind({color:night,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
    palette.push([m,night,day])
    return m
  }
  const paint=(d,l)=>material(T.MeshPhongMaterial,d,l)
  const line=(d,l,a)=>material(T.LineBasicMaterial,d,l,a)
  const shell=paint(0x02132d,0x71b9fd), glass=paint(0x010919,0x174579)
  const rubber=paint(0x031023,0x0b2548), metal=paint(0x125fb0,0xc8eeff)
  const mesh=line(0x1199ee,0x004798,.50), edge=line(0x94ecff,0x00458a,.94)
  const trim=line(0x092547,0x062656,1), faint=line(0x0766ac,0x25629f,.47)
  const accent=material(T.MeshBasicMaterial,0x20caff,0x0062ac)
  const lamp=material(T.MeshBasicMaterial,0xc0faff,0xf1ffff)
  scene.add(new T.HemisphereLight(0xcbeaff,0x467eb3,1.55))
  for(const [x,y,z,power] of [[-4,6,2,2],[4,2,-4,2.4]]){
    const light=new T.DirectionalLight(0xffffff,power)
    light.position.set(x,y,z);scene.add(light)
  }
  function part(geometry,mat,x=0,y=0,z=0){
    const object=new T.Mesh(geometry,mat)
    object.position.set(x,y,z);scene.add(object)
    return object
  }
  function stroke(points,mat=edge){
    const obj=new T.Line(new T.BufferGeometry().setFromPoints(points),mat)
    scene.add(obj)
  }
  function panel(rows,mat,grid){
    const n=rows[0].length, g=new T.BufferGeometry().setFromPoints(rows.flat()),idx=[]
    for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){
      const a=i*n+j
      idx.push(a-n-1,a-n,a,a-n-1,a,a-1)
    }
    g.setIndex(idx);g.computeVertexNormals()
    mat.polygonOffset=true;mat.polygonOffsetFactor=1;mat.polygonOffsetUnits=1
    part(g,mat)
    if(grid)scene.add(new T.LineSegments(new T.WireframeGeometry(g),grid))
  }
  const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  // Longitudinal stations: x, width, centre, shoulder, cabin half-width, roof edge
  const stations=[
    [-2.4,.91,.415,.46,.54,.42],[-2.25,.956,.495,.565,.55,.50],
    [-2.02,.985,.564,.694,.565,.575],[-1.74,1.008,.62,.792,.585,.64],
    [-1.46,1.014,.667,.83,.62,.69],[-1.19,.998,.707,.813,.66,.72],
    [-.94,.97,.761,.778,.72,.74],[-.76,.949,.82,.765,.753,.764],
    [-.52,.933,.99,.774,.72,.912],[-.24,.928,1.166,.787,.664,1.086],
    [.03,.932,1.257,.804,.617,1.182],[.34,.944,1.29,.82,.60,1.209],
    [.61,.961,1.28,.838,.599,1.196],[.94,.99,1.221,.855,.615,1.14],
    [1.25,1.024,1.116,.876,.648,1.034],[1.54,1.036,.991,.887,.696,.935],
    [1.85,1.016,.873,.849,.736,.861],[2.12,.977,.84,.80,.71,.83],[2.29,.925,.78,.74,.67,.769]]
  function shape(x){
    const i=Math.max(1,stations.findIndex(r=>r[0]>=x-1e-6))
    const a=stations[i-1],b=stations[i],t=(x-a[0])/(b[0]-a[0])
    return a.map((v,k)=>{
      const h=b[0]-a[0],p=stations[i-2]||a,q=stations[i+1]||b
      return v+(b[k]-v)*t*t*(3-2*t)+h*t*(1-t)*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-v)/(q[0]-a[0]))
    })
  }
  const axles=[-1.465,1.465]
  const xs=stations.slice(1).flatMap((b,i)=>{
    const a=stations[i][0],n=Math.ceil((b[0]-a)/.077)
    return Array.from({length:n},(_,j)=>a+(b[0]-a)*j/n)
  }).concat(2.29)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const arc=(x,z)=>x+.31*z*z*clamp((-1.78-x)/.62)**2-.22*z*z*clamp((x-1.77)/.52)**2
  function top(x,t,s){
    const [,w,h,b,c,e]=shape(x)
    const z=c*t
    return V(arc(x,z),h+(e-h)*(.44*t*t+.56*t**5),s*z)
  }
  function flank(x,t,s){
    const [,w,h,b,c,e]=shape(x)
    const cabin=clamp((e-b)/.14)
    const z=c+(w-.072-c)*t
    const f=t+t*(1-t)*(.5*t-.25)
    const y=e+(b-e)*f+.016*Math.sin(t*Math.PI)-cabin*.036*Math.sin(Math.PI*t)*t
    return V(arc(x,z),y,s*z)
  }
  function strip(rows,mat,grid){
    panel(rows,mat,grid)
    stroke(rows.map(row=>row[0]));stroke(rows.map(row=>row.at(-1)))
  }
  const glow=line(0x10dfff,0x0052ab,1)
  for(const s of [-1,1]){
    const tops=xs.map(x=>range(10,t=>top(x,t,s)))
    const sides=xs.map(x=>{
      const [,w,h,b,c,e]=shape(x)
      const dx=Math.min(...axles.map(c=>Math.abs(x-c)))
      const floor=dx<.408?.367+Math.sqrt(.408**2-dx**2):.102
      const waist=clamp((dx-.41)*2.1)
      const curve=[[w-.072,b],[w-.035,b-.009],[w-.008,b-.033],[w,b-.055]]
      return [...curve.map(([z,y])=>V(arc(x,z),y,s*z)),...range(7,t=>{
        const z=w-.008-.095*waist*Math.sin(Math.PI*t)**2-.012*t
        return V(arc(x,z),Math.max(floor,b-.061)*(1-t)+floor*t,s*z)
      })]
    })
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1]
      const window=(x>=-.76&&x<-.24)||(x>=.94&&x<1.85)
      panel(tops.slice(i-1,i+1),window?glass:shell,window?faint:mesh)
      const sideWindow=x>=-.76&&x<1.54
      const row=t=>range(6,u=>flank(t,u,s))
      const pair=[row(x),row(xs[i])]
      panel(pair,sideWindow?glass:shell,sideWindow?faint:mesh)
    }
    strip(sides,shell,mesh)
    const cabin=xs.filter(x=>x>=-.76&&x<=1.54)
    stroke(cabin.map(x=>top(x,1,s)),glow)
    stroke(cabin.map(x=>flank(x,.92,s)),edge)
    for(const x of [-.76,-.24,.94,1.85])stroke(tops[xs.indexOf(x)])
    // Rounded nose and tapered tail with recessed grille surrounds
    for(const i of [0,xs.length-1]){
      const x=xs[i],front=i===0
      const rim=tops[i].concat(range(5,t=>flank(x,t,s)).slice(1))
      const face=(z,y,offset=0)=>V(arc(x,z)+(front?-1:1)*(offset+.027*Math.sin(10*y)),y,s*z)
      const cap=rim.map(p=>range(6,t=>face(Math.abs(p.z),.105+(p.y-.105)*t)))
      cap.forEach((row,j)=>row[6]=rim[j])
      panel(cap,shell,mesh)
      panel(sides[i].map(p=>[face(Math.abs(rim.at(-1).z),p.y),p]),shell,mesh)
      stroke(rim,glow)
      stroke(range(24,t=>face(t*.88,.102,.056)),edge)
      if(front){
        strip(range(5,t=>range(9,u=>face((.555-.126*t)*u,.145+t*.198,.043))),rubber,faint)
        strip(range(5,t=>range(5,u=>face(.61-.117*t+u*(.17+.115*t),.154+t*(.21-.035*u),.043))),glass,faint)
        stroke(range(16,t=>face(.42+t*.37,.39+.045*t,.035)),glow)
      }else{
        strip(range(2,t=>range(12,u=>face(.18+u*.645,.58+t*.039+.053*u,.04))),glass,edge)
      }
    }
    const hood=xs.filter(x=>x<=-.94)
    stroke(hood.map(x=>top(x,.72,s).add(V(0,.006,0))),glow)
    stroke(hood.map(x=>flank(x,.50,s).add(V(0,.005,0))),edge)
    // Tapered daytime running lights above the outer intakes.
    const headlight=range(16,t=>{
      const x=-2.395+.245*t
      return range(4,u=>{
        const z=.435+.378*t+.042*u*Math.sin(Math.PI*t)
        const y=.446+.123*t-.017*Math.sin(Math.PI*t)+u*.049*Math.sin(Math.PI*t)
        return V(arc(x,z)-.023,y,s*z)
      })
    })
    strip(headlight,glass,edge)
    panel(headlight.map(row=>[row[0],row[1]]),lamp)
    panel(headlight.map(row=>[row[3],row[4]]),accent)
    function highlight(path,r){
      panel(path.map(v=>range(5,t=>v.clone().add(V(0,r*Math.sin(t*6.283),r*Math.cos(t*6.283))))),accent)
    }
    highlight(cabin.map(x=>top(x,1,s)),.009)
    highlight(cabin.map(x=>flank(x,.92,s)),.006)
    highlight(hood.map(x=>flank(x,.50,s).add(V(0,.006,0))),.007)
    highlight(sides.map(row=>row[0]),.006)
    highlight(sides.map(row=>row.at(-1)),.007)
    for(const x of [-.76,-.24])highlight(tops[xs.indexOf(x)],.006)
    for(const i of [4,9])stroke(sides.filter((row,j)=>Math.abs(xs[j])<1.02).map(row=>row[i]),glow)
    // Mirror housing
    panel(range(10,t=>range(10,u=>{
      const a=t*Math.PI,b=u*Math.PI*2
      return V(-.477+.106*Math.cos(a),.875+.046*Math.sin(a)*Math.sin(b),s*(.96+.129*Math.sin(a)*Math.cos(b)))
    })),shell,mesh)
    stroke([V(-.55,.796,s*.844),V(-.485,.87,s*.963)],edge)
    for(const x of axles){
      const y=.365,z=s*.91
      const ring=(r,t,offset,mat)=>part(new T.TorusGeometry(r,t,10,52),mat,x,y,z+s*offset)
      ring(.306,.074,0,rubber)
      const disc=part(new T.CylinderGeometry(.293,.293,.156,48),rubber,x,y,z)
      disc.rotation.x=Math.PI/2
      ring(.267,.008,.084,metal);ring(.058,.018,.092,metal)
      for(const r of [.37,.33,.284,.227,.075])
        stroke(range(56,t=>V(x+r*Math.cos(t*6.283),y+r*Math.sin(t*6.283),z+s*(r>.3?.054:.094))),r>.3?faint:edge)
      for(let j=0;j<10;j++){
        const point=(r,u)=>V(x+r*Math.sin(j*.6283+u),y+r*Math.cos(j*.6283+u),z+s*.095)
        panel([[point(.05,0),point(.05,.4)],[point(.265,.15),point(.265,.205)]],metal,edge)
      }
    }
  }
  // Illustrative streamlines curve over the roof and around both flanks.
  const tracks=[], streamline=line(0x1bbcff,0x2074bf,.22)
  function track(keys){
    const pts=new T.CatmullRomCurve3(keys.map(k=>V(...k))).getPoints(150)
    tracks.push(pts)
    if(tracks.length%2===0)stroke(pts,streamline)
  }
  for(let i=0;i<35;i++){
    const z=(i%7-3)*.255,h=Math.floor(i/7)*.09
    track([[-5,.18+h,z],[-3,.35+h,z],[-2.1,.69+h,z],[-1,.91+h,z],
      [.12,1.42+h,z],[.86,1.36+h,z],[2.2,.96+h,z],[2.9,.87+h+.14*Math.sin(i),z*1.1],[3.6,.89+h+.21*Math.cos(i),z*1.12],[5,1.03+h,z]])
  }
  for(const sign of [-1,1])for(let i=0;i<23;i++){
    const y=.06+.036*i,z=sign*(1.09+.075*(i%4))
    track([[-5,y,z*.52],[-3,y,z*.7],[-2,y,z],[-.6,y+.02,z*1.08],[1.7,y+.04,z],[3,y+.1,z*.91],[5,y+.2,z*.85]])
  }
  // Batch static surfaces and edges once, keeping the moving particles separate.
  const batches=new Map()
  for(const item of scene.children.slice()){
    if(!item.geometry)continue
    item.updateMatrix()
    let g=item.geometry
    if(g.index)g=g.toNonIndexed()
    g.applyMatrix4(item.matrix)
    g.deleteAttribute('uv')
    if(item.isLine&&!item.isLineSegments){
      const ids=[]
      for(let i=1;i<g.attributes.position.count;i++)ids.push(i-1,i)
      g.setIndex(ids)
      g=g.toNonIndexed()
    }
    if(!batches.has(item.material))batches.set(item.material,[])
    batches.get(item.material).push(g)
    scene.remove(item)
  }
  for(const [mat,parts] of batches){
    const geometry=T.mergeGeometries(parts)
    if(mat.isLineBasicMaterial)scene.add(new T.LineSegments(geometry,mat))
    else part(geometry,mat)
  }
  const streaks=Array.from({length:600},(_,i)=>({pts:tracks[i%tracks.length],phase:Math.random()*149,speed:19+Math.random()*19,len:.4+Math.random()*3,dy:(Math.random()-.5)*.09}))
  const attr=new T.Float32BufferAttribute(new Float32Array(streaks.length*6),3)
  attr.setUsage(T.DynamicDrawUsage)
  const geo=new T.BufferGeometry();geo.setAttribute('position',attr)
  const flow=new T.LineSegments(geo,line(0x66ccff,0x0065c3,.48))
  flow.frustumCulled=false;scene.add(flow)
  let yaw=-.81,pitch=.224,time=0
  function draw(){
    const light=document.documentElement.dataset.theme==='light'
    for(const [m,d,l] of palette)m.color.set(light?l:d)
    camera.position.set(8.35*Math.sin(yaw)*Math.cos(pitch),.71+8.35*Math.sin(pitch),8.35*Math.cos(yaw)*Math.cos(pitch))
    camera.lookAt(0,.71,0)
    streaks.forEach(({pts,phase,speed,len,dy},i)=>{
      const a=(phase+time*speed)%149
      for(let j=0;j<2;j++){
        const b=Math.max(0,a-j*len),k=Math.floor(b),p=pts[k],q=pts[k+1],f=b-k
        attr.setXYZ(2*i+j,p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f+dy,p.z+(q.z-p.z)*f)
      }
    })
    attr.needsUpdate=true
    renderer.render(scene,camera)
  }
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
    renderer.setSize(host.clientWidth,host.clientHeight,false)
    draw()
  }
  resize()
  document.querySelector('#particles').replaceWith(canvas)
  canvas.id='particles'
  host.classList.add('interactive')
  host.tabIndex=0
  host.setAttribute('role','group')
  host.setAttribute('aria-label','3D airflow model. Drag or use arrow keys to rotate. Press Home to reset.')
  new ResizeObserver(resize).observe(host)
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  function rotate(dx,dy){
    yaw-=dx;pitch=Math.max(.035,Math.min(1.38,pitch+dy));draw()
  }
  function reset(){yaw=-.81;pitch=.224;draw()}
  document.querySelector('#resetView').onclick=reset
  host.ondblclick=reset
  let drag=null
  host.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    host.setPointerCapture(e.pointerId);drag=e
  }
  host.onpointermove=e=>{
    if(drag?.pointerId!==e.pointerId)return
    const scale=7/host.clientWidth
    rotate((e.clientX-drag.clientX)*scale,(e.clientY-drag.clientY)*scale)
    drag=e
  }
  host.onlostpointercapture=()=>drag=null
  host.onkeydown=e=>{
    const delta={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key]
    if(delta){e.preventDefault();rotate(...delta)}
    if(e.key==='Home'){e.preventDefault();reset()}
  }
  const control=document.querySelector('#play'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let playing=!reduce.matches,visible=true,last=0,frame
  function tick(t){
    if(t-last>30){time+=Math.min(.06,(t-last)/1000);last=t;draw()}
    frame=requestAnimationFrame(tick)
  }
  function update(){
    cancelAnimationFrame(frame)
    control.title=(playing?'Pause':'Play')+' animation'
    control.setAttribute('aria-label',control.title)
    control.querySelector('path').setAttribute('d',playing?'M8 5v14m8-14v14':'M7 5l11 7-11 7Z')
    if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  control.onclick=()=>{playing=!playing;update()}
  reduce.onchange=()=>{playing=!reduce.matches;update()}
  document.addEventListener('visibilitychange',update)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(host)
  update()
}
