// Y up, +Z forward. Dimensions estimated from the kit illustrations.
function build(T,scene){
 const pi=Math.PI, half=pi/2, root=new T.Group();scene.add(root)
 const ink=0x202535,coal=0x111622,slate=0x41495c,edge=0x59637a,steel=0xa6b0c1,white=0xdde4eb,red=0xc63127,bright=0xff5336,amber=0xffc321,blue=0x526b91
 const mats=new Map(),shapes=new Map()
 function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
 function solid(p,g,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),metalness:.28,roughness:.52,emissive:c===amber?0x150800:0}))
 const o=put(p,new T.Mesh(g,mats.get(c)),x,y,z);o.castShadow=o.receiveShadow=true;return o}
 function plate(p,x,y,z,pts,d,c,b=.026){
 const id=JSON.stringify([pts,d,b]);if(!shapes.has(id)){
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}).translate(0,0,-d/2)
 shapes.set(id,g)}
 return solid(p,shapes.get(id),c,x,y,z)}
 function box(p,x,y,z,w,h,d,c,b=.025,k=1){
 b=Math.min(b,w*.18,h*.18,d*.18);const a=w/2-b,l=h/2-b
 return plate(p,x,y,z,[[-a,-l],[a,-l],[a*k,l],[-a*k,l]],d-2*b,c,b)}
 function disc(p,x,y,z,r,d,c,axis='z',r2=r){
 const id=[r,d,r2].join('/');if(!shapes.has(id))shapes.set(id,new T.CylinderGeometry(r,r2,d,24))
 const o=solid(p,shapes.get(id),c,x,y,z);if(axis==='x')o.rotation.z=half;if(axis==='z')o.rotation.x=half;return o}
 function joint(p,x,y,z,r,w){
 disc(p,x,y,z,r,w,steel,'x')
 for(const s of [-1,1])for(const [i,k,c] of [[0,.9,coal],[1,.74,edge],[2,.56,steel],[3,.28,slate]])
 disc(p,x+s*(w/2+i*.027),y,z,r*k,.04,c,'x')}
 function vent(p,x,y,z,w,h,c=red,n=6){
 box(p,x,y,z,w,h,.095,c);box(p,x,y,z+.055,w*.86,h*.74,.03,coal)
 for(let i=0;i<n;i++)box(p,x+w*.76*((i+.5)/n-.5),y,z+.08,w*.43/n,h*.67,.045,c)}
 function ring(p,y,z){
 for(const [i,r,c] of [[0,.343,coal],[1,.299,edge],[2,.257,red],[3,.212,0x681f23],[4,.119,bright],[5,.074,coal]])disc(p,0,y,z+i*.022,r,.05,c)
 for(let i=0;i<6;i++){const a=i*pi/3;box(p,.171*Math.sin(a),y+.171*Math.cos(a),z+.105,.029,.119,.035,red).rotation.z=-a}}
 const waist=group(root,0,4.58,0),body=group(waist,0,1,0),chest=group(body),head=group(body,0,2.94,0)
 box(waist,0,.2,0,1.84,1.05,1.39,coal,.08,.84)
 box(waist,0,.66,0,2.92,.97,1.7,ink,.07,.92)
 box(waist,0,.5,.89,.9,1.14,.52,slate,.042,1.22)
 ring(waist,.77,1.18);vent(waist,0,-.018,.757,.55,.19)
 box(body,0,.88,0,1.85,1.8,1.31,slate,.09)
 for(let i=0;i<5;i++)box(body,0,i*.27,0,1.96,.16,1.4,coal)
 // Split collar with an open central lift well.
 for(const side of [-1,1]){
 box(body,side*1.19,1.86,0,.945,1.46,1.86,ink,.074,1.12)
 box(body,side*.717,1.926,-.33,.066,1.48,.15,steel)
 }
 box(body,0,1.85,-.886,1.5,1.479,.15,coal)
 box(body,0,1.13,0,1.45,.12,1.69,coal)
 box(chest,0,1.39,1,.93,2,.46,blue,.045,1.27)
 for(const y of [.91,1.69])ring(chest,y,1.26)
 const bib=group(chest,0,2.53,1.04)
 box(bib,0,-.14,.13,1.04,.81,.48,red,.05,1.34).rotation.x=-.22
 box(bib,0,-.52,.37,.57,.14,.09,edge)
 disc(head,0,-.19,0,.36,.5,steel,'y')
 box(head,0,.34,-.12,1.1,1.05,.98,ink,.145,.87)
 box(head,0,.67,.06,1.06,.44,1.12,slate,.115,.82)
 box(head,0,.34,.423,.86,.61,.36,coal,.05)
 box(head,0,.1,.637,.55,.5,.24,edge,.02,1.24)
 for(let i=0;i<3;i++)box(head,0,.05+i*.09,.764,.31,.043,.025,coal)
 box(head,0,-.14,.75,.24,.265,.21,red,.027,1.25)
 box(head,0,.75,.65,.195,.51,.23,red)
 box(head,0,.86,.78,.111,.13,.03,amber)
 const pack=group(body,0,2.48,-.649)
 for(const x of [-.75,.75])box(pack,x,-.76,-.6,.16,1.8,1.15,ink,.033)
 box(pack,0,-1.505,-.6,1.54,.15,1.15,coal)
 joint(pack,0,0,0,.153,1.61)
 box(pack,0,-.82,-1.19,1.28,1.35,.16,slate)
 for(let i=0;i<5;i++)box(pack,0,-.45-i*.17,-1.29,1,.055,.085,ink)
 const tower=group(pack,0,-1.48,-.59)
 const spire=plate(tower,0,0,0,[[-.59,.064],[.58,.064],[.52,-1.4],[.27,-1.61],[-.006,-1.61]],1.157,ink,.038)
 spire.rotation.y=half
 box(tower,0,-.28,0,1.57,.25,1.2,red)
 box(tower,0,-.934,-.288,.77,1.136,.097,slate).rotation.x=.36
 const nose=group(pack,0,-.24,-1.568)
 box(nose,0,-.36,-.18,1.188,.823,.431,red,.042,.72).rotation.x=.37
 box(nose,0,-1.09,-.11,1.316,.617,.389,red)
 box(nose,0,-1.651,-.051,1.171,.721,.268,slate,.04,1.18).rotation.x=.23
 box(nose,0,-.266,-.401,.368,.373,.041,bright)
 for(let s of [-1,1])box(tower,s*.492,-.842,-.337,.055,1.104,.068,amber).rotation.x=.36
 root.name='MRX-009'
 for(const [key,obj] of Object.entries({waist,body,chest,head,bib,pack,tower,nose}))obj.name=key
 for(const s of [-1,1]){
 box(tower,s*.589,-.845,-.286,.048,1.383,.069,amber).rotation.x=.353
 box(nose,s*.479,-.727,.069,.228,1.066,.29,red,.026,.4)
 }
 box(nose,0,.033,-.113,.681,.566,.255,red,.034,.619).rotation.x=.317
 box(nose,0,.243,-.187,.283,.148,.13,slate)
 const moves=[]
 for(const s of [-1,1]){
 const side=(p,x=0,y=0,z=0)=>{let g=group(p,x*s,y,z);g.scale.x=s;return g}
 const mask=side(head)
 box(mask,.39,.18,.42,.206,.65,.48,ink,.03,.84).rotation.z=.15
 disc(mask,.54,.33,.04,.233,.146,edge,'x')
 disc(mask,.62,.33,.04,.162,.05,coal,'x')
 box(mask,.19,.392,.627,.31,.069,.04,0xff264c).rotation.z=.23
 box(mask,.228,.524,.62,.49,.1,.12,slate).rotation.z=.21
 box(mask,.297,.715,.57,.361,.163,.237,ink,.028,.81).rotation.z=.21
 box(mask,.45,.121,.587,.157,.458,.26,slate,.028,.77).rotation.z=.21
 for(let i=0;i<3;i++)box(mask,.447,.069+i*.087,.728,.106,.035,.042,coal)
 disc(mask,.657,.331,.04,.11,.044,steel,'x')
 const horn=group(mask,.06,.61,.697)
 plate(horn,0,0,0,[[-.078,0],[.095,0],[.039,1.22],[-.024,1.35]],.09,amber,.012)
 const skirt=side(waist,.98,.63,.93)
 box(skirt,0,0,0,1.02,1.04,.61,ink,.052,.83).rotation.x=-.21
 box(skirt,0,.15,.31,.86,.424,.14,amber,.03,.94)
 box(skirt,0,.15,.39,.651,.252,.044,0xffda4a)
 const flank=side(waist,1.51,.56,0)
 box(flank,0,0,0,.52,.98,1.55,slate,.05,.77)
 for(let i=0;i<4;i++)box(flank,.27,0,-.51+i*.32,.035,.74,.16,ink)
 const ribs=side(body)
 box(ribs,1.04,1.75,.51,.93,1.36,1.04,ink,.06,1.37)
 box(ribs,1.21,2.12,1.07,.87,.61,.115,slate).rotation.x=-.48
 box(ribs,1.357,2.15,1.155,.175,.68,.064,amber).rotation.x=-.48
 box(ribs,1.19,1.853,1.297,.48,.094,.052,amber)
 box(ribs,.59,1.71,1.254,.065,.69,.044,amber).rotation.z=-.14
 box(ribs,1.254,1.76,1.09,.79,.079,.07,coal)
 const collar=side(body,.62,2.69,0)
 box(collar,.932,0,0,1.91,.136,1.035,slate)
 box(collar,.92,-.061,.51,1.83,.057,.04,edge)
 box(collar,.98,.074,0,1.6,.034,.778,ink)
 box(collar,1.611,.091,.36,.311,.032,.063,steel)
 const rear=side(body,0,2.44,-.825)
 box(rear,.764,-.714,-.536,.46,1.4,1.02,slate)
 disc(rear,.69,-1.595,-.43,.252,.52,edge,'y',.34)
 disc(rear,.69,-1.871,-.43,.29,.04,coal,'y')
 box(tower,s*.582,-.81,.202,.058,.98,.078,slate)
 const arm=side(body,2.11,1.992,0)
 box(arm,0,0,0,1.07,.967,1.49,ink,.069,.83)
 box(arm,.04,.02,.732,.754,.724,.14,slate,.03,.84)
 vent(arm,.04,.06,.8,.56,.413,coal,5)
 const badge=group(arm,.514,.036,0);badge.rotation.y=half
 box(badge,0,0,0,1.29,.778,.158,slate)
 box(badge,0,0,.09,1.064,.506,.074,0xc39832)
 box(badge,0,0,.13,.96,.418,.042,amber)
 for(let z of [-.559,.559])for(let y of [-.289,.289])disc(badge,0+z,y,.086,.038,.056,steel)
 box(arm,0,.501,0,.69,.061,1.11,slate)
 for(let i=0;i<3;i++)box(arm,.082,.539,i*.126-.36,.365,.018,.065,coal)
 const upper=group(arm,0,-.38,0)
 box(upper,0,-.563,0,.69,1.17,.778,edge,.047)
 for(let i=0;i<3;i++)box(upper,0,-.301-i*.282,0,.869,.227,.94,slate,.036,1.07)
 joint(upper,0,-1.24,0,.355,.902)
 const elbow=group(upper,0,-1.24,0)
 box(elbow,0,-.191,0,.567,.395,.439,edge)
 joint(elbow,0,-.331,0,.217,.83)
 const fore=group(elbow,0,-.331,0)
 for(const x of [-.462,.462]){
 box(fore,x,-.875,0,.099,1.439,1.05,ink,.024)
 box(fore,x*.92,-.839,-.251,.047,1.106,.078,steel)
 }
 box(fore,0,-.866,.453,.859,1.42,.112,ink)
 box(fore,0,-.211,0,.886,.193,.966,coal)
 box(fore,0,-.93,.505,.82,1.11,.136,slate)
 for(const x of [-.171,.171])box(fore,x,-.955,.575,.284,.92,.046,ink)
 box(fore,.488,-.855,0,.107,.84,.626,coal)
 disc(fore,.555,-.855,0,.193,.12,edge,'x')
 const lid=group(fore,0,-.321,-.516)
 box(lid,0,-.596,0,.909,1.22,.1,slate)
 const cuff=group(fore,0,-1.56,0)
 for(const x of [-.464,.464])box(cuff,x,0,0,.075,.352,.994,red)
 box(cuff,0,0,.457,.863,.349,.093,red)
 const face=group(cuff,0,-.164,.489)
 vent(face,0,-.469,0,.92,.937,red,8)
 const fist=group(fore,0,-1.867,0)
 joint(fist,0,0,0,.156,.394)
 box(fist,0,-.33,0,.574,.547,.691,steel,.067)
 for(let i=0;i<4;i++){
 const digit=group(fist,0,-.559,(i-1.5)*.177)
 box(digit,.008,-.095,0,.47,.22,.16,white)
 box(digit,-.193,.014,0,.16,.296,.16,steel)}
 box(fist,-.27,-.34,.286,.231,.401,.251,white).rotation.z=-.52
 const leg=side(waist,.867,0,0),thigh=group(leg)
 box(thigh,0,-.83,0,.949,1.41,1,edge,.054,.832)
 box(thigh,0,-.901,.51,.704,1.05,.086,slate)
 for(let i of [-1,1])box(thigh,i*.326,-.77,.569,.056,.959,.048,steel)
 const knee=group(thigh,0,-1.61,0)
 joint(knee,0,0,0,.367,1.16)
 // Two knee axes, a guided slider and a rigid ankle carrier.
 const rail=group(knee),link=group(rail),shin=group(knee),foot=group(link,0,-1.84,0)
 box(knee,0,-.306,0,.689,.626,.52,slate)
 for(const x of [-.29,.29]){
 disc(rail,x,.388,0,.084,.844,steel,'y')
 box(rail,x,.083,0,.144,.198,.243,coal)
 }
 joint(rail,0,0,0,.21,.831)
 box(link,0,-.907,0,.568,1.656,.464,edge,.051)
 for(let i=0;i<4;i++)box(link,0,-.39-i*.335,0,.74,.211,.587,slate)
 for(const x of [-.314,.314]){
 disc(link,x,-.899,-.286,.061,1.521,white,'y')
 disc(link,x,-.547,-.286,.092,.724,coal,'y')
 box(link,x,-.943,.192,.104,1.197,.211,steel)
 }
 joint(link,0,-1.57,0,.222,.811)
 const hinge=group(knee)
 for(let x of [-.433,.433]){
 box(hinge,x,0,.414,.105,.128,.879,edge)
 disc(hinge,x,0,.837,.111,.144,steel,'x')
 }
 const tab=group(thigh,0,-1.308,.558)
 box(tab,0,-.59,0,.638,1.256,.128,blue)
 box(shin,0,-1.48,.46,1.152,2.401,.741,ink,.06,.833)
 box(shin,0,-.67,.601,1.257,1.409,.86,coal,.067,1.077)
 box(shin,0,-.52,1.05,1.04,1.32,.238,slate,.047,1.19).rotation.x=-.16
 box(shin,0,-.549,1.149,.859,1.14,.126,ink,.036,1.211).rotation.x=-.16
 for(let ix of [-1,1]){
  const cheek=group(shin,.513*ix,-1.243,.725)
  box(cheek,0,0,0,.227,.834,.371,slate,.045,.89).rotation.z=-ix*.149
  for(let n=0;n<3;n++)box(cheek,0,.056-n*.104,.192,.143,.045,.041,coal)
 }
 box(shin,0,-1.877,.82,.81,1.378,.177,ink,.05,.75)
 for(let x of [-1,1]){
 const bevel=group(shin,x*.527,-.671,.5)
 box(bevel,0,0,0,.297,1.31,.924,ink,.062,1.205).rotation.z=-x*.118
 box(shin,x*.507,-2.17,.439,.247,.991,.736,ink,.03,.781)
 }
 box(shin,0,-2.344,.927,.597,.324,.055,amber)
 box(shin,0,-2.173,.961,.376,.148,.033,ink)
 for(let x of [-1,1]){
 box(shin,x*.396,-1.776,.912,.035,.583,.034,edge)
 box(shin,x*.486,-.33,1.158,.066,.366,.045,edge)
 disc(shin,x*.624,-.33,.592,.12,.137,slate,'x')
 disc(shin,x*.701,-.33,.592,.069,.035,steel,'x')
 }
 const sole=group(foot)
 for(let i=0;i<7;i++)box(sole,0,-.62,-.617+i*.356,1.277,.043,.212,0x85251f)

 box(sole,0,-.487,.516,1.511,.271,2.81,red,.044,.982)
 box(sole,0,-.245,.468,1.439,.368,2.573,ink,.071,.885)
 box(sole,0,-.192,1.34,1.31,.463,.976,slate,.05,.859).rotation.x=.296
 box(sole,0,-.265,1.793,.533,.326,.236,red).rotation.x=.33
 box(sole,0,.082,.426,1.377,.515,1.165,ink,.066,.871).rotation.x=.303
 joint(foot,0,0,0,.343,1.439)
 // Each shield half carries a hinged wing panel and a louvered root.
 const module=group(root),wing=group(module),fin=group(module)
 box(module,0,0,0,.688,.42,1.85,ink)
 for(let z of [-.95,.95]){let outlet=group(module,0,0,z);if(z<0)outlet.rotation.y=pi;vent(outlet,0,0,0,.73,.48)}
 disc(module,0,0,0,.267,.731,steel,'x')
 disc(module,.381,0,0,.2,.084,coal,'x')
 function blade(p,c,d){
 const b=plate(p,0,0,0,[[-.992,0],[.992,0],[.636,2.347],[.45,3.232],[-.45,3.232],[-.636,2.347]],d,c)
 b.rotation.y=half;return b}
 blade(fin,red,.246);const inset=blade(fin,ink,.032);inset.position.x=-.133;inset.scale.set(.875,.948,1)
 const panel=blade(fin,ink,.103);panel.scale.set(.867,.942,1);panel.position.x=.119
 blade(wing,ink,.145)
 const outer=blade(wing,slate,.034);outer.scale.set(.876,.899,1);outer.position.x=.08
 for(let i=0;i<3;i++)box(wing,.11,.57+i*.145,0,.03,.046,1.35,coal)
 const adaptor=group(module)
 const mount=group(fore,0,-.84,-.762)
 box(mount,0,0,.152,.444,.415,.294,slate)
 box(mount,0,0,.038,.319,.31,.137,steel)
 const label=s>0?'L':'R'
 for(const [key,obj] of Object.entries({horn,collar,arm,upper,elbow,fore,lid,cuff,fist,face,leg,thigh,knee,rail,link,hinge,shin,tab,foot,module,wing,fin,adaptor,mount,skirt}))obj.name=key+'.'+label
 box(adaptor,0,0,0,.143,.756,.155,steel)
 for(let j of [-1,1])disc(adaptor,0,j*.329,0,.118,.518,steel,'x')
 moves.push((f)=>{
 const {split:a,release:b,fold:c,raise:d,extend:e,unlock:h,swing:i,land:j,hands:k,arms:l,dock:m}=f
 const bend=phase(i,.34,1),seat=phase(j,0,.74),lock=phase(j,.42,1)
 const hip=1.422*bend,ankle=.923*bend,shoe=-1.53*phase(i,.16,.98)*(1-seat)
 thigh.rotation.x=-hip
 knee.rotation.x=hip
 rail.position.y=-.506-.436*e
 link.rotation.x=ankle
 foot.rotation.x=shoe-ankle
 // Maintain contact at both endpoints. Lift the heel clear during the fold.
 const rise=.48*Math.sin(-shoe)+.24*Math.sin(pi*i)
 waist.position.y=.642+1.61*Math.cos(hip)-rail.position.y+1.84*Math.cos(ankle)+rise
 tab.rotation.x=-half*h+1.736*bend
 tab.position.z=.558-.361*bend
 hinge.position.y=.204*e-.239*lock;hinge.position.z=.46*e+.38*phase(i,0,.38)-.672*lock-.84
 shin.rotation.x=-half*(phase(i,0,.51)-lock)
 shin.position.set(0,.204*e-.239*lock,.46*e+.38*phase(i,0,.38)-.672*lock)
 horn.rotation.z=-.84+.711*phase(b,0,.48)
 collar.rotation.z=.197+1.376*phase(c,.13,.81)-.122*d
 skirt.position.z=.93+.234*b
 const curl=phase(k,.22,.79),open=phase(k,0,.28)-phase(k,.79,1)
 upper.rotation.x=-.08-.224*phase(l,.05,.92)
 elbow.rotation.x=-.706*phase(l,0,.74)
 fore.rotation.x=-.561*phase(l,.35,1)
 lid.rotation.x=1.184*open
 cuff.position.y=-1.56-.16*open
 fist.position.z=-.158*open
 fist.position.y=-1.867-.29*open+.506*phase(k,.74,1)
 fist.rotation.x=pi*curl
 face.rotation.x=pi-half*phase(k,.78,1)
 // Shield A crosses behind the torso, B stays on the left.
 const out=phase(a,0,.24),separate=phase(a,.22,.82),turn=phase(a,.68,1)
 const u=phase(m,0,.89),v=phase(m,.78,1)
 fore.updateWorldMatrix(true,false)
 const start=fore.localToWorld(new T.Vector3(.906,-.855,0))
 start.x=Math.abs(start.x)
 const target=mount.getWorldPosition(new T.Vector3())
 const lift=s<0?1:-1
 module.position.set(start.x+(4.28-start.x)*out+(s*4.28-4.28)*separate,
  start.y+lift*(.219+1.06*Math.sin(pi*separate))+(5.51-start.y)*separate,
  start.z*(1-separate)-(s<0?4.45*Math.sin(pi*separate):0)-1.52*separate)
 module.position.lerp(target,u)
 module.position.y-=.259*u+.124*(u-v)
 module.rotation.y=s<0?pi*separate:0
 fin.rotation.z=s<0?-pi*turn:pi
 wing.rotation.z=s<0?-half*turn:pi+half*turn
 wing.position.x=-.227+.34*turn
 adaptor.position.set(-.391,.044,0)
 adaptor.rotation.x=half*m
 })
 }
 const phase=(x,a,b)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 return f=>{
 waist.position.y=4.598
 body.position.y=1+.372*f.raise
 chest.position.z=.32*phase(f.release,.3,.88)+.241*f.raise
 chest.position.y=-.49*f.raise
 head.position.y=2.94-.39*phase(f.release,.47,1)-1.244*f.fold;head.position.z=-.226*f.fold
 bib.rotation.x=.2*f.release-1.61*f.raise;bib.position.z=1.04-1.299*f.raise
 pack.rotation.x=pi*phase(f.raise,.04,.89)
 tower.rotation.x=.29*Math.sin(f.raise*pi)-.211*f.raise
 moves.forEach(fn=>fn(f))
 }
}
