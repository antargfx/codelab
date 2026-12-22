/* Private Messenger. Static frontend; PeerJS Cloud is used only for WebRTC signaling. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const els={gate:$("gate"),chat:$("chat"),pin:$("pin"),gateStatus:$("gateStatus"),create:$("createBtn"),join:$("joinBtn"),state:$("connectionState"),messages:$("messages"),form:$("sendForm"),input:$("messageInput"),send:$("sendBtn"),room:$("roomLabel"),menu:$("menuBtn"),menuDialog:$("menuDialog"),closeMenu:$("closeMenuBtn"),clear:$("clearBtn"),confirm:$("confirmDialog"),confirmClear:$("confirmClearBtn"),cancelClear:$("cancelClearBtn"),leave:$("leaveBtn")};
const DB_PREFIX="private-messenger-v1:";
let peer=null,conn=null,roomId=null,roomPin=null,cryptoKey=null,salt=null,role=null,ready=false,items=[],pending=[],seen=new Set();
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const dbKey=()=>DB_PREFIX+roomId;
const randomId=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
function status(s){els.gateStatus.textContent=s}
function setConnected(ok){ready=ok;els.state.textContent=ok?"Connected • encrypted channel":"Waiting for peer…";els.input.disabled=!ok;els.send.disabled=!ok;if(ok){flushPending();syncHistory();}}
function validPin(){const p=els.pin.value.trim();if(!/^\d{4}$/.test(p)){status("Enter exactly four digits.");return null}return p}
function roomHash(pin){return crypto.subtle.digest("SHA-256",enc.encode("private-messenger-room:"+pin)).then(b=>Array.from(new Uint8Array(b).slice(0,12)).map(x=>x.toString(16).padStart(2,"0")).join(""))}
async function derive(pin,s){const material=await crypto.subtle.importKey("raw",enc.encode(pin),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:310000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function encrypt(obj){const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},cryptoKey,enc.encode(JSON.stringify(obj)));return {iv:b64(iv),data:b64(data)}}
async function decrypt(packet){const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(packet.iv)},cryptoKey,unb64(packet.data));return JSON.parse(dec.decode(plain))}
function save(){localStorage.setItem(dbKey(),JSON.stringify(items))}
function load(){try{items=JSON.parse(localStorage.getItem(dbKey())||"[]");if(!Array.isArray(items))items=[]}catch{items=[]}}
function render(){els.messages.replaceChildren();if(!items.length){const p=document.createElement("div");p.className="empty";p.textContent="No messages yet. Say hello.";els.messages.append(p);return}for(const m of items){const box=document.createElement("div");box.className="msg"+(m.sender===role?" mine":"");const body=document.createElement("div");body.textContent=m.text;const meta=document.createElement("div");meta.className="meta";const time=document.createElement("span");time.textContent=new Date(m.time).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});const del=document.createElement("button");del.className="delete";del.textContent="Delete";del.addEventListener("click",()=>deleteMessage(m.id));meta.append(time,del);box.append(body,meta);els.messages.append(box)}els.messages.scrollTop=els.messages.scrollHeight}
function sendRaw(data){if(conn&&conn.open){conn.send(data);return true}return false}
async function sendPacket(type,payload){const packet={v:1,type,payload:await encrypt(payload)};if(!sendRaw(packet)){pending.push(packet);}}
function flushPending(){const q=pending.splice(0);q.forEach(p=>sendRaw(p))}
async function syncHistory(){await sendPacket("history",{items:items.filter(x=>!x.deleted)})}
async function addMessage(text){const m={id:randomId(),text,time:Date.now(),sender:role};items.push(m);save();render();await sendPacket("message",m)}
async function deleteMessage(id){items=items.filter(x=>x.id!==id);save();render();await sendPacket("delete",{id})}
async function clearAll(){items=[];save();render();await sendPacket("clear",{at:Date.now()})}
async function receive(packet){if(!packet||packet.v!==1||!packet.payload)return;let p;try{p=await decrypt(packet.payload)}catch{console.warn("Could not decrypt packet");return}
if(packet.type==="message"){if(!items.some(x=>x.id===p.id)){items.push(p);save();render()}}
else if(packet.type==="delete"){items=items.filter(x=>x.id!==p.id);save();render()}
else if(packet.type==="clear"){items=[];save();render()}
else if(packet.type==="history"){const known=new Set(items.map(x=>x.id));for(const m of (p.items||[]))if(!known.has(m.id))items.push(m);save();render()}
}
function bindConnection(c){conn=c;c.on("open",()=>setConnected(true));c.on("data",d=>receive(d));c.on("close",()=>setConnected(false));c.on("error",e=>{console.error(e);setConnected(false)})}
function showChat(){els.gate.classList.add("hidden");els.chat.classList.remove("hidden");els.room.textContent="Room "+roomPin;render()}
async function setup(pin,mode){roomPin=pin;roomId=await roomHash(pin);role=mode;load();showChat();els.state.textContent="Connecting…";
const baseId="pm-"+roomId;
if(mode==="host"){peer=new Peer(baseId,{host:"0.peerjs.com",port:443,path:"/",secure:true,debug:1});peer.on("open",()=>{els.state.textContent="Room created • waiting for peer";});peer.on("connection",c=>{if(conn&&conn.open){c.close();return}bindConnection(c)});peer.on("error",e=>{els.state.textContent="Connection error: "+e.type;alert("Could not create room. It may already exist or the signaling service may be unavailable. Try joining, or choose another PIN.");console.error(e)})}
else{peer=new Peer(undefined,{host:"0.peerjs.com",port:443,path:"/",secure:true,debug:1});peer.on("open",()=>{const c=peer.connect(baseId,{reliable:true,serialization:"json"});bindConnection(c);const timer=setTimeout(()=>{if(!c.open){els.state.textContent="Host not found. Check the PIN and ask the other person to create the room first.";c.close()}},15000);c.on("open",()=>clearTimeout(timer));});peer.on("error",e=>{els.state.textContent="Connection error: "+e.type;console.error(e)})}
}
els.create.addEventListener("click",()=>{const p=validPin();if(p)setup(p,"host")});
els.join.addEventListener("click",()=>{const p=validPin();if(p)setup(p,"guest")});
els.form.addEventListener("submit",async e=>{e.preventDefault();const t=els.input.value.trim();if(!t||!ready)return;els.input.value="";await addMessage(t)});
els.input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();els.form.requestSubmit()}});
els.menu.addEventListener("click",()=>els.menuDialog.showModal());els.closeMenu.addEventListener("click",()=>els.menuDialog.close());els.clear.addEventListener("click",()=>{els.menuDialog.close();els.confirm.showModal()});els.cancelClear.addEventListener("click",()=>els.confirm.close());els.confirmClear.addEventListener("click",async()=>{await clearAll();els.confirm.close()});
els.leave.addEventListener("click",()=>{if(peer)peer.destroy();conn=null;peer=null;ready=false;els.chat.classList.add("hidden");els.gate.classList.remove("hidden");status("Disconnected. Your local message history remains saved.")});
window.addEventListener("beforeunload",()=>{if(peer)peer.destroy()});
})();