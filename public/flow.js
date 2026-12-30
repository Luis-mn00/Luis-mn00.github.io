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
  const shell=paint(0x074891,0x71b9fd), glass=paint(0x031a37,0x174579)
  const rubber=paint(0x031023,0x0b2548), metal=paint(0x569de2,0x92c9ff)
  const mesh=line(0x70caff,0x004798,.55), edge=line(0x94ecff,0x00458a,.94)
  const trim=line(0x092547,0x062656,1), faint=line(0x478dcf,0x25629f,.42)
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
  // Cross sections along the chassis. Each specifies half width, belt height and roof height.
  const stations=[
    [-2.34,.69,.34,.36],[-2.25,.86,.46,.49],[-2.03,.96,.59,.56],
    [-1.76,1,.75,.63],[-1.46,1.01,.81,.69],[-1.12,.97,.76,.73],
    [-.86,.94,.73,.77],[-.48,.93,.75,1.02],[-.12,.92,.78,1.225],
    [.23,.93,.80,1.285],[.54,.95,.81,1.27],[.88,.98,.82,1.18],
    [1.27,1.02,.86,1.02],[1.55,1.03,.87,.92],[1.91,.99,.81,.85],
    [2.22,.91,.77,.81],[2.30,.84,.69,.74]]
  function shape(x){
    const i=Math.max(1,stations.findIndex(r=>r[0]>=x-1e-6))
    const a=stations[i-1],b=stations[i],t=(x-a[0])/(b[0]-a[0])
    return a.map((v,k)=>v+(b[k]-v)*t)
  }
  const axles=[-1.47,1.46]
  const xs=stations.slice(1).flatMap((b,i)=>{
    const a=stations[i][0],n=Math.ceil((b[0]-a)/.096)
    return Array.from({length:n},(_,j)=>a+(b[0]-a)*j/n)
  }).concat(2.30)
  function roof(x,t,s){
    const [,w,h,r]=shape(x)
    const f=Math.min(1,Math.max(0,(r-h)/.20))
    const z=t*(w-.045-.25*f)
    return V(x,r+(h-r)*t*t*(1-f)-.046*t*t*f,s*z)
  }
  for(const s of [-1,1]){
    const tops=xs.map(x=>range(8,t=>roof(x,t,s)))
    const sides=xs.map((x,i)=>{
      const [,w,h]=shape(x), a=tops[i][8],b=V(x,h,s*(w-.035))
      const dx=Math.min(...axles.map(c=>Math.abs(x-c)))
      const floor=dx<.427?.356+Math.sqrt(.427**2-dx**2):.125
      return [...range(4,t=>a.clone().lerp(b,t)),V(x,h-.04,s*w),
        ...range(5,t=>V(x,h-.065+(floor-h+.065)*t,s*(w-.04*Math.sin(t*Math.PI)-.012)))]
    })
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1]
      const window=(x>=-.86&&x<-.12)||(x>=.88&&x<1.55)
      panel(tops.slice(i-1,i+1),window?glass:shell,window?faint:mesh)
      const sideWindow=x>=-.48&&x<1.27&&!(x>=.54&&x<.63)
      panel(sides.slice(i-1,i+1).map(row=>row.slice(0,5)),sideWindow?glass:shell,sideWindow?faint:mesh)
    }
    panel(sides.map(row=>row.slice(4)),shell,mesh)
    for(const k of [0,4,10])stroke(sides.map(row=>row[k]))
    for(const x of [-.86,-.12,.88,1.55])stroke(tops[xs.indexOf(x)])
    for(const i of [0,xs.length-1]){
      const top=tops[i],x=xs[i]
      panel(top.map(v=>range(4,t=>V(x,.125+(v.y-.125)*t,v.z))),shell,mesh)
      panel(sides[i].slice(4).map(v=>[V(x,v.y,top[8].z),v]),shell)
      stroke(top)
      const front=i===0
      panel(range(6,t=>[V(x+(front?-.01:.01),.155,s*t*.59),V(x+(front?-.01:.01),front?.30:.46,s*t*.51)]),rubber,faint)
    }
    panel(range(7,t=>{
      const x=-2.285+.35*t
      return [roof(x,.61+.32*t,s).add(V(0,.015,0)),roof(x,.97,s).add(V(0,.016,0))]
    }),lamp)
    stroke(xs.filter(x=>x>=-2.03&&x<=-.86).map(x=>roof(x,.62,s).add(V(0,.01,0))))
    stroke([-.94,-.77,.67,.95,1.02].map((x,i)=>V(x,[.695,.205,.205,.38,.76][i],s*(shape(x)[1]-.018))),trim)
    for(const x of axles){
      const y=.365,z=s*.91
      const ring=(r,t,offset,mat)=>part(new T.TorusGeometry(r,t,10,52),mat,x,y,z+s*offset)
      ring(.306,.074,0,rubber)
      const disc=part(new T.CylinderGeometry(.293,.293,.156,48),rubber,x,y,z)
      disc.rotation.x=Math.PI/2
      ring(.267,.014,.084,metal);ring(.058,.018,.092,metal)
      for(const r of [.37,.33,.284,.227,.075])
        stroke(range(56,t=>V(x+r*Math.cos(t*6.283),y+r*Math.sin(t*6.283),z+s*(r>.3?.054:.094))),r>.3?faint:edge)
      for(let j=0;j<10;j++){
        const point=(r,u)=>V(x+r*Math.sin(j*.6283+u),y+r*Math.cos(j*.6283+u),z+s*.095)
        panel([[point(.05,0),point(.05,.4)],[point(.265,.15),point(.265,.27)]],metal,edge)
      }
    }
  }
  // Illustrative streamlines curve over the roof and around both flanks.
  const tracks=[], streamline=line(0x429dff,0x2074bf,.18)
  function track(keys){
    const pts=new T.CatmullRomCurve3(keys.map(k=>V(...k))).getPoints(150)
    tracks.push(pts)
    if(tracks.length%3===0)stroke(pts,streamline)
  }
  for(let i=0;i<35;i++){
    const z=(i%7-3)*.255,h=Math.floor(i/7)*.135
    track([[-5,.18+h,z],[-3,.35+h,z],[-2.1,.69+h,z],[-1,.91+h,z],
      [.12,1.42+h,z],[.86,1.36+h,z],[2.2,.96+h,z],[3.3,.83+h,z*1.12],[5,1.03+h,z]])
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
  const flow=new T.LineSegments(geo,line(0x66ccff,0x0065c3,.64))
  flow.frustumCulled=false;scene.add(flow)
  let yaw=-.73,pitch=.31,time=0
  function draw(){
    const light=document.documentElement.dataset.theme==='light'
    for(const [m,d,l] of palette)m.color.set(light?l:d)
    camera.position.set(8.65*Math.sin(yaw)*Math.cos(pitch),.71+8.65*Math.sin(pitch),8.65*Math.cos(yaw)*Math.cos(pitch))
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
  function reset(){yaw=-.73;pitch=.31;draw()}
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
