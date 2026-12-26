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
    const host=ref.current, scene=new THREE.Scene(); scene.background=new THREE.Color('#07111f');
    const camera=new THREE.PerspectiveCamera(42,host.clientWidth/host.clientHeight,.1,200); camera.position.set(10,-13,9);
    const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(host.clientWidth,host.clientHeight); renderer.shadowMap.enabled=true; host.appendChild(renderer.domElement);
    const controls=new OrbitControls(camera,renderer.domElement); controls.target.set(0,0,1); controls.enableDamping=true; controls.maxPolarAngle=Math.PI*.48;
    scene.add(new THREE.HemisphereLight('#bfe8ff','#162338',2.3)); const key=new THREE.DirectionalLight('#fff2d0',4); key.position.set(5,-8,15); key.castShadow=true; scene.add(key);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(28,22),new THREE.MeshStandardMaterial({color:'#182a3d',roughness:.72,metalness:.15})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
    const grid=new THREE.GridHelper(28,28,'#294d68','#172c42'); grid.position.y=.01; scene.add(grid);
    const loader=new GLTFLoader(); loader.load(asset,g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.scene.position.set(-1,2,0);g.scene.scale.set(1.8,1.8,1.8);scene.add(g.scene);},undefined,e=>console.error(e));
    const geo=new THREE.CapsuleGeometry(.42,.25,8,16), mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#1687ff',metalness:.65,roughness:.22})); mesh.position.set(-4,-3,.55); mesh.castShadow=true; scene.add(mesh); robot.current=mesh;
    const ring=new THREE.Mesh(new THREE.RingGeometry(.65,.7,32),new THREE.MeshBasicMaterial({color:'#5ee6ff',transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;mesh.add(ring);
    const points=[new THREE.Vector3(-4,-3,.55),new THREE.Vector3(-2,-1,.55),new THREE.Vector3(1,-1,.55),new THREE.Vector3(3,2,.55)]; const curve=new THREE.CatmullRomCurve3(points);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)),new THREE.LineBasicMaterial({color:'#63e6ff'}));scene.add(line);
    let t=0, raf; const loop=()=>{raf=requestAnimationFrame(loop);t=(t+.0015)%1;if(robot.current){const p=curve.getPoint(t);robot.current.position.copy(p);robot.current.rotation.y=-t*6;}controls.update();renderer.render(scene,camera)};loop();
    const resize=()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};window.addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);renderer.dispose();host.removeChild(renderer.domElement)};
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
