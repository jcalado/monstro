// Orthographic stage in the same units as the game's 420-high viewBox.
(() => {
  const T = window.THREE;
  function fallback(){
    $('view').value='2d';
    $('view').options[0].disabled=true;
    document.body.dataset.view='2d';
    document.body.classList.remove('webgl');
    window.updateCast=()=>{
      $('view').value='2d';
      document.body.dataset.view='2d';
    };
  }
  if (!T || !window.WebGL2RenderingContext) return fallback();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return fallback();
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-210,210,210,-210,1,1200);
  camera.position.z = 600;
  scene.add(new T.HemisphereLight(0xfff3ff,0xb59aff,1.65));
  function light(color,power,x,y,z) {
    const lamp = new T.DirectionalLight(color,power);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light(0xffe6ce,2.1,-4,6,4);
  light(0x91eaff,4,4,3,-3);
  light(0xff86bf,2,-5,1,-2);

  const sphere = new T.SphereGeometry(1,40,28);
  const ink = 0x251539, cream = 0xffe09a;
  function group(parent,x=0,y=0,z=0) {
    const node = new T.Group();
    parent.add(node);
    node.position.set(x,y,z);
    return node;
  }
  function mesh(parent,geometry,color,x,y,z) {
    const node = new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.65}));
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  function oval(parent,color,x,y,z,a,b,c) {
    const node = mesh(parent,sphere,color,x,y,z);
    node.scale.set(a,b,c);
    return node;
  }
  function arc(parent,x,y,z,width,bend,radius) {
    const curve = new T.QuadraticBezierCurve3(
      new T.Vector3(-width,0,-4),new T.Vector3(0,bend*2,4),new T.Vector3(width,0,-4));
    const line = mesh(parent,new T.TubeGeometry(curve,24,radius,10),ink,x,y,z);
    for(const side of [-1,1]) oval(line,ink,width*side,0,-4,radius,radius,radius);
    return line;
  }

  // Comb short tapered locks down the sides, leaving the face and bib clear.
  function coat(root,color,hero) {
    const count = hero ? 11500 : 1600;
    const fur = new T.InstancedMesh(new T.ConeGeometry(1,1,5),new T.MeshStandardMaterial({color}),count);
    const lock = new T.Object3D();
    let seed = 43;
    const random = () => (seed = seed*16807%2147483647)/2147483647;
    let n=0;
    for(let i=0;i<count;i++){
      const y=2*random()-1, angle=random()*Math.PI*2;
      const r=Math.sqrt(1-y*y), x=r*Math.cos(angle), z=r*Math.sin(angle);
      if(z<-.25 || (z>.35 && Math.abs(x)<.76+random()*.13 && y<.59+random()*.16)) continue;
      lock.position.set(x*144,y*146,z*125);
      lock.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),
        new T.Vector3(x*.6+random()*.4-.2,y-.5,z*.6).normalize());
      const size=hero?2.2:4;
      lock.scale.set(size,10+random()*16,size);
      lock.updateMatrix();
      fur.setMatrixAt(n,lock.matrix);
      fur.setColorAt(n++,new T.Color().setScalar(.74+random()*.48));
    }
    fur.count=n;
    root.add(fur);
  }

  function patch(root,heart){
    const shape=new T.Shape();
    if(heart){
      shape.moveTo(0,-22);
      shape.bezierCurveTo(-55,15,-12,32,0,13);
      shape.bezierCurveTo(12,32,55,15,0,-22);
    } else {
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5, r=i%2?13:25;
        shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
      }
    }
    shape.closePath();
    mesh(root,new T.ExtrudeGeometry(shape,{depth:3,bevelSize:2,bevelThickness:2}),
      heart?0xff427d:0xffae22,0,-83,119);
  }
  function book(root){
    const prop=group(root,0,-98,142);
    for(const side of [-1,1]){
      const half=group(prop,0,0,0);
      half.rotation.z=side*.16;
      half.rotation.y=side*.32;
      mesh(half,new T.BoxGeometry(86,65,13),0xffedc3,side*43,4,0);
      mesh(half,new T.BoxGeometry(90,66,5),0x198c87,side*45,0,9);
      for(const y of [-25,25]) mesh(half,new T.BoxGeometry(74,2,2),cream,side*45,y,12);
      oval(half,cream,side*43,0,12,10,10,2);
      oval(half,0x684494,side*86,-7,11,15,21,10);
    }
    oval(prop,0x113860,0,0,10,8,36,7);
    mesh(prop,new T.BoxGeometry(11,24,3),0xff496c,22,-34,1);
  }
  let skin;
  function build({c,d,eyes,feat},hero=false){
    const root=group(scene,0,-24);
    const reader=skin==='reader', cute=skin==='kawaii', plush=skin==='plush';
    if(cute) c=new T.Color(c).lerp(new T.Color(0xffcfea),.33);
    const body=oval(root,c,0,0,0,cute?153:145,cute?136:147,126);
    if(cute) body.material.roughness=.24;
    if(skin==='classic') coat(root,c,hero);
    if(reader) book(root);
    if(plush || cute) patch(root,cute);
    if(plush){
      oval(root,ink,0,6,128,10,7,5);
      for(let i=0;i<36;i++){
        const a=i*Math.PI/18;
        oval(root,0xb47977,76*Math.cos(a),-69+54*Math.sin(a),100,4,1.6,2).rotation.z=a+Math.PI/2;
      }
    }
    if(cute){
      const bow=group(root,-93,113,80);
      bow.rotation.z=.42;
      for(const side of [-1,1]) oval(bow,0xff3775,side*20,0,0,17,21,10).rotation.z=side*.3;
      oval(bow,cream,0,0,9,12,12,8);
    }
    const bib=new T.Color(c).lerp(new T.Color(0xffeeee),.61);
    oval(root,bib,0,-69,76,89,70,42);
    const arms=[], lids=[];
    for(const s of [-1,1]){
      if(reader){
        oval(root,0xffe6bf,s*48,20,110,65,61,17);
        const point=mesh(root,new T.ConeGeometry(37,84,24),d,s*96,118,-8);
        point.rotation.z=-s*.56;
      } else if((!hero&&feat==='ears')||plush||cute){
        const ear=group(root,s*101,118,-12);
        ear.rotation.z=-s*(cute?.33:.58);
        if(cute){ear.position.set(s*65,137,-10);ear.scale.set(.9,1.24,1);}
        if(plush) ear.scale.set(1.25,.78,1);
        oval(ear,d,0,0,0,31,57,23);
        oval(ear,0xff91b7,0,6,12,19,39,14);
      }
      if(feat==='horns' && (!hero || skin==='classic')){
        const horn=group(root,s*57,129,12);
        horn.rotation.z=-s*.32;
        for(let i=0;i<4;i++){
          oval(horn,i%2?cream:0xffae45,0,i*10,0,19-i*3,14,18-i*3);
        }
      }
      const paw=group(root,s*69,-139,46);
      paw.rotation.z=s*.14;
      oval(paw,d,0,0,0,44,26,43);
      for(let j=-1;j<=1;j++) oval(paw,bib,j*17,4,38-j*j*3,7,8,6);
      const arm=group(root,s*124,-25,48);
      oval(arm,d,0,-27,0,27,51,30);
      oval(arm,c,-s*19,-42,14,12,19,13);
      arm.visible=!reader;
      arms.push({arm,s});
      const cheek=group(root,s*82,-12,101);
      cheek.rotation.y=s*.54;
      oval(cheek,0xff81a1,0,0,0,23,11,6);
      for(let j=-1;j<=1;j++) oval(cheek,0xffdac7,j*8,j===0?3:-1,6,2,2,1);
    }
    if(feat==='antenna'){
      oval(root,d,0,155,0,6,29,6);
      oval(root,cream,0,181,0,19,19,19);
    }
    for(let j=0;j<3;j++){
      const tuft=oval(root,c,22*(j-1),134,52,16,30-j*4,17);
      tuft.rotation.z=-.55;
    }
    for(let j=0;j<eyes;j++){
      const x=(j-(eyes-1)/2)*(eyes===3?64:96);
      const socket=group(root,x,31,125-x*x*.003);
      socket.scale.setScalar([0,1.36,1,.78][eyes]);
      if(reader){
        socket.position.z=133;
        mesh(socket,new T.TorusGeometry(43,4,10,48),0x412432,0,0,32);
        if(j>0) oval(socket,cream,-45,0,32,9,4,4);
      }
      const closed=arc(socket,0,0,5,28,-10,4);
      const open=group(socket);
      oval(open,0xfffafa,0,0,0,38,41,26);
      const iris=group(open,-x*.08,-2,22);
      oval(iris,0x56378b,0,0,0,26,29,12);
      oval(iris,ink,0,2,4,23,25,11).material.roughness=.24;
      oval(iris,0xffffff,-8,12,14,7,7,3);
      oval(iris,0xffffff,9,-7,14,3,3,2);
      const brow=arc(socket,0,49,6,26,5,5);
      lids.push({closed,open,iris,brow,x});
    }
    const smile=arc(root,0,-28,126,19,-8,3.4);
    const jaw=group(root,0,-36,125);
    oval(jaw,ink,0,0,0,33,21,6);
    oval(jaw,0xff527e,0,-10,5,21,9,3);
    const teeth=group(jaw);
    for(const s of [-1,1]) oval(teeth,0xffffff,15*s,11,6,6,9,4);
    return {root,pose(w,t,joy,walking=false){
      const anger=joy?0:clamp((w-.55)*3);
      root.rotation.y=Math.sin(t*1.7)*w*.09;
      for(const {closed,open,iris,brow,x} of lids){
        const amount=hero ? (joy ? 1 : x>0 ? phase(w,.15,.27) : phase(w,.34,.46)) : clamp((w-.12)/.35);
        closed.visible=amount<.1;
        open.visible=!closed.visible;
        open.scale.y=Math.max(.08,amount);
        iris.position.x=-x*.08+Math.sin(t*1.7)*5*w;
        brow.visible=anger>.02;
        brow.scale.y=anger;
        brow.rotation.z=Math.sign(x)*anger*.42;
      }
      smile.visible=walking||w<.3;
      jaw.visible=!smile.visible;
      jaw.scale.x=joy?1.12:.35+.7*clamp((w-.5)*3);
      jaw.scale.y=joy?1:.45+.5*w;
      teeth.visible=!joy&&w>.6&&!cute;
      for(const {arm,s} of arms) arm.rotation.z=s*(.22+(joy?1.95+.3*Math.sin(t*7):1.88*clamp((w-.7)/.3)));
    }};
  }

  const models=new Map();
  let hero;
  const landscape=window.createLandscape?.();
  if(!landscape) return fallback();
  const ambient=scene.children[0];
  renderer.setSize(840,840,false);
  canvas.style.cssText='display:block;width:420px;height:420px';
  let previous='';
  function pose(w,t,joy){
    if(document.body.dataset.view!=='3d'||!hero) return;
    const day=joy?1:clamp((wake-.25)/.5);
    landscape?.(day);
    ambient.intensity=1.35+day*.8;
    const key=[skin,day,w,Math.floor(t*30)*Math.sign(w),joy].join('/');
    if(key===previous) return;
    previous=key;
    hero.pose(w,t,joy);
    renderer.render(scene,camera);
  }

  $('model').append(canvas);
  document.body.classList.add('webgl');
  window.poseMonster=pose;
  const caches=new Map();
  const observers=new WeakMap();
  window.dressFriend=(el,i)=>{
    if(document.body.dataset.view!=='3d') return;
    if(!caches.has(skin)) caches.set(skin,[]);
    const cache=caches.get(skin);
    observers.get(el)?.disconnect();
    const svg=el.querySelector('svg');
    svg.querySelector('.rendered')?.remove();
    if(!cache[i]){
      const f=FRIENDS[i];
      const buddy=build(f);
      buddy.root.scale.set(f.rx/50,f.ry/47,.9);
      buddy.root.position.y=-174+165*f.ry/47;
      hero.root.visible=false;
      renderer.setSize(256,256,false);
      const snapshot=document.createElement('canvas');
      snapshot.width=snapshot.height=256;
      const ctx=snapshot.getContext('2d');
      cache[i]=[0,.65,1].map((state,index)=>{
        buddy.pose(state,0,false,index===1);
        renderer.render(scene,camera);
        ctx.clearRect(0,0,256,256);
        ctx.drawImage(canvas,0,0,256,256);
        return snapshot.toDataURL();
      });
      buddy.root.removeFromParent();
      renderer.setSize(840,840,false);
      buddy.root.traverse(node=>{
        if(node.geometry && node.geometry!==sphere) node.geometry.dispose();
        node.material?.dispose();
        if(node.isInstancedMesh) node.dispose();
      });
      hero.root.visible=true;
      renderer.render(scene,camera);
    }
    const pic=document.createElementNS(svg.namespaceURI,'image');
    pic.setAttribute('width',120);
    pic.setAttribute('height',120);
    pic.setAttribute('class','rest rendered');
    svg.append(pic);
    function refresh(){
      const sleeping=el.matches('.sleeping:not(.party)') && !svg.querySelector('.friendEye:not(.shut)');
      const src=cache[i][el.matches('.leaving')?2:sleeping?0:1];
      if(pic.getAttribute('href')!==src) pic.setAttribute('href',src);
    }
    refresh();
    const observer=new MutationObserver(refresh);
    observers.set(el,observer);
    observer.observe(el,{attributes:true,attributeFilter:['class'],subtree:true});
  };
  window.updateCast=()=>{
    if($('view').value!=='3d') { previous=''; return; }
    if(skin===$('skin').value && previous) return;
    skin=$('skin').value;
    if(hero) hero.root.visible=false;
    if(!models.has(skin)) models.set(skin,build({
      c:skin==='reader'?0x6552a4:0x9362ef,d:0x6842bb,eyes:2,feat:'horns'
    },true));
    hero=models.get(skin);
    hero.root.visible=true;
    previous='';
    pose(wake,0,happy);
    friends.forEach(window.dressFriend);
  };
  window.updateCast();
  for(const surface of [canvas,$('landscape')]) surface.addEventListener('webglcontextlost',()=>{
    canvas.remove();
    fallback();

    delete window.poseMonster;
    delete window.dressFriend;
  });
})();
