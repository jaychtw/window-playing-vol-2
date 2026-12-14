// Viewer: Y up, +Z forward. One unit = 0.40 m in the 1:10 Blender scene.
function build(T,scene){
 const pi=Math.PI,half=pi/2,root=new T.Group();scene.add(root)
 const ink=0x222733,coal=0x10131d,slate=0x363d50,edge=0x5c636e,steel=0x858d99,white=0xa9b4be,red=0xc42b31,bright=0xe44749,amber=0xe6a825,blue=0x4b556b,pink=0xf07aa8
 const finish=new Map([[ink,[.15,.55]],[blue,[.12,.52]],[red,[.1,.42]],[amber,[.15,.45]],[edge,[.65,.38]],[white,[.45,.4]]])
 const mats=new Map(),shapes=new Map()
 function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
 function solid(p,g,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),metalness:finish.get(c)?.[0]??.28,roughness:finish.get(c)?.[1]??.52,emissive:c===pink?new T.Color(pink).convertSRGBToLinear():0,emissiveIntensity:c===pink?3.5:0}))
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
 // Faceted armor with variable cross sections, ordered bottom to top.
 function shell(p,rows,c){
 const v=[],idx=[]
 for(const [y,w,f,b,cut] of rows){
 for(const [x,z] of [[-w+cut,f],[w-cut,f],[w,f-cut],[w,b+cut],[w-cut,b],[-w+cut,b],[-w,b+cut],[-w,f-cut]])v.push(x,y,z)
 }
 const last=(rows.length-1)*8
 for(let k=0;k<last;k++){const r=k%8===7?k-7:k+1;idx.push(k,r,r+8,k,r+8,k+8)}
 for(let k=1;k<7;k++)idx.push(0,k+1,k,last,last+k,last+k+1)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx)
 const flat=g.toNonIndexed();flat.computeVertexNormals()
 return solid(p,flat,c,0,0,0)}
 function ring(p,y,z){
 const bezel=group(p,0,y,z);bezel.name='Bezel '+y
 for(const [i,r,c] of [[0,.295,coal],[1,.262,edge],[2,.232,red],[3,.184,coal],[4,.116,slate],[5,.089,ink],[6,.05,coal]])disc(bezel,0,0,i*.014,r,.023,c)
 for(let i=0;i<12;i++){const a=i*pi/6;box(bezel,.154*Math.sin(a),.154*Math.cos(a),.068,.022,.053,.025,edge).rotation.z=-a}}
 const waist=group(root,0,4.58,0),body=group(waist,0,1,0),chest=group(body),head=group(body,0,2.94,0)
 box(waist,0,.4,0,1.62,1.12,1.33,coal,.08,.84)
 box(waist,0,.626,0,2.295,1.08,1.48,ink,.07,.92)
 box(waist,0,.529,.768,.68,1.395,.383,ink,.042,1.064)
 box(waist,0,.428,.979,.566,.374,.055,slate)
 ring(waist,.975,.988);vent(waist,0,-.108,.985,.501,.187,red)
 box(body,0,.885,0,1.68,1.78,1.31,blue,.084)
 for(let x of [-.61,.61])box(body,x,.35,.688,.065,.58,.044,ink)
 // Split collar with an open central lift well.
 for(const side of [-1,1]){
 box(body,side*.961,1.838,0,.619,1.33,1.48,ink,.074,1.12)
 box(body,side*.717,1.926,-.33,.066,1.48,.15,steel)
 }
 box(body,0,1.85,-.886,1.5,1.479,.15,coal)
 box(body,0,1.13,0,1.45,.12,1.69,coal)
 shell(chest,[[.28,.323,1.035,.58,.038],[1.54,.37,1.123,.54,.064],[1.99,.549,1.022,.51,.055]],blue)
 for(const y of [.65,1.325])ring(chest,y,1.112)
 const bib=group(chest,0,2.52,1.04)
 shell(bib,[[-.767,.322,.132,-.262,.074],[-.637,.394,.306,-.334,.083],[-.063,.583,-.005,-.536,.086],[.015,.47,-.09,-.526,.084]],red)
 box(bib,0,-.709,.252,.432,.142,.146,slate,.027,1.283)
 box(bib,0,-.494,.244,.235,.119,.044,bright).rotation.x=-.476
 head.scale.set(.84,.968,.811)
 disc(head,0,-.312,0,.32,.569,edge,'y')
 shell(head,[[-.134,.535,.351,-.64,.137],[.458,.615,.462,-.647,.166],[.727,.522,.498,-.541,.171],[.847,.354,.414,-.369,.112]],ink)
 box(head,0,.36,.445,.84,.548,.344,coal,.067)
 shell(head,[[-.114,.169,.72,.398,.045],[.192,.316,.827,.44,.082],[.34,.262,.804,.446,.088]],slate)
 for(let i=0;i<2;i++)box(head,0,.109+i*.086,.837,.31,.038,.032,coal)
 box(head,0,-.143,.737,.169,.258,.18,red,.029,1.24)
 box(head,0,.728,.584,.246,.613,.353,ink,.034,.773)
 box(head,0,.619,.778,.191,.381,.089,red,.017)
 for(const y of [.538,.694]){
 disc(head,0,y,.835,.066,.051,edge);disc(head,0,y,.863,.048,.011,coal)}
 box(head,0,.874,.772,.114,.103,.028,pink)
 box(head,0,.679,-.574,.155,.137,.035,pink)
 const pack=group(body,0,2.48,-.649)
 for(const x of [-.75,.75])box(pack,x,-.76,-.6,.16,1.8,1.15,ink,.033)
 box(pack,0,-1.505,-.6,1.54,.15,1.15,coal)
 joint(pack,0,0,0,.153,1.61)
 box(pack,0,-.82,-1.19,1.28,1.35,.16,slate)
 for(let i=0;i<5;i++)box(pack,0,-.45-i*.17,-1.29,1,.055,.085,ink)
 const tower=group(pack,0,-1.48,-.59);tower.scale.set(.83,.811,.88)
 const spire=plate(tower,0,0,0,[[-.59,.064],[.58,.064],[.52,-1.4],[.27,-1.61],[-.006,-1.61]],1.157,ink,.038)
 spire.rotation.y=half
 box(tower,0,-.28,0,1.57,.25,1.2,red)
 box(tower,0,-.934,-.288,.77,1.136,.097,slate).rotation.x=.36
 const nose=group(pack,0,-.24,-1.394);nose.scale.set(.796,.896,.815)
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
 box(nose,0,-1.15,-.277,1.109,.195,.107,red)
 box(nose,0,-1.472,-.297,.185,.544,.111,red)
 const backLock=group(nose,0,-.813,-.49)
 box(backLock,0,.16,0,1.181,1.138,.129,ink,.079,.883)
 box(backLock,0,.118,-.075,.826,.771,.053,slate,.034,.909)
 box(backLock,0,-.433,-.064,1.253,.238,.135,red)
 box(backLock,0,-.696,-.13,.171,.472,.101,red)
 const moves=[]
 for(const s of [-1,1]){
 const side=(p,x=0,y=0,z=0)=>{let g=group(p,x*s,y,z);g.scale.x=s;return g}
 const mask=side(head)
 box(mask,.39,.18,.42,.206,.65,.48,ink,.03,.84).rotation.z=.15
 disc(mask,.54,.33,.04,.233,.146,edge,'x')
 disc(mask,.62,.33,.04,.162,.05,coal,'x')
 box(mask,.19,.395,.64,.273,.062,.04,pink).rotation.z=.23
 box(mask,.228,.524,.62,.49,.1,.12,slate).rotation.z=.21
 box(mask,.297,.715,.57,.361,.163,.237,ink,.028,.81).rotation.z=.21
 box(mask,.45,.121,.587,.157,.458,.26,slate,.028,.77).rotation.z=.21
 for(let i=0;i<3;i++)box(mask,.447,.069+i*.087,.728,.106,.035,.042,coal)
 disc(mask,.657,.331,.04,.11,.044,steel,'x')
 const horn=group(mask,.06,.61,.697)
 plate(horn,0,0,0,[[-.078,0],[.095,0],[.039,1.22],[-.024,1.35]],.09,amber,.012).scale.y=1.076
 const skirt=side(waist,.788,.636,.718)
 plate(skirt,0,0,0,[[-.426,-.616],[.482,-.421],[.341,.582],[-.4,.582]],.36,ink,.044)
 box(skirt,-.018,.164,.222,.674,.542,.139,coal,.029,.919).rotation.z=.102
 box(skirt,-.018,.164,.288,.606,.472,.142,amber,.033,.916).rotation.z=.102
 box(skirt,-.028,.231,.361,.437,.169,.043,0xffc14a).rotation.z=.102
 box(skirt,.031,-.421,.211,.635,.031,.035,edge).rotation.z=.221
 const aft=side(waist,.714,.643,-.733)
 box(aft,0,0,0,.951,1.126,.261,ink,.051,.854).rotation.z=.079
 box(aft,0,.129,-.146,.615,.522,.144,amber,.046)
 box(aft,0,.115,-.227,.047,.424,.031,0xb27225)
 const flank=side(waist,1.183,.611,0)
 box(flank,0,0,0,.263,1.148,1.148,slate,.041,.785)
 for(let i=0;i<3;i++)box(flank,.141,.033,-.337+i*.331,.035,.855,.062,ink)
 const ribs=side(body)
 plate(ribs,0,0,.482,[[.401,.553],[.832,.66],[1.194,1.264],[1.262,2.386],[.507,2.441],[.324,1.37]],.711,ink,.049)
 box(ribs,.875,1.937,.909,.849,.953,.145,coal,.025).rotation.z=.063
 box(ribs,.876,2.049,1.004,.835,.696,.135,ink,.022).rotation.z=.064
 box(ribs,1.143,2.078,1.089,.153,.647,.084,amber).rotation.z=-.064
 box(ribs,.975,1.783,1.102,.467,.107,.082,amber).rotation.z=.064
 for(let n=0;n<3;n++)box(ribs,.879,1.428+n*.092,.961,.751,.044,.119,slate).rotation.z=.085
 box(ribs,.733,1.182,.876,.061,.44,.052,amber).rotation.z=-.36
 const collar=group(side(body,.616,2.589,0))
 box(collar,.932,0,0,1.91,.129,.945,ink)
 box(collar,.92,-.061,.51,1.83,.057,.04,edge)
 box(collar,.98,.074,0,1.6,.034,.778,ink)
 box(collar,1.611,.091,.36,.311,.032,.063,steel)
 for(let x of [.217,.436,.655])box(collar,x,.093,.31,.12,.012,.051,edge,.002)
 const rear=side(body,0,2.415,-.825)
 box(rear,.799,-.644,-.567,.524,1.366,1.134,ink,.073)
 box(rear,.815,-.595,-1.151,.273,.938,.083,slate)
 box(rear,.817,-.407,-1.201,.163,.046,.024,steel)
 const bell=group(rear,.817,-1.204,-.989);bell.rotation.x=.624
 box(bell,0,-.035,0,.589,.455,.693,amber,.045,.899)
 for(const [y,r,c] of [[-.243,.245,coal],[-.329,.215,edge],[-.411,.236,edge],[-.504,.258,steel],[-.548,.221,coal],[-.559,.149,slate],[-.571,.127,coal]])disc(bell,0,y,0,r,.075,c,'y',r+.012)
 const arm=side(body,1.70,2,0)
 plate(arm,0,0,0,[[-.477,-.573],[.534,-.154],[.358,.455],[-.443,.455]],1.092,ink,.046)
 box(arm,-.088,.091,.577,.549,.708,.146,coal,.034)
 box(arm,-.088,.231,.662,.446,.361,.078,slate)
 for(let i=0;i<3;i++)box(arm,-.089,-.189+i*.071,.672,.412,.033,.078,edge)
 box(arm,-.091,.318,.708,.234,.064,.023,amber)
 const shoulderPlate=group(arm,.492,.096,0);shoulderPlate.rotation.z=.271
 const badge=group(shoulderPlate);badge.rotation.y=half
 box(badge,0,0,0,.973,.556,.116,slate)
 box(badge,0,0,.081,.728,.417,.083,amber,.04)
 box(arm,-.091,.435,.461,.539,.056,.163,slate)
 const upper=group(arm,0,-.29,0)
 box(upper,0,-.544,0,.653,.964,.693,blue,.052,.902)
 box(upper,0,-.49,.352,.522,.658,.084,slate,.015,.921)
 box(upper,0,-.501,.399,.404,.574,.034,blue)
 joint(upper,0,-1.133,0,.273,.735)
 const elbow=group(upper,0,-1.133,0)
 box(elbow,0,-.191,0,.567,.395,.439,edge)
 joint(elbow,0,-.331,0,.217,.83)
 const fore=group(elbow,0,-.331,0);fore.scale.set(.869,.786,.878)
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
 box(fist,0,-.263,0,.457,.454,.697,white,.061)
 box(fist,.234,-.267,0,.055,.326,.533,steel)
 const digits=[]
 for(let n=0;n<5;n++){
 const thumb=n===4
 const digit=group(fist,thumb?-.069:0,thumb?-.195:-.449,thumb?.361:(n-1.5)*.17)
 const reach=thumb?.73:1-.073*Math.abs(n-1.38)
 digit.rotation.x=thumb?-.796:.068*(1.5-n)
 digit.scale.y=reach
 const knuckle=group(digit,0,-.242,0);digits.push([digit,knuckle])
 for(const q of [digit,knuckle]){
 disc(q,0,0,0,.081,.141,edge,'z')
 disc(q,0,-.112,0,.084,.18,white,'y',.072)
 disc(q,0,-.201,0,.073,.035,slate,'y')
 }
 disc(knuckle,0,-.26,0,.075,.103,white,'y')
 disc(knuckle,0,-.314,0,.053,.013,coal,'y')
 }
 const leg=group(side(waist,.8,0,0)),thigh=group(leg)
 shell(thigh,[[-1.878,.402,.422,-.394,.101],[-1.639,.429,.469,-.444,.124],[-.551,.488,.477,-.489,.133],[-.041,.434,.412,-.369,.09]],blue)
 for(const x of [-.231,.231])box(thigh,x,-1.002,.48,.027,1.284,.033,ink)
 box(thigh,0,-1.594,-.449,.554,.419,.096,slate)
 joint(thigh,0,-.064,0,.226,.694)
 box(thigh,0,-.181,0,.77,.35,.73,edge)
 const knee=group(thigh,0,-2.1,0)
 joint(knee,0,0,0,.259,.85)
 // Two knee axes, a guided slider and a rigid ankle carrier.
 const rail=group(knee),link=group(rail),shin=group(knee),foot=group(link,0,-1.594,0)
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
 joint(link,0,-1.288,0,.19,.741)
 const guard=group(knee)
 shell(guard,[[-1.27,.399,.414,.209,.084],[-1.11,.467,.584,.231,.089],[-.204,.447,.514,.164,.078],[.064,.334,.399,.123,.045]],ink)
 box(guard,0,-.642,.516,.652,.566,.107,slate,.024,.856)
 const axle=group(link)
 for(const x of [-1,1]){
 box(axle,x*.234,-.802,-.325,.076,1.164,.122,edge)
 disc(axle,x*.234,-.559,-.405,.047,.034,steel)
 }
 const hinge=group(knee)
 for(let x of [-.433,.433]){
 box(hinge,x,0,.194,.105,.128,.429,edge)
 disc(hinge,x,0,.395,.111,.144,steel,'x')
 }
 const tab=group(thigh,0,-1.791,.486)
 box(tab,0,-.292,0,.61,.669,.106,slate)
 shell(shin,[[-1.949,.517,.583,-.201,.11],[-1.671,.442,.651,-.122,.132],[-1.072,.402,.72,-.112,.111],[-.533,.567,.804,-.33,.182],[-.116,.456,.684,-.3,.181],[.031,.38,.542,.202,.085]],ink)
 shell(shin,[[-.671,.355,.833,.548,.056],[-.463,.422,.965,.399,.123],[.371,.29,.771,.291,.061],[.474,.227,.693,.29,.043]],slate)
 plate(shin,0,-.079,.891,[[-.349,-.302],[.331,-.428],[.236,.403],[-.215,.447]],.079,ink,.014).rotation.x=-.212
 for(const x of [-1,1]){
 box(shin,x*.183,-.886,.762,.188,.391,.09,coal,.019).rotation.x=-.101
 box(shin,x*.183,-.954,.814,.133,.097,.049,slate)
 const calf=group(shin,x*.45,-.63,.127)
 shell(calf,[[-.569,.063,.207,-.26,.03],[-.066,.153,.389,-.577,.067],[.232,.126,.356,-.515,.076],[.475,.044,.202,-.301,.019]],slate)
 for(const [y,z] of [[-.276,-.311],[-.962,-.181]]){
 box(shin,x*.542,y,z,.079,.222,.264,red,.017)
 box(shin,x*.592,y,z,.024,.137,.173,coal)}
 }
 plate(shin,0,-1.612,.696,[[-.277,-.137],[.277,-.137],[.277,.132],[.199,.132],[.199,.055],[-.199,.055],[-.199,.132],[-.277,.132]],.028,amber,.01)
 const sole=group(foot)
 for(let i=0;i<6;i++)box(sole,0,-.819,-.368+i*.268,1.044,.062,.167,0x81202c)
 shell(sole,[[-.827,.578,1.251,-.554,.079],[-.638,.558,1.232,-.531,.075],[-.568,.53,1.169,-.497,.089]],red)
 shell(sole,[[-.568,.532,1.163,-.49,.083],[-.427,.527,1.078,-.421,.112],[-.204,.471,.619,-.292,.09],[-.107,.411,.49,-.248,.096]],ink)
 box(sole,0,-.472,1.121,.464,.384,.114,red,.025,.817).rotation.x=-.527
 box(sole,0,-.061,.274,1.055,.472,1.013,slate,.05,.862).rotation.x=.243
 box(sole,0,-.014,.301,.894,.421,1.051,ink,.046,.883).rotation.x=.243
 joint(foot,0,0,0,.257,1.002)
 // Each shield half carries a hinged wing panel and a louvered root.
 const module=group(root),wing=group(module),fin=group(module)
 box(module,0,0,0,.558,.42,2.139,ink)
 for(let z of [-1.081,1.081]){let outlet=group(module,0,0,z);if(z<0)outlet.rotation.y=pi;vent(outlet,0,0,0,.566,.409)}
 disc(module,0,0,0,.267,.731,steel,'x')
 disc(module,.381,0,0,.2,.084,coal,'x')
 function blade(p,c,d){
 const b=plate(p,0,0,0,[[-.856,0],[.856,0],[.808,.648],[.407,2.733],[-.407,2.733],[-.808,.648]],d,c)
 b.rotation.y=half;return b}
 blade(fin,red,.246);const inset=blade(fin,ink,.032);inset.position.x=-.133;inset.scale.set(.875,.948,1)
 const panel=blade(fin,ink,.103);panel.scale.set(.867,.942,1);panel.position.x=.119
 for(const x of [-1,1]){
 const inset=group(fin,x*.189,0,0);inset.rotation.y=x*half
 plate(inset,0,0,0,[[-.419,.261],[.419,.261],[.677,.811],[.361,2.448],[-.361,2.448],[-.677,.811]],.028,slate,.012)
 box(inset,0,1.7,.024,.439,.067,.037,steel)
 box(inset,0,1.511,.029,.21,.052,.035,amber)
 box(inset,0,2.161,.03,.204,.357,.042,ink,.015,.834)
 }
 blade(wing,ink,.145)
 const outer=blade(wing,slate,.034);outer.scale.set(.876,.899,1);outer.position.x=.08
 for(let i=0;i<3;i++)box(wing,.11,.57+i*.145,0,.03,.046,1.35,coal)
 // Stencilled kit number on the outward face of the shield.
 if(s<0){
 const mark=group(fin,.228,.941,0);mark.rotation.y=half
 for(const [x,y,w,h] of [[-.317,0,.044,.324],[-.119,0,.044,.324],[-.216,.147,.183,.043],[-.216,-.147,.183,.043],[.083,.147,.213,.043],[.175,.074,.042,.148],[.084,0,.213,.043],[-.004,-.074,.043,.148],[.085,-.147,.221,.043],[.302,-.082,.032,.165],[.387,-.082,.032,.165],[.446,-.149,.133,.031]]){
 box(mark,x,y,0,w,h,.011,white,.002)}
 box(mark,0,-.252,0,.493,.023,.012,steel)
 }
 const adaptor=group(module)
 const mount=group(fore,0,-.84,-.762)
 box(mount,0,0,.152,.444,.415,.294,slate)
 box(mount,0,0,.038,.319,.31,.137,steel)
 const label=s>0?'L':'R'
 for(const [key,obj] of Object.entries({horn,collar,arm,upper,elbow,fore,lid,cuff,fist,face,leg,thigh,knee,rail,link,guard,hinge,shin,tab,foot,module,wing,fin,adaptor,mount,skirt}))obj.name=key+'.'+label
 box(adaptor,0,0,0,.143,.756,.155,steel)
 for(let j of [-1,1])disc(adaptor,0,j*.329,0,.118,.518,steel,'x')
 moves.push((f)=>{
 const {split:a,release:b,fold:c,raise:d,extend:e,unlock:h,swing:i,land:j,hands:k,arms:l,dock:m}=f
 const bend=phase(i,.34,1),seat=phase(j,0,.74),lock=phase(j,.42,1)
 const hip=1.472*bend,ankle=.946*bend,shoe=-1.53*phase(i,.16,.98)*(1-seat)
 const stance=.029*(1-bend)
 leg.rotation.z=stance
 thigh.rotation.x=-hip
 knee.rotation.x=hip
 rail.position.y=-.506-.545*e;rail.position.z=-.389*bend
 link.rotation.x=ankle
 foot.rotation.x=shoe-ankle;foot.rotation.z=-stance;foot.rotation.y=.058*(1-bend)
 // Maintain contact at both endpoints. Lift the heel clear during the fold.
 const rise=.48*Math.sin(-shoe)+.24*Math.sin(pi*i)
 waist.position.y=.85+(2.1*Math.cos(hip)-rail.position.y+1.594*Math.cos(ankle))*Math.cos(stance)+rise
 tab.rotation.x=-half*h+1.736*bend
 tab.position.z=.486-.361*bend
 guard.position.z=-.391+.384*lock;guard.position.y=-.039*lock;hinge.position.y=.204*e-.974*lock;hinge.position.z=.46*e+.38*phase(i,0,.38)-.88*lock-.395
 shin.rotation.x=-half*(phase(i,0,.51)-lock)
 shin.position.set(0,.204*e-.974*lock,.46*e+.38*phase(i,0,.38)-.88*lock)
 horn.rotation.z=-.94+.811*phase(b,0,.48);horn.rotation.x=-.483*phase(c,0,.49)
 collar.rotation.z=.289+1.284*phase(c,.13,.81)-.122*d
 skirt.position.z=.718+.234*b;upper.rotation.z=.205*(1-l)
 const curl=phase(k,.22,.79),open=phase(k,0,.28)-phase(k,.79,1)
 upper.rotation.x=-.08-.224*phase(l,.05,.92)
 elbow.rotation.x=-.706*phase(l,0,.74)
 fore.rotation.x=-.561*phase(l,.35,1)
 lid.rotation.x=1.184*open
 cuff.position.y=-1.56-.16*open
 fist.position.z=-.158*open
 fist.position.y=-1.867-.29*open+.506*phase(k,.74,1)
 fist.rotation.x=pi*curl;fist.rotation.y=.568*(1-curl)
 for(const [n,[finger,tip]] of digits.entries()){
 finger.rotation.z=(n===4?-.619:-.119)*(1-curl)
 tip.rotation.z=-.419*(1-curl)
 }
 face.rotation.x=pi-half*phase(k,.78,1)
 // Shield A crosses behind the torso, B stays on the left.
 const out=phase(a,0,.24),separate=phase(a,.22,.82),turn=phase(a,.68,1)
 const u=phase(m,0,.89),v=phase(m,.78,1)
 fore.updateWorldMatrix(true,false)
 const start=fore.localToWorld(new T.Vector3(1.082,-.855,0))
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
 body.position.y=1+.195*f.raise
 chest.position.z=.32*phase(f.release,.3,.88)+.241*f.raise
 chest.position.y=-.082*f.raise
 head.position.y=2.952-.39*phase(f.release,.47,1)-1.244*f.fold;head.position.z=-.113*f.fold
 bib.rotation.x=.2*f.release-1.61*f.raise;bib.position.z=1.04-1.299*f.raise
 backLock.position.z=-.49+.66*phase(f.raise,.18,.84)
 pack.rotation.x=pi*phase(f.raise,.04,.89)
 tower.rotation.x=.29*Math.sin(f.raise*pi)-.211*f.raise
 moves.forEach(fn=>fn(f))
 }
}
