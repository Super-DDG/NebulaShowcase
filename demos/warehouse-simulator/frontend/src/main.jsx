import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import './styles.css';

const asset='/assets/warehouse.glb';
function Scene({status}) {
  const ref=useRef(null); const robot=useRef(null);
  useEffect(()=>{
    const host=ref.current, scene=new THREE.Scene(); scene.background=new THREE.Color('#dce6ec');
    const camera=new THREE.PerspectiveCamera(38,host.clientWidth/host.clientHeight,.1,200); camera.position.set(12,-15,10);
    const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(host.clientWidth,host.clientHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1; host.appendChild(renderer.domElement);
    const controls=new OrbitControls(camera,renderer.domElement); controls.target.set(0,1,0); controls.enableDamping=true; controls.maxPolarAngle=Math.PI*.48;
    scene.add(new THREE.HemisphereLight('#ffffff','#718294',2.4)); const key=new THREE.DirectionalLight('#fff4df',3.2); key.position.set(8,-10,16); key.castShadow=true; key.shadow.mapSize.set(2048,2048); scene.add(key);
    const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,24),mat('#c7d1d7',.82)); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
    const laneMat=mat('#edf2f4',.9), lane=new THREE.Mesh(new THREE.PlaneGeometry(5.5,20),laneMat); lane.rotation.x=-Math.PI/2; lane.position.set(0,.012,0); scene.add(lane);
    const wall=new THREE.Mesh(new THREE.BoxGeometry(30,7,.25),mat('#b7c3ca')); wall.position.set(0,3.5,10); scene.add(wall);
    function shelf(x,z){const group=new THREE.Group(); const steel=mat('#263947',.5,.65), wood=mat('#8c5b35',.72); for(const y of [1.1,2.3,3.5]){const board=new THREE.Mesh(new THREE.BoxGeometry(4.4,.12,.8),steel);board.position.set(0,y,0);board.castShadow=true;group.add(board); for(let j=-1;j<=1;j++){const box=new THREE.Mesh(new THREE.BoxGeometry(.72,.5,.55),wood);box.position.set(j*1.25,y+.32,0);box.castShadow=true;group.add(box)}} for(const sx of [-2.05,2.05]){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,4,.12),steel);post.position.set(sx,2,0);post.castShadow=true;group.add(post)} group.position.set(x,0,z);scene.add(group)}
    shelf(-5,-3); shelf(5,-3); shelf(-5,4); shelf(5,4);
    const charger=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,1.8),mat('#f5b83d',.4,.2)); charger.position.set(0,.08,7); charger.receiveShadow=true; scene.add(charger);
    function createRobot(color, path, offset=0){
      const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(.95,.28,1.15),mat(color,.35,.35)); body.position.y=.35; body.castShadow=true;
      const top=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.16,24),mat('#263947',.3,.7)); top.position.y=.58; top.castShadow=true; g.add(body,top);
      const beacon=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),mat('#ffffff',.2,.1)); beacon.position.y=.72; g.add(beacon); g.position.copy(path.getPoint(offset)); scene.add(g); return g;
    }
    const points=[new THREE.Vector3(-3,.2,-5),new THREE.Vector3(-3,.2,-1),new THREE.Vector3(0,.2,-1),new THREE.Vector3(0,.2,3),new THREE.Vector3(3,.2,3)]; const curve=new THREE.CatmullRomCurve3(points);
    const points2=[new THREE.Vector3(3,.2,-5),new THREE.Vector3(3,.2,-1),new THREE.Vector3(0,.2,-1),new THREE.Vector3(0,.2,3),new THREE.Vector3(-3,.2,3)]; const curve2=new THREE.CatmullRomCurve3(points2);
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)),new THREE.LineBasicMaterial({color:'#f18f2e',transparent:true,opacity:.85}));scene.add(line);
    const line2=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve2.getPoints(80)),new THREE.LineBasicMaterial({color:'#18a999',transparent:true,opacity:.65}));scene.add(line2);
    const robots=[createRobot('#f18f2e',curve,0),createRobot('#18a999',curve2,.48)];
    const target=new THREE.Mesh(new THREE.RingGeometry(.55,.64,32),new THREE.MeshBasicMaterial({color:'#18a999',side:THREE.DoubleSide}));target.rotation.x=-Math.PI/2;target.position.set(3,.04,3);scene.add(target);
    let t=0,raf; const loop=()=>{raf=requestAnimationFrame(loop);t=(t+.0012)%1;robots[0].position.copy(curve.getPoint(t));robots[1].position.copy(curve2.getPoint((t+.48)%1));[robots[0],robots[1]].forEach((r,i)=>{const c=i?curve2:curve,q=c.getPoint(((t+(i?.48:0))+.01)%1);r.lookAt(q.x,.2,q.z)});controls.update();renderer.render(scene,camera)};loop();
    const resize=()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};window.addEventListener('resize',resize); return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);renderer.dispose();host.removeChild(renderer.domElement)};
  },[]);
  return <div className="scene"><div ref={ref} className="viewport"/><div className="scene-label">WAREHOUSE · FLOOR A <span className={status==='LIVE'?'live':''}>● {status}</span></div></div>
}
function App(){
  const [status,setStatus]=useState('SIMULATION');
  const [snapshot,setSnapshot]=useState({robots:[],orders:[],events:[]});
  useEffect(()=>{let ws; const load=()=>fetch('/api/v1/snapshot').then(r=>r.json()).then(setSnapshot).catch(()=>{}); load();
    try{ws=new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.hostname+':8787/api/v1/ws');ws.onopen=()=>setStatus('LIVE');ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='snapshot')setSnapshot(m.data)}}catch(e){}
    return()=>ws?.close();},[]);
  const orders=snapshot.orders||[], robots=snapshot.robots||[], events=snapshot.events||[];
  return <main><header><div className="brand"><b>✦ Nebula Operations</b><span>Autonomous warehouse orchestration</span></div><div className="actions"><button onClick={()=>setStatus(status==='LIVE'?'SIMULATION':'LIVE')}>{status==='LIVE'?'LIVE':'▶ START SIMULATION'}</button><span className="healthy">● ENGINE HEALTHY</span></div></header>
  <section className="metrics"><Metric label="ACTIVE ORDERS" value={orders.length||'—'} hint="live from simulator"/><Metric label="ROBOTS ONLINE" value={robots.length||'—'} hint="live from simulator"/><Metric label="THROUGHPUT" value="—" hint="awaiting metrics"/><Metric label="RESOURCE CONFLICTS" value="—" hint="event-derived"/><Metric label="FAILED TASKS" value="—" hint="event-derived" danger/></section>
  <section className="content"><Scene status={status}/><aside><h2>Order Inspector</h2><p className="muted">Selected order <b>{orders[0]?.id||'—'}</b></p><div className="order"><span>{orders[0]?'RUNNING':'IDLE'}</span><small>{orders[0]?.robot_id||'no assignment'}</small></div><h3>TASK TREE</h3><Tree name="OrderWorkflow" state={orders[0]?'RUNNING':'PENDING'} root/><Tree name="ReserveRobot" state={orders[0]?'DONE':'PENDING'}/><Tree name="NavigateRobot" state={orders[0]?'RUNNING':'PENDING'} active={!!orders[0]}/><Tree name="PickItems" state="PENDING"/><h3>EVENT STREAM</h3>{events.slice(-4).reverse().map((e,i)=><Event key={i} t={e.time_ms+' ms'} n={e.type} c={i?'cyan':'green'}/>)}</aside></section>
  <footer><div><b>LIVE EVENTS</b><span>event stream · simulator API</span></div><div className="events">{events.slice(-5).map((e,i)=><Event key={i} t={e.time_ms+' ms'} n={e.type} c="cyan"/>)}</div></footer></main>}
function Metric(p){return <div className="metric"><label>{p.label}</label><strong className={p.danger?'danger':''}>{p.value}</strong><small>{p.hint}</small></div>}; function Tree({name,state,active,root}){return <div className={'tree '+(root?'root ':'')+(active?'active':'')}><i/> <code>{name}</code><span>{state}</span></div>}; function Event({t,n,c}){return <div className="event"><i className={c}/><code>{n}</code><small>{t}</small></div>};

createRoot(document.getElementById('root')).render(<App/>);
