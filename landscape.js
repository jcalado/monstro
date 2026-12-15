// A shallow forest diorama behind the stage. Keep the timer moon and sky visible.
window.createLandscape=function(){
  const T=window.THREE, canvas=$('landscape');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!context) return;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-10,10,5,-5,.1,100);
  camera.position.set(0,5,24);
  camera.lookAt(0,0,0);
  const sky=new T.HemisphereLight(0xb5cfff,0x765996,1);
  const key=new T.DirectionalLight();
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-17,right:17,top:17,bottom:-17,far:65});
  key.shadow.normalBias=.035;
  scene.add(sky,key);
  scene.fog=new T.Fog(0x585695,23,46);
  const material=color=>new T.MeshStandardMaterial({color,roughness:.92});
  const ground=material(0x87bd84),pine=material(0x297967),cap=material(0x55af84);
  const bark=material(0x794e48),stone=material(0x8586a8),snow=material(0xfffaff);
  const sphere=new T.SphereGeometry(1,32,20);
  const cone=new T.ConeGeometry(1,1,12);
  const trunk=new T.CylinderGeometry(.7,1,1,10);
  function put(parent,shape,paint,x,y,z,a,b,c){
    const obj=new T.Mesh(shape,paint);
    obj.position.set(x,y,z);
    obj.scale.set(a,b,c);
    obj.receiveShadow=obj.castShadow=true;
    parent.add(obj);
    return obj;
  }
  put(scene,sphere,ground,0,-5,2,38,3.8,19);
  const sides=[];
  for(const sign of [-1,1]){
    const bank=new T.Group();
    scene.add(bank);
    bank.scale.x=sign;
    sides.push(bank);
    put(bank,sphere,ground,2,-4,-1,6,4.2,7);
    for(let i=0;i<8;i++){
      const x=6-i*2.7, h=3.3+Math.cos(i*4+sign)*1.3;
      put(bank,cone,stone,x,-h/2-2.7,-13,h,h*2,h);
      put(bank,cone,snow,x,h*.33-2.7,-13,h*.18,h*.35,h*.18);
    }
    for(let i=0;i<12;i++){
      const x=i<4?i*1.35:6-i*1.2;
      const z=i<4?-1-i%2*2:-6-i%3;
      const size=i<4?1.01-i*.24+.12*sign:.45+.3*Math.sin(i+sign);
      const tree=new T.Group();
      tree.position.set(x,i<4?-.5:-1.6,z);
      tree.scale.setScalar(size);
      bank.add(tree);
      put(tree,trunk,bark,0,.7,0,.18,1.6,.18);
      for(let j=0;j<3;j++){
        const r=1.05-.21*j, y=1.45+j*.68;
        put(tree,cone,pine,0,y,0,r,1.84,r);
        put(tree,cone,cap,0,y+.19,0,r*.86,1.57,r*.86);
      }
    }
    for(let i=0;i<13;i++){
      const r=.34+.18*Math.cos(i*3);
      put(bank,sphere,i%3?pine:cap,i*.49-1,-1.49+.3*Math.sin(i),4+Math.sin(i*2),r*1.3,r,r);
    }
  }
  let last='', daylight=0;
  function paint(day){
    daylight=day;
    if(document.body.dataset.view!=='3d') return;
    const season=currentSeason(), step=Math.round(day*24);
    const id=[innerWidth,innerHeight,season,step].join('/');
    if(last===id) return;
    const half=5*innerWidth/innerHeight;
    if(!last||camera.right!==half||canvas.clientHeight!==canvas.height){
      renderer.setSize(innerWidth,innerHeight,false);
      camera.left=-half;
      camera.right=half;
      camera.updateProjectionMatrix();
      sides.forEach((side,i)=>{
        side.position.x=(i?1:-1)*half*.91;
        side.scale.x=(i?1:-1)*Math.min(1,half/7);
      });
    }
    last=id;
    const t=step/24;
    ground.color.set(({winter:0xe6edff,autumn:0xe09b50,spring:0x98d479})[season]||0x75b879);
    cap.color.set(season==='winter'?0xf0f6ff:season==='autumn'?0xff9248:0x60b782);
    pine.color.set(season==='autumn'?0xad492c:0x27625e);
    key.position.set(12-24*t,9+7*t,6);
    key.color.set(0x99acff).lerp(new T.Color(0xffe6bc),t);
    key.intensity=.85+1.65*t;
    sky.intensity=.48+1.1*t;
    scene.fog.color.set(0x38366c).lerp(new T.Color(0xffe6c6),t);
    renderer.render(scene,camera);
  }
  window.addEventListener('resize',()=>{last='';paint(daylight)});
  $('seasonSel').addEventListener('input',()=>paint(daylight));
  return paint;
};
