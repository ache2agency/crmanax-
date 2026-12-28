import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'
import {cargarTodo,masRecientesPrimero} from '../lib/cargar-todo.js'
import {conversacionesConPendientes} from '../lib/whatsapp/iniciar.js'

// Base simulada con el mismo tope de 1,000 filas por respuesta que Supabase.
function base(tablas,{fallarEn}={}) {
 const estado={consultas:0}
 estado.from=tabla=>{
  let filas=[...tablas[tabla]],tope=1000
  const q={select:()=>q,eq:(k,v)=>{filas=filas.filter(f=>f[k]===v);return q},gt:(k,v)=>{filas=filas.filter(f=>f[k]>v);return q},
   order:(k,{ascending})=>{filas.sort((a,b)=>(a[k]<b[k]?-1:a[k]>b[k]?1:0)*(ascending?1:-1));return q},limit:n=>{tope=Math.min(n,1000);return q},
   then:(ok,mal)=>Promise.resolve(++estado.consultas===fallarEn?{data:null,error:{message:'red'}}:{data:filas.slice(0,tope),error:null}).then(ok,mal)}
  return q
 }
 return estado
}
function crmFunction(name,globals) {
 const text=readFileSync(new URL('../app/crm.jsx',import.meta.url),'utf8')
 const ast=ts.createSourceFile('crm.jsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.JSX)
 let initializer
 function visit(node){if(ts.isVariableDeclaration(node) && node.name.getText(ast)===name)initializer=node.initializer.getText(ast);ts.forEachChild(node,visit)}
 visit(ast);assert.ok(initializer,`Función real ${name}`)
 const exports={};runInNewContext(`exports.call = ${initializer}`,{exports,cargarTodo,masRecientesPrimero,...globals});return exports.call
}
const id=i=>String((i*7919)%100003).padStart(6,'0')
const fecha=i=>new Date(Date.UTC(2026,4,1)+i*3600e3).toISOString()
const tel=i=>'+5255'+String(10000000+i)
const leads=Array.from({length:1023},(_,i)=>({id:id(i),whatsapp:tel(i),created_at:fecha(i),asignado_a:i%2?'a':'b'}))
const convs=Array.from({length:1044},(_,i)=>({id:id(i+2000),lead_id:leads[i]?.id??null,whatsapp:tel(i),ultimo_mensaje_at:fecha(i)}))

test('con 1,044 chats y 1,023 leads carga todo, en orden y sin falsos Sin iniciar',async()=>{
 const supabase=base({leads,whatsapp_conversaciones:convs});let L,C
 await crmFunction('fetchLeads',{supabase,setLoading(){},setLeads:v=>{L=v},showToast:assert.fail})('x',true)
 const devueltos=await crmFunction('fetchWhatsConvs',{supabase,setConvsLoading(){},setConvsLoaded(){},setWhatsConvs:v=>{C=v},fetchUltimosUsuarioMensajes(){},showToast:assert.fail})()
 assert.equal(L.length,1023);assert.equal(C.length,1044);assert.equal(devueltos,C)
 assert.equal(new Set(C.map(c=>c.id)).size,1044)
 assert.equal(L[0].created_at,fecha(1022));assert.equal(C[0].ultimo_mensaje_at,fecha(1043));assert.equal(C.at(-1).ultimo_mensaje_at,fecha(0))
 assert.equal(conversacionesConPendientes(C,L).filter(c=>c.sin_iniciar).length,0)
})

test('el asesor conserva el filtro de sus leads en todos los bloques',async()=>{
 let L;await crmFunction('fetchLeads',{supabase:base({leads}),setLoading(){},setLeads:v=>{L=v},showToast:assert.fail})('a',false)
 assert.equal(L.length,511);assert.ok(L.every(l=>l.asignado_a==='a'))
})

test('múltiplo exacto de 1,000 termina y un fallo a medias no devuelve lista parcial',async()=>{
 const exacta=base({t:leads.slice(0,1000)});assert.equal((await cargarTodo(()=>exacta.from('t').select())).data.length,1000);assert.equal(exacta.consultas,2)
 const falla=base({t:leads},{fallarEn:2});const r=await cargarTodo(()=>falla.from('t').select());assert.equal(r.data,null);assert.ok(r.error)
})

test('Sin iniciar real queda debajo de los chats de las últimas 24 h y arriba de los viejos',()=>{
 const ahora=Date.UTC(2026,11,28,20),hace=h=>new Date(ahora-h*3600e3).toISOString()
 const chats=[{id:'hoy',whatsapp:tel(1),ultimo_mensaje_at:hace(1)},{id:'viejo',whatsapp:tel(2),ultimo_mensaje_at:hace(30)},{id:'nulo',whatsapp:tel(3),ultimo_mensaje_at:null}]
 assert.deepEqual(conversacionesConPendientes(chats,[{id:'n',whatsapp:tel(9)}],ahora).map(c=>c.id),['hoy','sin-iniciar:n','viejo','nulo'])
})
