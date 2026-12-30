const luis='Luis Medrano-Navarro',nils='Nils Thuerey',giacomo='Giacomo Baldan'
const items=[
{type:'Conference',title:'Geometry Meets Physics: Data-Efficient Pre-Training for Unstructured Neural PDE Solvers',authors:[luis,giacomo,'Qiang Liu','Benjamin Holzschuh','Jan Hagnberger','Mathias Niepert',nils],venue:'NeurIPS',year:2026,url:'https://arxiv.org/abs/2610.03363',summary:'How can we pre-train a neural solver without storing a large collection of simulations? For steady problems, we use descriptors of the geometry itself. For time-dependent problems, we generate synthetic PDE data during training. Both strategies help the solver learn from fewer examples on unstructured 3D meshes.',code:'https://github.com/tum-pbs/GMP',id:'geometry'},
{type:'Journal',title:'Physics-Constrained Adaptive Flow Matching for Climate Downscaling',authors:['Kevin Debeire','Aytaç Paçal','Pierre Gentine',luis,nils,'Veronika Eyring'],venue:'Machine Learning: Earth',year:2026,url:'https://arxiv.org/abs/2604.03459',summary:'We use flow matching to turn coarse climate fields at 63 km resolution into finer fields at 6.3 km. Adding soft conservation constraints improves ensemble calibration and halves the wet bias in precipitation in climate regions held out during training.',id:'climate'},
{type:'Journal',title:'Guiding Diffusion Models to Reconstruct Flow Fields from Sparse Data',authors:['Marc Amorós-Trepat',luis,'Qiang Liu','Luca Guastoni',nils],equal:true,venue:'Physics of Fluids',year:2026,url:'https://doi.org/10.1063/5.0304492',code:'https://github.com/tum-pbs/sparse-reconstruction',summary:'Sparse probes capture only a small fraction of a turbulent flow. We use these measurements to guide diffusion sampling, reconstructing velocity fields in two and three dimensions while preserving fine flow structures.',id:'diffusion'},
{type:'Journal',title:'Solving Differential Equations with Deep Learning: A Beginner’s Guide',authors:[luis,'Luis Martin-Moreno','Sergio G. Rodrigo'],venue:'European Journal of Physics',year:2024,url:'https://doi.org/10.1088/1361-6404/ad0a9f',summary:'This tutorial shows how to train a neural network to approximate solutions to differential equations. Worked examples introduce the role of the equation and its boundary conditions in the loss function, and show how the method complements classical numerical solvers.',code:'https://github.com/Luis-mn00/PINNs-for-education',id:'pinn'},
]
const $=s=>document.querySelector(s)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const external=()=>document.querySelectorAll('a[href^="https:"]').forEach(a=>{a.rel='noopener noreferrer';a.target='_blank'})
$('.socials:last-child').querySelectorAll('a').forEach(a=>{const b=a.cloneNode(true);b.querySelector('svg').remove();$('.bottom .socials').append(b)})
const bibs={
  "geometry": "@inproceedings{medrano2026geometry,\n  title={Geometry Meets Physics: Data-Efficient Pre-Training for Unstructured Neural PDE Solvers},\n  author={Medrano-Navarro, Luis and Baldan, Giacomo and Liu, Qiang and Holzschuh, Benjamin and Hagnberger, Jan and Niepert, Mathias and Thuerey, Nils},\n  booktitle={The Fortieth Annual Conference on Neural Information Processing Systems},\n  year={2026},\n  url={https://openreview.net/forum?id=jidnQA2TIz}\n}",
  "climate": "@misc{debeire2026physicsconstrainedadaptiveflowmatching,\n      title={Physics-Constrained Adaptive Flow Matching for Climate Downscaling},\n      author={Kevin Debeire and Aytaç Paçal and Pierre Gentine and Luis Medrano-Navarro and Nils Thuerey and Veronika Eyring},\n      year={2026},\n      eprint={2604.03459},\n      archivePrefix={arXiv},\n      primaryClass={physics.ao-ph},\n      url={https://arxiv.org/abs/2604.03459},\n}",
  "diffusion": "@article{AmorosTrepat2026Guiding,\n  title={Guiding diffusion models to reconstruct flow fields from sparse data},\n  author={Amorós-Trepat, Marc and Medrano-Navarro, Luis and Liu, Qiang and Guastoni, Luca and Thuerey, Nils},\n  journal={Physics of Fluids},\n  volume={38},\n  number={1},\n  pages={015112},\n  year={2026},\n  publisher={AIP Publishing},\n  doi={10.1063/5.0304492},\n  url={https://doi.org/10.1063/5.0304492}\n}",
  "pinn": "@article{Navarro2024Solving,\n  title={Solving differential equations with deep learning: a beginner’s guide},\n  author={Navarro, Luis Medrano and Martin-Moreno, Luis and Rodrigo, Sergio G},\n  journal={European Journal of Physics},\n  volume={45},\n  number={1},\n  pages={015803},\n  year={2024},\n  publisher={IOP Publishing},\n  doi={10.1088/1361-6404/ad0a9f},\n  url={https://doi.org/10.1088/1361-6404/ad0a9f}\n}"
}
const figures={
 geometry:{number:1,ref:'2610.03363v4',page:2,caption:'Absolute surface pressure errors on DrivAerML and SHIFT-Wing. Each panel compares GMP-Net trained from scratch with the pre-trained model.',source:'GMP project repository',link:'https://github.com/tum-pbs/GMP'},
 climate:{number:4,ref:'2604.03459v1',page:13,caption:'Precipitation in Central Europe. The maps compare the AFM baseline with PC-AFM, and the plots below show the power spectrum, precipitation distribution and rank histograms.',source:'arXiv preprint · 2604.03459',link:'https://arxiv.org/bibtex/2604.03459'},
 diffusion:{number:22,ref:'2510.19971v2',page:17,caption:'First three rows of Figure 22. These slices show 3D isotropic turbulence reconstructed from 0.1% of the data. The last two columns compare masked diffusion with the reference field.',source:'AIP Publishing · Crossref',link:'https://api.crossref.org/works/10.1063/5.0304492'},
 pinn:{number:3,ref:'2307.11237v1',page:6,caption:'Training curves and PINN predictions for exponential decay, a harmonic oscillator and a soliton. The bottom row compares solutions and derivatives at unseen coordinates.',source:'IOP Publishing · Crossref',link:'https://api.crossref.org/works/10.1088/1361-6404/ad0a9f'}
}
const view=$('#viewer'),visual=$('.visual'),figureImage=$('.visual img')
view.querySelector('button').onclick=()=>view.close()
view.onclick=e=>{if(e.target===view&&e.target.getBoundingClientRect){const box=view.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)view.close()}}
figureImage.onclick=()=>visual.classList.toggle('large')
function enlarge(x){
 const f=figures[x.id]
 $('#figureTitle').textContent='Figure '+f.number+' · '+x.venue+' '+x.year
 visual.classList.remove('large')
 figureImage.src='figures/'+x.id+'.png'
 figureImage.alt=f.caption
 view.querySelector('p').textContent=f.caption+' Source: arXiv:'+f.ref+', p. '+f.page+'.'
 view.showModal()
 visual.scrollTo(0,0)
}
function display(filter){
 const papers=$('#papers')
 papers.replaceChildren()
 items.filter(x=>filter==='all'||filter===x.type).forEach(x=>{
 const el=document.createElement('article')
 el.className='paper'
 el.id='publication-'+x.id
 const f=figures[x.id]
 const authors=x.authors.map((a,j)=>(a===luis?'<b>'+a+'</b>':a)+(x.equal&&j<2?'*':'')).join(', ')
 const img='figures/'+x.id+(x.id==='pinn'?'':'-preview')+'.png'
 el.innerHTML=`
 <button class="preview preview-${x.id}" aria-label="Enlarge figure ${f.number} from ${x.title}" aria-haspopup="dialog">
 <img src="${img}" alt="" loading="lazy" decoding="async">
 ${x.id==='geometry'?'<img src="figures/geometry-wing.png" alt="" loading="lazy" decoding="async">':''}
 <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M7 10h6M10 7v6M15 15l6 6"/></svg>
 </button>
 <div><div class="venue">${x.venue} <span>${x.year}</span></div>
 <h3>${x.title}</h3>
 <p>${authors}${x.equal?' <small> · * Equal contribution</small>':''}</p>
 <div class="links"><a href="${x.url}">${icon('paper')}Paper</a>
 ${x.code?'<a href="'+x.code+'">'+icon('github')+'Code</a>':''}
 <button aria-expanded="false" aria-controls="${x.id}">Summary</button>
 <button aria-expanded="false" aria-controls="${x.id}">BibTeX</button></div>
 <div class="detail" hidden id="${x.id}"></div></div>`
 papers.append(el)
 el.querySelector('.preview').onclick=()=>enlarge(x)
 const buttons=el.querySelectorAll('.links button'),detail=el.querySelector('.detail')
 buttons.forEach((b,j)=>b.onclick=()=>{
 const close=b.getAttribute('aria-expanded')==='true'
 buttons.forEach(a=>a.setAttribute('aria-expanded','false'))
 detail.hidden=close
 if(close)return
 b.setAttribute('aria-expanded','true')
 if(j===0)detail.innerHTML='<p>'+x.summary+'</p>'
 else{
 const bib=bibs[x.id]
 detail.innerHTML=`<p class="source">Citation source · <a target="_blank" rel="noopener noreferrer" href="${f.link}">${f.source}</a></p><pre></pre><button>Copy BibTeX</button><a download href="bib/${x.id}.bib">Download .bib</a>`
 const pre=detail.querySelector('pre'),copy=detail.querySelector('button')
 pre.textContent=bib
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(bib);copy.textContent='Copied'}catch{const range=document.createRange();range.selectNodeContents(pre);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='Selected for copying'}}
 }
 })
 })
 external()
}
display('all')
document.querySelectorAll('[data-filter]').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===btn))
 display(btn.dataset.filter)
})
function menu(open){$('#menu').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',open)}
$('#toggle').onclick=()=>menu(!$('#menu').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#menu').classList.contains('open')){menu(false);$('#toggle').focus()}})
const navLinks=[...document.querySelectorAll('nav a')]
function active(){
 let current=navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<=135).pop()||navLinks[0]
 navLinks.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',active,{passive:true});active()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){
 e.target.animate([{transform:'translateY(14px)',opacity:.5},{transform:'none',opacity:1}],{duration:480,easing:'ease-out'})
 reveal.unobserve(e.target)
 }}))
 document.querySelectorAll('.paper,.talk,.bio').forEach(el=>reveal.observe(el))
}

const themeButton = $('#theme')
function updateThemeLabel() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  themeButton.title = 'Switch to ' + next + ' theme'
  themeButton.setAttribute('aria-label', themeButton.title)
}
updateThemeLabel()
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  applyTheme(theme)
  updateThemeLabel()
  try { localStorage.setItem('lmn-theme', theme) } catch {}
})
