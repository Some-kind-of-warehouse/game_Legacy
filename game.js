
(() => {
"use strict";
const A = window.LEGACY_ASSETS;
const D = A.data;
const S = A.sprites;
// --- web balance/additions (runtime patch) ---
// ショップの素材価格は元のまま（D.MAT_PRICEはassets由来）
D.DAILY_SLOTS = [[10,0],[20,1],[35,2],[50,3],[72,4],[95,4]];
D.DAILY_MATS = {
  "0": {"草": 530000, "木材": 480000},
  "1": {"木材": 670000, "石": 590000, "布": 510000},
  "2": {"鉄": 760000, "石": 640000, "魂": 580000},
  "3": {"魂": 720000, "鉄": 980000, "石": 850000},
  "4": {"魂": 910000, "深淵の欠片": 650000, "鉄": 1250000, "石": 1080000}
};
D.DAILY_GOLD = {"0":800000,"1":4500000,"2":28000000,"3":320000000,"4":2200000000};
D.DUNGEONS = D.DUNGEONS.concat([
  {id:"prism", name:"虹晶の洞窟", kind:"mats", fee:8000000, unlock:20, base:null, poff:1, step:2, floors:5, theme:3, daily:false, boss:[0,0,0], frag:[0,0], desc:"虹色に輝く結晶が並ぶ洞窟。5階建て。敵を倒すたびに多くの素材が手に入り、ボスと踏破では大量にもらえる。素材集めの決定版。"},
  {id:"garden", name:"精霊の花園", kind:"exp", fee:12000000, unlock:22, base:null, poff:2, step:2, floors:5, theme:0, daily:false, boss:[0,0,0], frag:[0,0], emul:12, desc:"精霊が住まう穏やかな花園。5階建てで獲得経験値が12倍。修練の間より少し軽く、序盤〜中盤の育成に向く。"},
  {id:"shipgrave", name:"沈没船の墓場", kind:"gold", fee:35000000, unlock:32, base:null, poff:3, step:3, floors:5, theme:1, daily:false, boss:[0,0,0], frag:[0,0], gmul:6, desc:"沈んだ財宝船が集まる海底の墓場。5階建てで獲得ゴールドが6倍。宝物庫の前に寄れる金策ダンジョン。"},
  {id:"library", name:"禁書図書館", kind:"souls", fee:60000000, unlock:36, base:null, poff:2, step:3, floors:5, theme:5, daily:false, boss:[0,0,0], frag:[0,0], desc:"禁じられた魔導書が並ぶ図書館。5階建て。魂がたくさん手に入り、鍛冶や錬成の素材集めに最適。"},
  {id:"casino", name:"運命の賭場", kind:"arena", fee:150000000, unlock:55, base:75, step:4, floors:null, theme:2, daily:false, boss:[0,30,70], frag:[8,16], desc:"敵がすべてボスのボスラッシュ。1体倒すごとに次の階へ。ハイリスクだが装備と深淵の欠片が山ほど手に入る。"},
  {id:"moon", name:"月影の神殿", kind:"limited", fee:700000000, unlock:65, base:88, step:4, floors:5, theme:5, daily:false, boss:[0,0,0], frag:[0,0], desc:"月光に照らされた神殿。5階建てでボスが限定装備を確定で落とす。天空の城に並ぶ限定狙いのダンジョン。"},
  {id:"clock", name:"時空の狭間", kind:"endless", fee:800000000, unlock:80, base:110, step:6, floors:null, theme:5, daily:false, boss:[0,20,80], frag:[12,24], desc:"時が歪んだ狭間。階層が無限に続く超高難度ダンジョン。ミシック装備が非常に出やすく、深淵の欠片も多く手に入る。"},
  {id:"hell", name:"奈落の底", kind:"endless", fee:5000000000, unlock:90, base:125, step:7, floors:null, theme:4, daily:false, boss:[0,10,90], frag:[20,40], desc:"底の見えない奈落。終焉の塔に迫る高難度の無限ダンジョン。ミシックがほぼ確定で、欠片も大量。"},
  {id:"void", name:"虚無の果て", kind:"endless", fee:500000000000, unlock:135, base:180, step:9, floors:null, theme:5, daily:false, boss:[0,0,100], frag:[48,96], desc:"何もない虚無の空間。混沌の迷宮を超える過酷な試練。ボスは必ずミシックを落とし、深淵の欠片も桁違い。"}
]);
D.DUNGEONS.sort((a,b)=> (a.unlock-b.unlock) || (a.fee-b.fee)); // 解放順に並べる
const $ = (id)=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>Math.random()*(b-a)+a;
const rndi=(a,b)=>Math.floor(rnd(a,b+1));
const choice=(arr)=>arr[Math.floor(Math.random()*arr.length)];
const now=()=>Date.now()/1000;
const SAVE_KEY="legacy_cost_save_web_v1";

function jp(n){
  n=Number(n); if(!isFinite(n)) return "0"; const a=Math.abs(n);
  if(a>=100) return Math.round(n).toLocaleString("en-US");
  let s=n.toFixed(1); if(s.endsWith(".0")) s=s.slice(0,-2); return s;
}
function hexToRgb(c){ if(!c) return null; c=c.replace('#',''); if(c.length===3) c=c.split('').map(x=>x+x).join(''); return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]; }
function rgbToHex(r,g,b){return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');}
function lerpCol(a,b,t){ const ca=hexToRgb(a), cb=hexToRgb(b); if(!ca||!cb) return a; return rgbToHex(ca[0]+(cb[0]-ca[0])*t, ca[1]+(cb[1]-ca[1])*t, ca[2]+(cb[2]-ca[2])*t); }
function deepCopy(x){return JSON.parse(JSON.stringify(x));}
function weightedChoice(items, weights){ let total=0; for(const w of weights) total+=w; let r=Math.random()*total; for(let i=0;i<items.length;i++){ r-=weights[i]; if(r<=0) return items[i]; } return items[items.length-1]; }
function esc(s){ return String(s).replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m])); }

// data
const SLOTS=D.SLOTS, INV_TABS=D.INV_TABS, SLOT_STAT=D.SLOT_STAT, SLOT_BASE=D.SLOT_BASE, STAT_LABEL=D.STAT_LABEL;
const RARITY=D.RARITY, MATS=D.MATS, PCT=new Set(D.PCT), WTYPES=D.WTYPES, UNIQUES=D.UNIQUES, NAMED=D.NAMED;
const KINDS=D.KINDS, WVAR=D.WVAR, KVAR=D.KVAR, PREFIX=D.PREFIX, NOUN=D.NOUN;
const ITEMS=D.ITEMS, MAT_PRICE=D.MAT_PRICE, BUFF_OF=D.BUFF_OF, BUFF_NAME=D.BUFF_NAME;
const SKILLS_DEF=D.SKILLS, SKILL_MAX=D.SKILL_MAX;
const DEX_NAMES=D.DEX_NAMES; const FACILITIES=D.FACILITIES; const MATES=D.MATES;
const PETS=D.PETS, PET_MAX=D.PET_MAX; const BLADE_COL=D.BLADE_COL, THEMES=D.THEMES;
const CW=D.CW,CH=D.CH,GROUND=D.GROUND,FOOT=D.FOOT,HX=D.HX,MX=D.MX,BASE_Y=D.BASE_Y;
const BUILDINGS=D.BUILDINGS, FIXED_BLD=new Set(D.FIXED_BLD), BUILD_OPEN=D.BUILD_OPEN;
const MENU=D.MENU, PANEL_KEYS=D.PANEL_KEYS; const DAILY_SLOTS=D.DAILY_SLOTS, DAILY_GOLD=D.DAILY_GOLD, DAILY_MATS=D.DAILY_MATS;
const SPECIAL_MATS=D.SPECIAL_MATS, ALL_MATS=D.ALL_MATS; const RB_BOONS=D.RB_BOONS, RB_RARITY_COST=D.RB_RARITY_COST;
const DUNGEONS=D.DUNGEONS; const RCOL=D.RCOL, RTXT=D.RTXT;
const DEBT0=D.DEBT0, STRIKE_COST=D.STRIKE_COST, HEAL_COST=D.HEAL_COST, TP_MAX=D.TP_MAX;
const EB_BOOK_COST=D.EB_BOOK_COST, EB_BONUS=D.EB_BONUS, LV_CAP=D.LV_CAP;
const HERO_HAND=D.HERO_HAND, SWING_ANGLES=D.SWING_ANGLES, GEAR_COL=D.GEAR_COL;
const MONSTER_COUNT=D.MONSTER_COUNT; const EFFECTS=D.EFFECTS;
const EFF={}; for(const e of EFFECTS) EFF[e[0]]=e;
const UNIQUE_BY_ID={}; for(const u of UNIQUES) UNIQUE_BY_ID[u.id]=u;
const NAMED_BY_ID={}; for(const n of NAMED) NAMED_BY_ID[n.id]=n;
const DG_BY_ID={}; function rebuildDG(){ for(const k in DG_BY_ID) delete DG_BY_ID[k]; for(const d of DUNGEONS) DG_BY_ID[d.id]=d; } rebuildDG();
const NAMED_CHANCE=[0.04,0.20,0.30,0.40,0.60];
const FLATK=new Set(["atk","def","hp"]);
const HERO_PAL_TUNIC='#d8562a', HERO_PAL_TUNIC2='#a2381a', HERO_PAL_BOOTS='#dcdce8', WEAPON_DEFAULT_BLADE='#d8dfe8';
const ACH = [
  ['初陣','モンスターを10体倒す', s=>(s.stats.kills||0)>=10],
  ['狩人','モンスターを100体倒す', s=>(s.stats.kills||0)>=100],
  ['殲滅者','モンスターを1,000体倒す', s=>(s.stats.kills||0)>=1000],
  ['伝説の狩人','モンスターを10,000体倒す', s=>(s.stats.kills||0)>=10000],
  ['ボスハンター','ボスを10体倒す', s=>(s.stats.bosses||0)>=10],
  ['ボスキラー','ボスを100体倒す', s=>(s.stats.bosses||0)>=100],
  ['冒険者','ステージ10に到達', s=>(s.stats.best_stage||0)>=10],
  ['探検家','ステージ30に到達', s=>(s.stats.best_stage||0)>=30],
  ['開拓者','ステージ50に到達', s=>(s.stats.best_stage||0)>=50],
  ['覇者','ステージ100に到達', s=>(s.stats.best_stage||0)>=100],
  ['見習い','Lv20に到達', s=>(s.stats.best_lv||0)>=20],
  ['達人','Lv50に到達', s=>(s.stats.best_lv||0)>=50],
  ['英雄','Lv100に到達', s=>(s.stats.best_lv||0)>=100],
  ['返済の第一歩','借金を1%返済する', s=>s.debt<=DEBT0*0.99],
  ['折り返し地点','借金を半分返済する', s=>s.debt<=DEBT0*0.5],
  ['自由の身','借金を完済する', s=>!!s.cleared],
  ['レジェンド！','レジェンド以上の装備を入手する', s=>(s.stats.legend||0)>=1],
  ['神話の担い手','ミシック装備を入手する', s=>(s.stats.mythic||0)>=1],
  ['固有武器の主','固有効果を持つ武器を入手する', s=>(s.stats.unique||0)>=1],
  ['深淵の探索者','深淵の回廊でB5Fに到達する', s=>(s.dg.best.abyss||0)>=5],
  ['深淵の覇者','深淵の回廊でB20Fに到達する', s=>(s.dg.best.abyss||0)>=20],
  ['黄金の採掘者','黄金の鉱山を踏破する', s=>(s.dg.best.mine||0)>=5],
  ['遺跡の発掘者','忘れられた遺跡を踏破する', s=>(s.dg.best.relic||0)>=5],
  ['竜の巣の覇者','竜の巣でB10Fに到達する', s=>(s.dg.best.dragon||0)>=10],
  ['幽霊船の財宝','幽霊船を踏破する', s=>(s.dg.best.ghost||0)>=5],
  ['天空の覇者','天空の城を踏破する', s=>(s.dg.best.sky||0)>=5],
  ['闘技場の王者','古代闘技場でB10Fに到達する', s=>(s.dg.best.arena||0)>=10],
  ['魔王殺し','魔王城でB5Fに到達する', s=>(s.dg.best.castle||0)>=5],
  ['鍛冶見習い','強化に50回成功する', s=>(s.stats.enhanced||0)>=50],
  ['鍛冶の達人','強化に500回成功する', s=>(s.stats.enhanced||0)>=500],
  ['錬成師','錬成を10回成功させる', s=>(s.stats.fused||0)>=10],
  ['世代を超えて','世代交代を1回行う', s=>(s.gen||0)>=1],
  ['一撃必殺','1回で1,000,000以上のダメージを与える', s=>(s.stats.max_hit||0)>=1e6],
  ['図鑑の探求者','全種類のモンスターを30体ずつ倒す', s=>{ for(let i=0;i<MONSTER_COUNT;i++) if((s.dex[String(i)]||0)<30) return false; return true; }],
  ['修行僧','スキルを合計10レベル強化する', s=>Object.values(s.skills||{}).reduce((a,v)=>a+v,0)>=10],
];

function skillVal(key, lv){ if(key==='strike') return 3 + 0.25*lv; if(key==='heal') return Math.min(90, 40+2*lv); if(key==='focus') return 0.5*lv; return 0; }
function skillDesc(key, lv){ const s=SKILLS_DEF.find(x=>x[0]===key); return s[2].replace('{:.2f}', skillVal(key,lv).toFixed(2)).replace('{:.1f}', skillVal(key,lv).toFixed(1)).replace('{:.0f}', skillVal(key,lv).toFixed(0)); }
function facDesc(key, lv){
  if(key==='inn') return `出撃時にTPが${Math.min(100,10*lv)}%溜まった状態で始まる／回復薬の回復量 ${Math.min(100,50+5*lv)}%`;
  if(key==='storage') return `装備の持ち物上限 ${100+20*lv}個`;
  if(key==='dojo') return `EXP獲得 +${3*lv}%`;
  if(key==='bank') return `ゴールド獲得 +${3*lv}%`;
  if(key==='farm') return `1分ごとに素材を自動生産（量x${lv}）` + (lv>=5?"・鉄と石も":"") + (lv>=10?"・魂も":"") + "（放置中も生産）";
  if(key==='tavern') return `仲間の最大Lv ${10+5*lv}（戦士Lv1・魔法使いLv3・僧侶Lv5で解放）`;
  if(key==='kennel') return `同行できるペット ${lv===0?0:1+Math.floor(lv/4)}匹`;
  return '';
}
function dexUnit(key){ return key.startsWith('boss') ? 10 : 100; }


// item logic
function fxValue(key,r){ const e=EFF[key]; const lo=e[2], hi=e[3], scaled=e[4]; let v=rnd(lo,hi)*(scaled?RARITY[r][1]:(1+0.3*r)); return (key==='spd')?v:Math.round(v*10)/10; }
function rollFx(count,r){ const pool=Object.keys(EFF).slice(); for(let i=pool.length-1;i>0;i--){ const j=rndi(0,i); [pool[i],pool[j]]=[pool[j],pool[i]];} return pool.slice(0,Math.min(count,pool.length)).map(k=>[k,fxValue(k,r)]); }
function enhMult(it){ return Math.pow(1.15 + 0.01*it.r, it.lvl||0); }
function lvlCap(it){ return LV_CAP[it.r] + 5*(it.capb||0); }
function uniPower(it){ return ((it.r>=4)?1.5:1.0) * (1 + 0.1*(it.ulv||0)); }
function fxEff(it){ const em=enhMult(it); return (it.fx||[]).map(([k,v])=>[k, v*(FLATK.has(k)?em:1)]); }
function fxText(key,v){ const e=EFF[key]; if(!e){ if(key==='boss') return `ボスへのダメージ+${jp(v)}%`; if(key==='multi') return `2連撃率+${jp(v)}%`; if(key==='skill') return `強撃倍率+${Number(v).toFixed(1)}`; return key+'+'+v; } const label=e[1]; if(PCT.has(key)) return `${label}+${jp(v)}%`; if(key==='spd') return `${label}+${Number(v).toFixed(2)}`; return `${label}+${jp(v)}`; }
function wvarDef(wt, vt){ const v=WVAR[wt||'sword']?.[vt]; if(!v) return null; if(Array.isArray(v)) return {name:v[0], bm:v[1], spd:v[2]||0, fx:v[3]||{}, min:v[4]||1}; return {name:v.name||v.n, bm:v.bm??v.mul??1, spd:v.spd||0, fx:v.fx||{}, min:v.min??v.minStage??1}; }
function kvarDef(slot, kt, vt){ const v=KVAR[slot]?.[kt]?.[vt]; if(!v) return null; if(Array.isArray(v)) return {name:v[0], bm:v[1], fx:v[2]||{}, min:v[3]||1}; return {name:v.name||v.n, bm:v.bm??v.mul??1, fx:v.fx||{}, min:v.min??v.minStage??1}; }
function kindDef(slot, kt){ const k=KINDS[slot]?.[kt]; if(!k) return {name:slot,bm:1,fx:{},desc:''}; if(Array.isArray(k)) return {name:k[0], bm:k[1]??1, fx:k[2]||{}, desc:k[3]||''}; return {name:k.name||slot, bm:k.bm??1, fx:k.fx||{}, desc:k.desc||''}; }
function varName(it){ if(it.vt===undefined||it.vt===null) return null; if(it.slot==='武器'){ return wvarDef(it.wt||'sword', it.vt)?.name || null; } if(it.kt===undefined) return null; return kvarDef(it.slot, it.kt, it.vt)?.name || null; }
function makeNamed(n, stage=1){ const r=n.r, slot=n.slot; let base=SLOT_BASE[slot]*RARITY[r][1]*n.bm; const it={slot,r,lvl:0,base,g:1.0,fx:rollFx(Math.max(1,r),r),nid:n.id,v2:true}; if(slot==='武器'){ it.wt=n.wt; it.base=base*WTYPES[n.wt].atk; if(n.pid) it.pid=n.pid; if(n.look) it.look=n.look; } return it; }
function pickVar(table, stage){ const pool=[]; for(let i=0;i<table.length;i++){ const v=table[i]; const min = Array.isArray(v) ? (v.length>=5 ? v[4] : v[3]||1) : (v.min??v.minStage??1); if(min <= stage) pool.push(i);} return choice(pool.length?pool:[0]); }
function applyBrand(it, vname, stage){ const nn=NOUN[vname]; if(!nn || Math.random()>0.7) return; const pool=[]; for(let i=0;i<PREFIX.length;i++){ const p=PREFIX[i]; if(p[3] <= stage && (nn[1]==='m' || !p[4])) pool.push(i);} if(pool.length){ const i=choice(pool); it.pf=i; it.base*=PREFIX[i][1]; } }
function rarityUp(it){ const r=it.r; if(r>=4) return; it.base *= RARITY[r+1][1]/RARITY[r][1]; it.r=r+1; const used=new Set((it.fx||[]).map(x=>x[0])); const pool=Object.keys(EFF).filter(k=>!used.has(k)); if(pool.length){ const k=choice(pool); it.fx.push([k, fxValue(k,it.r)]);} if(it.slot==='武器' && it.r>=3 && !it.uid && !it.pid){ const cands=UNIQUES.filter(u=>u.wt===(it.wt||'sword')); if(cands.length){ it.uid=choice(cands).id; it.base*=1.15; } } }
function makeItem(stage,boss=false,rarity=null,luck=0.0,mtype=null,free=false){ let r; if(rarity===null){ const w=boss?[45,33,16,5,1]:[78,16,5,1,0.1]; const k=1+luck, bias=1+stage/80; const ws=[w[0]]; for(let i=1;i<RARITY.length;i++) ws.push(w[i]*k*Math.pow(bias,i)); r=weightedChoice([0,1,2,3,4],ws);} else r=rarity; const cands=NAMED.filter(n=>n.r===r && !n.only && n.min<=stage && (free || !n.from || (n.from && mtype!==null && n.from.includes(mtype)))); if(cands.length && Math.random() < NAMED_CHANCE[r]) return makeNamed(choice(cands), stage); const slot=choice(SLOTS); let base=SLOT_BASE[slot]*RARITY[r][1]; const it={slot,r,lvl:0,base,g:1.0,fx:rollFx(r+1,r),v2:true}; if(slot==='武器'){ const uniq=(r>=3)?choice(UNIQUES):null; const wt=uniq?uniq.wt:choice(Object.keys(WTYPES)); it.wt=wt; it.base=base*WTYPES[wt].atk*(uniq?1.15:1.0); if(uniq) it.uid=uniq.id; else { const vt=pickVar(WVAR[wt],stage); it.vt=vt; const vd=wvarDef(wt,vt); it.base*=vd.bm; applyBrand(it, vd.name, stage); } } else { const kt=rndi(0,KINDS[slot].length-1); it.kt=kt; const kd=kindDef(slot,kt); const vt=pickVar(KVAR[slot][kt],stage); it.vt=vt; const vd=kvarDef(slot,kt,vt); it.base=base*kd.bm*vd.bm; applyBrand(it, vd.name, stage); } return it; }
function fixItem(it){ if(!it || it.v2) return; const r=it.r, slot=it.slot; const g=it.g||1.0; let base=SLOT_BASE[slot]*RARITY[r][1]; if(slot==='武器') base *= WTYPES[it.wt||'sword'].atk * (it.uid?1.15:1.0); if(it.nid) base *= NAMED_BY_ID[it.nid].bm; it.base=base; it.fx=(it.fx||[]).map(([k,v])=>[k, FLATK.has(k)? v/g : v]); it.lvl=Math.min(it.lvl||0, lvlCap(it)); it.g=1.0; it.v2=true; }
function itemTitle(it){ if(it.nid) return NAMED_BY_ID[it.nid].name; const vn=varName(it); const brand=(it.pf!==undefined && vn && NOUN[vn]) ? (PREFIX[it.pf][0]+NOUN[vn][0]) : null; if(it.slot==='武器'){ if(it.uid) return UNIQUE_BY_ID[it.uid].name; return brand || vn || WTYPES[it.wt||'sword'].name; } if(it.kt!==undefined) return brand || vn || kindDef(it.slot,it.kt).name; return it.slot; }
function itemName(it){ return (it.lock?'【鍵】':'') + `[${RARITY[it.r][0]}] ${itemTitle(it)}+${it.lvl||0}` + (it.rbn?`（転生${it.rbn}）`:''); }
function itemSummary(it){ const stat=SLOT_STAT[it.slot]; const parts=[]; if(it.slot==='武器') parts.push(WTYPES[it.wt||'sword'].name); parts.push(`${STAT_LABEL[stat]}+${jp(it.base * enhMult(it))}`); for(const [k,v] of fxEff(it)) parts.push(fxText(k,v)); if(it.uid) parts.push('固有:'+UNIQUE_BY_ID[it.uid].desc); if(it.nid) parts.push('名品:'+NAMED_BY_ID[it.nid].desc); return parts.join(' / '); }
function itemDetail(it){ const stat=SLOT_STAT[it.slot]; const lines=[itemName(it)]; if(it.slot==='武器'){ const w=WTYPES[it.wt||'sword']; lines.push(`種類: ${w.name}（${w.desc}）`); if(it.vt!==undefined && it.vt!==null){ const vd=wvarDef(it.wt||'sword', it.vt); if(vd){ const f_=1+0.2*it.r; const extra=[`攻撃力x${vd.bm.toFixed(2)}`]; if(vd.spd) extra.push(`攻撃速度${vd.spd>0?'+':''}${vd.spd.toFixed(2)}`); for(const [k,v] of Object.entries(vd.fx)) extra.push(fxText(k,v*f_)); lines.push('　└ '+vd.name+'：'+extra.join(' / ')); } } } else if(it.kt!==undefined){ const kd=kindDef(it.slot,it.kt); lines.push(`種類: ${kd.name}（${kd.desc}）`); if(it.vt!==undefined && it.vt!==null){ const vd=kvarDef(it.slot,it.kt,it.vt); if(vd){ const f_=1+0.2*it.r; const extra=[`基礎値x${vd.bm.toFixed(2)}`]; for(const [k,v] of Object.entries(vd.fx)) extra.push(fxText(k,v*f_)); lines.push('　└ '+vd.name+'：'+extra.join(' / ')); } } } if(it.pf!==undefined){ const pm=PREFIX[it.pf][1], pfx=PREFIX[it.pf][2]||{}; let s=`　└ 銘「${itemTitle(it)}」：基礎値x${pm.toFixed(2)}`; for(const [k,v] of Object.entries(pfx)) s += ' / '+fxText(k, v*(1+0.2*it.r)); lines.push(s); } if(it.rbn) lines.push(`　└ 転生 ${it.rbn}回：基礎値 x${(1+EB_BONUS*it.rbn).toFixed(1)}（転生のたびに永続で+${(EB_BONUS*100).toFixed(0)}%）`); lines.push(`基礎: ${STAT_LABEL[stat]}+${jp(it.base * enhMult(it))}`); lines.push(`強化: +${it.lvl||0}/${lvlCap(it)}（x${enhMult(it).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}）`); for(const [k,v] of fxEff(it)) lines.push(`効果: ${fxText(k,v)}`); if(it.nid) lines.push('名品: '+(NAMED_BY_ID[it.nid]?.desc||'') + (it.look?'（専用デザイン）':'')); if(it.uid) lines.push(`固有効果 x${uniPower(it).toFixed(2)}: `+(UNIQUE_BY_ID[it.uid]?.desc||'')); else if(it.pid) lines.push(`特殊効果 x${uniPower(it).toFixed(2)}`); lines.push(`売値: ${jp(sellValue(it))}G` + (it.lock?'  (ロック中)':'')); return lines.join('\n'); }
function sellValue(it){ return Math.max(1, Math.floor(30 * Math.pow(4,it.r) * Math.pow(1.12, it.lvl||0))); }
function canRebirth(it){ return !!it && it.r>=4 && (it.lvl||0) >= LV_CAP[4]; }
function rebirthItem(it){ const n=it.rbn||0; it.base *= (RARITY[0][1]/RARITY[it.r][1]) * ((1+EB_BONUS*(n+1))/(1+EB_BONUS*n)); it.r=0; it.lvl=0; it.rbn=n+1; it.fx=rollFx(1,0); }
function expNeed(lv){ return Math.floor(20*Math.pow(1.15, lv-1) + lv*5); }

function rarityColor(r){ return RCOL[r]||'#fff'; }
function rarityTextColor(r){ return RTXT[r]||'#fff'; }

// sprite rendering
const imgCache = new Map();
function gridToCanvas(grid, scale=2, flash=null){
  const k = (grid._id||'')+'|'+scale+'|'+(flash||'');
  if(grid._id && imgCache.has(k)) return imgCache.get(k);
  const h=grid.length, w=grid[0].length;
  const c=document.createElement('canvas'); c.width=w*scale; c.height=h*scale;
  const ctx=c.getContext('2d');
  for(let y=0;y<h;y++){
    const row=grid[y]; let x=0;
    while(x<w){
      const col=row[x]; if(!col){x++; continue;}
      let x2=x; while(x2+1<w && row[x2+1]===col) x2++;
      let drawCol=col;
      if(flash==='sil') drawCol='#1a1a2a';
      else if(flash==='ice') drawCol=lerpCol(col,'#8ae0ff',0.55);
      else if(flash==='white'){ const rgb=hexToRgb(col); if(rgb && (rgb[0]+rgb[1]+rgb[2])>200) drawCol='#ffffff'; }
      ctx.fillStyle=drawCol; ctx.fillRect(x*scale,y*scale,(x2-x+1)*scale,scale); x=x2+1;
    }
  }
  if(grid._id) imgCache.set(k,c);
  return c;
}
let _sid=1; function tagSprites(obj){ if(!obj||typeof obj!=='object') return; if(Array.isArray(obj)){ if(obj.length && Array.isArray(obj[0])){ obj._id=_sid++; return; } for(const v of obj) tagSprites(v); return; } for(const k of Object.keys(obj)) tagSprites(obj[k]); }
tagSprites(S);

function makeBg(th){ const sky=S.bg['sky_'+th]; const ground=S.bg['ground_'+th]; const c=document.createElement('canvas'); c.width=CW; c.height=CH; const ctx=c.getContext('2d'); ctx.drawImage(gridToCanvas(sky,2),0,0); const gc=gridToCanvas(ground,2); ctx.drawImage(gc,0,CH-gc.height); return c; }
function makeTownBg(){ return gridToCanvas(S.bg['town'],2); }
const bgCache={}; function getBg(key){ if(!bgCache[key]) bgCache[key]=(key==='town'?makeTownBg():makeBg(+key)); return bgCache[key]; }
function drawSprite(ctx, grid, x, y, opts={}){ const scale=opts.scale||2; const img=gridToCanvas(grid, scale, opts.flash||null); const dw=img.width, dh=img.height; const dx=Math.round(x-dw/2); const dy=Math.round(y-dh); ctx.save(); if(opts.alpha!==undefined) ctx.globalAlpha=opts.alpha; if(opts.flip){ ctx.translate(Math.round(x),0); ctx.scale(-1,1); ctx.drawImage(img, Math.round(-dw/2), Math.round(y-dh)); } else { ctx.drawImage(img, dx, dy); } ctx.restore(); return {x:dx,y:dy,w:dw,h:dh}; }

// state
function newState(){ return { gold:0,debt:DEBT0,cleared:false,mats:Object.fromEntries(ALL_MATS.map(m=>[m,0])), lv:1,exp:0,pts:0,str:0,vit:0,agi:0, stage:1,max_stage:1,gen:0,artifacts:0, equip:Object.fromEntries(SLOTS.map(s=>[s,null])), inv:[], autosell:true, items:Object.fromEntries(ITEMS.map(i=>[i[0],0])), buffs:{atk:0,gold:0,exp:0}, stats:{kills:0,bosses:0,gold_total:0,legend:0,enhanced:0,fused:0,max_hit:0,play:0,best_stage:1,best_lv:1,mythic:0,unique:0}, daily:{date:"",bought:[]}, dg:{best:{},daily:{}}, rb:{atk:0,hp:0,gold:0,exp:0,drop:0}, codex:[], rebooks:0, ach:[], dex:{}, skills:{strike:0,heal:0,focus:0}, luk:0,tec:0, fac:Object.fromEntries(FACILITIES.map(f=>[f[0],0])), mates:Object.fromEntries(MATES.map(m=>[m[0],0])), pets:{}, pet_on:[], farm_acc:0, rarity_ver:2, saved_at:null }; }
const G = { s:newState(), mon:null, kills:0, acc_h:0, acc_m:0, hp:20, tp:0, sel:null, mode:'field', t:0, scroll:0, atk_t:0, flash_t:0, text_cd:0, spawn_t:1, floats:[], bgKey:null, slow_t:0, ach_txt:'', mate_acc:{}, mate_t:{}, dailyCache:null, dg:null, projs:[], bolts:[], freeze_t:0, cur_wt:'sword', cur_col:'#cfd8e3', panel:null, invTab:0, smithIdx:-1, smithFxIdx:0, codexIdx:-1, dgIdx:0, rbIdx:-1, synthA:null, synthB:null, matBuyQty:{}, saveDisabled:false, last:now(), alast:now(), lastSave:now(), scene:null, sctx:null, weaponImg:null, heroImg:null, weaponGrip:[0,0] };

function log(msg){ const el=$('log'); const t=new Date().toLocaleTimeString('ja-JP',{hour12:false}); el.textContent = `[${t}] ${msg}\n` + el.textContent.slice(0,4000); }
function floatText(x,y,text,color='#ffe14a',size=12,life=0.9){ G.floats.push({x,y,text,color,size,life,max:life,vy:-28}); }
function needBase(what){ if(G.mode!=='base'){ log(`${what}は拠点でのみ行えます（「拠点へ戻る」）。`); return true; } return false; }

function dexBonus(){ return 0.01 * Object.entries(G.s.dex||{}).reduce((a,[k,n])=> a + Math.min(10, Math.floor(n / (k.startsWith('boss')?10:100))), 0); }
function achBonus(){ return 0.01 * (G.s.ach||[]).length; }
function dropsGain(){ const s=G.s; return 3 + Math.floor(s.max_stage/4) + Math.floor(s.lv/10) + (s.gen||0); }
function checkAch(){
  const s=G.s;
  s.stats.best_stage = Math.max(s.stats.best_stage||0, s.max_stage||0);
  s.stats.best_lv = Math.max(s.stats.best_lv||0, s.lv||0);
  for(const [name, desc, fn] of ACH){
    if(!(s.ach||[]).includes(name) && fn(s)){
      s.ach.push(name);
      log(`★実績解除「${name}」（攻撃力・HP+1%）`);
      floatText(CW/2, 135, `実績解除「${name}」`, '#ffe14a', 14, 2.0);
    }
  }
}
function petBonus(){
  const b={gold:0,exp:0,spd:0,dodge:0,hp:0,crit:0,drop:0,atk:0,leech:0,critdmg:0,def:0,tp:0};
  for(const [key,, ,ek,per] of PETS){ if((G.s.pet_on||[]).includes(key) && G.s.pets[key]) b[ek]+=per*G.s.pets[key]; }
  return b;
}
function petSlotN(){ const lv=G.s.fac.kennel||0; return lv===0?0:(1+Math.floor(lv/4)); }
function curStage(){ if(G.dg) return G.dg.base + (G.dg.floor-1)*DG_BY_ID[G.dg.id].step; return G.s.stage; }
function stageTheme(){ return ((curStage()-1)/10|0) % THEMES.length; }

function invRoom(){ return G.s.inv.length < 100 + 20*(G.s.fac.storage||0); }
function noteItem(it){ const nid=it.nid; if(nid && !G.s.codex.includes(nid)){ G.s.codex.push(nid); log(`装備図鑑に登録: ${NAMED_BY_ID[nid].name}`); } }
function giveItem(it, head){ const s=G.s; if(it.r>=3) s.stats.legend++; if(it.r>=4) s.stats.mythic++; if(it.uid||it.pid) s.stats.unique++; noteItem(it); if(invRoom()) s.inv.push(it); else { s.gold += sellValue(it); log(head + `：持ち物がいっぱいで ${itemName(it)} を売却した（${jp(sellValue(it))}G）`); return; } log(`${head}：${itemName(it)}`); floatText(HX+40, FOOT-120, "★ " + RARITY[it.r][0] + "装備！", rarityTextColor(it.r), 14, 1.4); refreshEquip(); }
function bestiaryCount(){ const n=new Set(); for(const x of NAMED) n.add(x.id); for(const x of UNIQUES) n.add(x.id); return n.size; }
function ownedNamedCount(){ const s=new Set(G.s.codex||[]); for(const sl of SLOTS){ const it=G.s.equip[sl]; if(it && it.nid) s.add(it.nid); } for(const it of G.s.inv){ if(it && it.nid) s.add(it.nid); } return s.size; }

function calc(){
  const s=G.s;
  const t={atk:0,def:0,hp:0,tp:0,atk_pct:0,hp_pct:0,spd:0,gold_pct:0,exp_pct:0,crit:0,critdmg:0,dodge:0,drop:0,leech:0,boss:0,multi:0,skill:0};
  let weapon=null, uid=null, upower=1.0;
  for(const slot of SLOTS){
    const it=s.equip[slot]; if(!it) continue;
    const em=enhMult(it), f=1+0.2*it.r;
    t[SLOT_STAT[slot]] += it.base*em;
    for(const [k,v] of (it.fx||[])) t[k]=(t[k]||0)+v*(FLATK.has(k)?em:1);
    if(it.nid && NAMED_BY_ID[it.nid]) for(const [k,v] of Object.entries(NAMED_BY_ID[it.nid].stats||{})) t[k]=(t[k]||0)+v;
    if(it.pf!==undefined && PREFIX[it.pf]) for(const [k,v] of Object.entries(PREFIX[it.pf][2]||{})) t[k]=(t[k]||0)+v*f;
    if(it.kt!==undefined){
      for(const [k,v] of Object.entries(kindDef(slot,it.kt).fx||{})) t[k]=(t[k]||0)+v;
      if(it.vt!==undefined){
        const vd=kvarDef(slot,it.kt,it.vt);
        if(vd) for(const [k,v] of Object.entries(vd.fx||{})) t[k]=(t[k]||0)+v*f;
      }
    }
    if(slot==='武器'){
      const wt=it.wt||'sword';
      t.spd += WTYPES[wt].spd||0;
      for(const [k,v] of Object.entries(WTYPES[wt].fx||{})) t[k]=(t[k]||0)+v;
      if(it.vt!==undefined){
        const vd=wvarDef(wt,it.vt);
        if(vd){ t.spd += vd.spd||0; for(const [k,v] of Object.entries(vd.fx||{})) t[k]=(t[k]||0)+v*f; }
      }
      const pid=it.uid||it.pid;
      if(pid){
        uid=pid; upower=uniPower(it);
        if(UNIQUE_BY_ID[pid]) for(const [k,v] of Object.entries(UNIQUE_BY_ID[pid].stats||{})) t[k]=(t[k]||0)+v*upower;
      }
      weapon=wt;
    }
  }
  const pb=petBonus();
  t.gold_pct += pb.gold + 3*(s.fac.bank||0);
  t.exp_pct += pb.exp + 3*(s.fac.dojo||0);
  t.spd += pb.spd; t.dodge += pb.dodge; t.hp_pct += pb.hp; t.crit += pb.crit;
  t.drop += pb.drop; t.atk_pct += pb.atk; t.leech += pb.leech;
  t.critdmg += pb.critdmg; t.def += pb.def; t.tp += pb.tp;
  const rb=s.rb||{};
  t.atk_pct += 3*(rb.atk||0); t.hp_pct += 3*(rb.hp||0);
  t.gold_pct += 3*(rb.gold||0); t.exp_pct += 3*(rb.exp||0); t.drop += 3*(rb.drop||0);
  const gm = 1 + 0.25*(s.gen||0) + 0.01*(s.artifacts||0) + 0.01*(s.ach||[]).length + dexBonus();
  const b=s.buffs||{};
  return {
    atk: (5 + s.str*2 + t.atk) * (1 + t.atk_pct/100) * gm * (b.atk>0?1.5:1),
    maxhp: (50 + s.vit*10 + t.hp) * (1 + t.hp_pct/100) * gm,
    def: s.vit + t.def,
    aps: clamp(1 + s.agi*0.03 + t.spd, 0.3, 20.0),
    tpgain: 5 + t.tp + 0.5*(s.skills.focus||0),
    crit: Math.min(80.0, 5 + t.crit + s.luk*0.3),
    critdmg: (150 + t.critdmg + s.tec*2)/100,
    dodge: Math.min(50.0, t.dodge + s.tec*0.2),
    drop: 1 + (t.drop + s.luk*0.5)/100,
    luck: s.luk*0.02,
    leech: t.leech, boss: t.boss, multi: t.multi, skill: t.skill,
    wt: weapon, uid, upower,
    gold: (1 + t.gold_pct/100)*(b.gold>0?2:1),
    exp: (1 + t.exp_pct/100)*(b.exp>0?2:1),
    pet: pb
  };
}

function spawn(){
  const n=curStage();
  const boss = (G.kills % 10 === 9) || !!(G.dg && DG_BY_ID[G.dg.id].kind==='arena');
  const k = boss?5:1;
  const hp = 15 * Math.pow(1.3, n-1) * k;
  const idxPool = [((n-1)/2|0) % MONSTER_COUNT, (((n-1)/2|0)+3) % MONSTER_COUNT];
  const type = boss ? ((((n-1)/10|0)%2===0)? -1 : -2) : choice(idxPool);
  G.mon = { boss, type, hp, max:hp, atk:3*Math.pow(1.25,n-1)*(boss?1.5:1), gold:8*Math.pow(1.33,n-1)*k, exp:6*Math.pow(1.2,n-1)*(boss?4:1), name: G.dg ? (boss?`B${G.dg.floor}Fのボス`:`B${G.dg.floor}Fのモンスター`) : (boss?`ステージ${n}のボス`:`ステージ${n}のモンスター`) };
  G.spawn_t = 0; G.freeze_t=0;
}

function checkLevel(){ const s=G.s; while(s.exp >= expNeed(s.lv)){ s.exp -= expNeed(s.lv); s.lv += 1; s.pts += 3; log(`レベルアップ！ Lv${s.lv}（ステータスポイント+3）`); } }

function makeLimited(did='relic'){ const pool=NAMED.filter(n=>n.only===did); return makeNamed(weightedChoice(pool, pool.map(n=>1/(n.r-1))), 1); }

function addBolt(){ const pts=[]; let x=HX+90,y=FOOT-90; const tx=MX-20,ty=FOOT-90; const steps=6; for(let i=0;i<=steps;i++){ const t=i/steps; pts.push([x+(tx-x)*t + (i===0||i===steps?0:rnd(-18,18)), y+(ty-y)*t + (i===0||i===steps?0:rnd(-25,25))]); } G.bolts.push({pts,life:0.18,max:0.18}); }
function addProj(kind, col='#a060ff'){ if(G.projs.length>=6) return; G.projs.push({kind,col,t:0,y:FOOT-62}); }

function weaponProcs(st,dmg){
  const uid=st.uid; if(!uid||!G.mon) return;
  const pw=st.upower, m=G.mon, r=Math.random(); let ex=0, txt='', col='#ffffff';
  if(uid==='ignis' && r<0.15*pw){ ex=st.atk*1.5*pw; txt='炎上！'; col='#ff7a30'; }
  else if(uid==='thor' && r<0.20*pw){ ex=st.atk*1.6*pw; txt='落雷！'; col='#ffe14a'; addBolt(); }
  else if(uid==='breaker' && r<0.08*pw){ ex=st.atk*2*pw; txt='破砕！'; col='#e0e4f0'; }
  else if(uid==='slayer' && r<0.12*pw){ ex=m.max*(m.boss?0.015:0.03)*pw; txt='竜断！'; col='#ff5a5a'; }
  else if(uid==='frost' && r<0.10*pw){ G.freeze_t=2.0*pw; floatText(MX,FOOT-130,'凍結！','#8ae0ff',14,1.0); }
  else if(uid==='quake' && r<0.15*pw){ ex=st.atk*1.2*pw; txt='地揺れ！'; col='#e8c080'; G.freeze_t=1.2*pw; }
  else if(uid==='tuna' && r<0.08*pw){ G.freeze_t=1.5*pw; floatText(MX,FOOT-130,'ビチビチ！','#8ab8e8',14,1.0); }
  else if(uid==='excalibur' && r<0.10*pw){ ex=st.atk*3*pw; txt='聖光！'; col='#fff2a0'; G.hp=Math.min(st.maxhp, G.hp + st.maxhp*0.03); }
  else if(uid==='longinus' && r<0.12*pw){ ex=st.atk*2.5*pw; txt='聖槍！'; col='#ff9ab0'; addBolt(); }
  if(uid==='darkblade') G.hp=Math.max(1.0, G.hp - st.maxhp*0.004);
  if(ex){ m.hp-=ex; G.s.stats.max_hit=Math.max(G.s.stats.max_hit||0, ex); floatText(MX+rndi(-20,20), FOOT-135, txt+jp(ex), col, 13, 1.0); }
}

function fxHit(dmg,crit){
  if(G.atk_t<=0){
    G.atk_t=0.12;
    if(G.cur_wt==='bow') addProj('arrow','#e8d8a8');
    else if(G.cur_wt==='staff' || G.cur_wt==='tome') addProj('orb', G.cur_col);
  }
  G.flash_t=0.07;
  if(G.text_cd<=0 || crit){
    G.text_cd=0.18;
    if(crit) floatText(MX+rndi(-24,24), FOOT-70, '会心！'+jp(dmg), '#ffa030', 14, 0.9);
    else floatText(MX+rndi(-24,24), FOOT-70, jp(dmg), '#ffffff');
  }
}

function matesAct(dt, st){
  for(const [key,name,interval,coef,,desc] of MATES){
    const lv=(G.s.mates&&G.s.mates[key])||0; if(lv<=0) continue;
    G.mate_acc[key]=(G.mate_acc[key]||0)+dt;
    if(G.mate_acc[key]<interval) continue;
    G.mate_acc[key]-=interval;
    G.mate_t[key]=0.2;
    const mult=1+0.1*lv;
    if(key==='priest'){
      const amt=st.maxhp*0.06*mult;
      G.hp=Math.min(st.maxhp, G.hp+amt);
      floatText(HX-40, FOOT-70, '+'+jp(amt), '#60ff80', 11);
    } else {
      const dmg=st.atk*coef*mult;
      G.mon.hp-=dmg;
      floatText(MX+rndi(-30,30), FOOT-95, jp(dmg), key==='fighter'?'#ff9a6a':'#c08aff', 11);
      if(G.mon.hp<=0){ kill(st); return; }
    }
  }
}

function kill(st){ const s=G.s, m=G.mon; if(!m) return; const gold=m.gold*st.gold*((G.dg? (1+0.05*(G.dg.floor-1)) * (DG_BY_ID[G.dg.id].gmul||1) : 1)); s.gold+=gold; floatText(MX,FOOT-110,`+${jp(gold)}G`,'#ffe14a',12,1.0); s.stats.kills++; s.stats.gold_total+=gold; if(st.uid==='reaper'){ G.tp=Math.min(TP_MAX, G.tp + 40*st.upower); G.hp=Math.min(st.maxhp, G.hp + st.maxhp*0.02*st.upower); } if(m.boss) s.stats.bosses++; const dk=(m.type===-1?'boss':(m.type===-2?'boss2':String(m.type))); s.dex[dk]=(s.dex[dk]||0)+1; s.exp += m.exp*st.exp*((G.dg? (DG_BY_ID[G.dg.id].emul||1) : 1)); const n=curStage(); const boss=m.boss; for(let i=0;i<(boss?rndi(1,2+Math.floor(n/5)):rndi(0,1+Math.floor(n/8)));i++) s.mats[choice(MATS.slice(0,5))]+=rndi(1,1+Math.floor(n/5)); if(Math.random() < (boss?0.15:0.04)){ s.items.potion=(s.items.potion||0)+1; log('回復薬を拾った。'); } if(boss && Math.random()<0.3){ const k=choice(['atkpot','incense','book']); s.items[k]=(s.items[k]||0)+1; const nm=ITEMS.find(it=>it[0]===k)[1]; log(`${nm}を拾った。`);} if(boss && Math.random()<0.04){ s.items.egg=(s.items.egg||0)+1; log('ペットの卵を拾った！'); } if(boss){ s.mats['魂']=(s.mats['魂']||0)+rndi(1,3); log(`★${m.name}を撃破！ +${jp(gold)}G`); if(!G.dg && n===s.max_stage && n<200){ s.max_stage+=1; log(`ステージ${n+1}が解放された！`);} if(!G.dg && $('chkAdv').checked && s.stage < s.max_stage){ s.stage+=1; $('stageInput').value=s.stage; G.kills=-1; log(`ステージ${s.stage}へ進んだ。`);} if(Math.random()<0.3){ s.artifacts+=1; log('★アーティファクトを入手！（永続で攻撃/HP+1%）'); } }
  if(boss || Math.random() < 0.25*st.drop){ const it=makeItem(n,boss,null,st.luck,(typeof m.type==='number'?m.type:null)); noteItem(it); if(it.r>=3) s.stats.legend++; if(it.r>=4) s.stats.mythic++; if(it.uid||it.pid) s.stats.unique++; if(it.r===0 && s.autosell){ s.gold += sellValue(it); } else if(invRoom()){ s.inv.push(it); if(it.r>0){ log(`ドロップ: ${itemName(it)}`); floatText(HX+40,FOOT-120,`★ ${RARITY[it.r][0]}！`, rarityTextColor(it.r),14,1.4); } refreshEquipIfOpen(); } else { s.gold += sellValue(it); } }
  if(G.dg){ dungeonKill(m,st); if(!G.dg) { checkLevel(); refreshTop(); return; } }
  checkLevel(); checkAch(); G.kills += 1; spawn(); refreshTop(); }

function dungeonKill(m, st){ const s=G.s, dg=G.dg; if(!dg) return; const d=DG_BY_ID[dg.id]; const fl=dg.floor, kind=d.kind; const dgGain=(mat,n,frag=false)=>{ s.mats[mat]=(s.mats[mat]||0)+n; if(frag) dg.frag+=n; else dg.mats[mat]=(dg.mats[mat]||0)+n; };
  if(kind==='mats'){ for(const mat of MATS.slice().sort(()=>Math.random()-0.5).slice(0,3)) dgGain(mat, Math.max(1, Math.floor(rndi(10,30)*(1+(fl-1)*0.5)/(mat==='魂'?5:1)))); }
  else if(kind==='souls'){ dgGain('魂', Math.max(1, Math.floor(rndi(5,15)*(1+(fl-1)*0.3)))); }
  else if(d.frag[1] && Math.random()<0.04){ dgGain('深淵の欠片', Math.max(1, Math.floor(d.frag[0]/2)), true); }
  if(!m.boss) return;
  if(kind==='mats'){ for(const mat of MATS) dgGain(mat, Math.floor(rndi(80,150)*fl/(mat==='魂'?4:1))); log(`${fl}階を制覇！ 素材がどっさり手に入った。`); }
  else if(kind==='souls'){ dgGain('魂', rndi(100,200)*fl); log(`${fl}階を制覇！ 魂があふれ出した。`); }
  else if(kind==='exp' || kind==='gold'){ log(`${fl}階を制覇！`); }
  else { if(d.frag[1]) dgGain('深淵の欠片', rndi(d.frag[0], d.frag[1]) + Math.floor(fl/3), true); let it; if(kind==='limited') it=makeLimited(dg.id); else { const rar=weightedChoice([2,3,4], d.boss); it=makeItem(curStage(), false, rar, st.luck, null, true); } giveItem(it, `${fl}階を制覇！`); }
  if(d.floors && fl >= d.floors){ if(kind==='mats'){ for(const mat of MATS) dgGain(mat, mat==='魂'?100:500); } else if(kind==='souls') dgGain('魂',500); endDungeon('踏破した！', true); return; }
  dg.floor += 1; s.dg.best[dg.id] = Math.max(s.dg.best[dg.id]||0, dg.floor); G.kills=-1; G.hp = Math.min(st.maxhp, G.hp + st.maxhp*0.25); checkAch();
}

function endDungeon(msg, cleared=false){ if(!G.dg) return; const d=DG_BY_ID[G.dg.id], dg=G.dg; if(cleared && d.daily) G.s.dg.daily[dg.id]=dailyKey(); G.s.dg.best[dg.id]=Math.max(G.s.dg.best[dg.id]||0, (cleared && d.floors)?d.floors:dg.floor); G.dg=null; const extraMats = Object.entries(dg.mats||{}).filter(([,v])=>v>0).map(([m,v])=>`${m}${jp(v)}`).join(' '); const extra=(extraMats?(' 素材: '+extraMats):'') + (dg.frag?` 深淵の欠片${dg.frag}個`:''); log(`${msg}（${d.name} B${dg.floor}F）${extra}`); G.mode='base'; G.atk_t=0; G.kills=0; G.acc_h=0; G.acc_m=0; G.hp=calc().maxhp; G.tp=0; checkAch(); refreshAll(); }

function enterDungeon(did='abyss'){
  if(needBase('ダンジョンへの入場')) return;
  const d=DG_BY_ID[did], s=G.s;
  checkAch();
  if(s.stats.best_stage < d.unlock){ log(`ステージ${d.unlock}に到達すると入場できます。（あなたの最高: ステージ${s.stats.best_stage}）`); return; }
  if(d.daily && s.dg.daily[did] === dailyKey()){ log('本日はすでに挑戦済みです（毎日0時に回復）。'); return; }
  if(s.gold < d.fee){ log('入場料が足りない。'); return; }
  s.gold -= d.fee;
  if(d.daily) s.dg.daily[did]=dailyKey();
  const base = d.base || Math.max(3, s.max_stage - (d.poff||2));
  G.dg={id:did,floor:1,base,mats:{},frag:0}; G.mode='field'; G.kills=0; G.acc_h=0; G.acc_m=0;
  G.tp = TP_MAX * Math.min(1, 0.1*(s.fac.inn||0));
  spawn(); log(`${d.name} B${G.dg.floor}F へ突入！`); closePanel(); refreshAll();
}

function useItem(key){ const s=G.s; if((s.items[key]||0)<=0) return; if(key==='potion'){ s.items[key]--; const st=calc(), rate=Math.min(1.0,0.5+0.05*(s.fac.inn||0)); G.hp=Math.min(st.maxhp, G.hp + st.maxhp*rate); floatText(HX+30, FOOT-90, '+'+jp(st.maxhp*rate), '#60ff80', 14, 1.0); } else if(key==='tpdrink'){ s.items[key]--; G.tp=TP_MAX; } else if(key==='atkpot'||key==='incense'||key==='book'){ s.items[key]--; const def=BUFF_OF[key]; s.buffs[def[0]]=def[1]; log(`${BUFF_NAME[def[0]]}！（${def[1]}秒）`); } else if(key==='reset'){ s.items[key]--; const pts=s.pts+s.str+s.vit+s.agi+s.luk+s.tec; s.str=s.vit=s.agi=s.luk=s.tec=0; s.pts=pts; log('ステータスを振り直せる（ポイントが戻った）。'); } else if(key==='egg'){ s.items[key]--; hatchEgg(); } refreshTop(); refreshShop(); refreshPet(); }
function hatchEgg(){ const s=G.s; const w=PETS.map(p=> s.pets[p[0]]?1:3); const sel=weightedChoice(PETS,w); const [key,name]=sel; if(s.pets[key]){ s.pets[key]=Math.min(PET_MAX, s.pets[key]+1); log(`卵から${name}が孵った！（すでに仲間なのでLv${s.pets[key]}に成長）`); } else { s.pets[key]=1; log(`卵から${name}が孵った！ 新しいペットだ！`); if((s.pet_on||[]).length < petSlotN()) s.pet_on.push(key); } checkAch(); refreshPet(); }

function strike(){ if(!(G.mon && G.mode==='field')) return; const st=calc(); const cost=STRIKE_COST - (st.uid==='sage'?30:0); if(G.tp < cost) return; G.tp -= cost; const dmg = st.atk * (skillVal('strike', G.s.skills.strike||0) + st.skill); G.mon.hp -= dmg; G.s.stats.max_hit=Math.max(G.s.stats.max_hit,dmg); G.atk_t=0.25; G.flash_t=0.15; floatText(MX, FOOT-100, '強撃！ '+jp(dmg), '#ffb030', 15, 1.0); if(G.mon.hp<=0) kill(st); refreshTop(); }
function heal(){ if(G.tp < HEAL_COST) return; G.tp -= HEAL_COST; const st=calc(); const amount = st.maxhp * skillVal('heal', G.s.skills.heal||0) / 100; G.hp = Math.min(st.maxhp, G.hp + amount); floatText(HX+30, FOOT-90, '+'+jp(amount), '#60ff80', 14, 1.0); refreshTop(); }

function repay(all){ const s=G.s; const amt = Math.min(Math.floor(s.gold * (all?1:0.5)), s.debt); if(amt<=0) return; s.gold-=amt; s.debt-=amt; log(`${jp(amt)}G 返済した。残り ${jp(s.debt)}G`); if(s.debt<=0 && !s.cleared){ s.debt=0; s.cleared=true; log('借金1,000,000,000ゴールドを完済しました！ おめでとう！ ここからが本番です。'); alert('借金1,000,000,000ゴールドを完済しました！\nおめでとう！ ここからが本番です。'); } checkAch(); refreshTop(); }

// ---------- rendering ----------
function ensureScene(){ if(G.scene) return; G.scene=$('scene'); G.sctx=G.scene.getContext('2d'); G.sctx.imageSmoothingEnabled=false; }

function drawBg(){
  ensureScene();
  const key = (G.mode==='base') ? 'town' : String(G.dg ? DG_BY_ID[G.dg.id].theme : stageTheme());
  const bg = getBg(key);
  G.sctx.clearRect(0,0,CW,CH);
  G.sctx.drawImage(bg,0,0);
  G.bgKey = key;
}

const monsterTintCache=new Map();
function tintMonster(grid, tier){
  if(tier<=0) return grid;
  const key=(grid._id||'')+'|t'+tier;
  if(grid._id && monsterTintCache.has(key)) return monsterTintCache.get(key);
  const sw=(c)=>{ if(!c) return null; const r=c.slice(1,3), g=c.slice(3,5), b=c.slice(5,7); return ['#'+r+g+b,'#'+g+r+b,'#'+r+b+g,'#'+b+g+r][tier]; };
  const out=grid.map(row=>row.map(sw));
  if(grid._id) tagSprites(out);
  if(grid._id) monsterTintCache.set(key,out);
  return out;
}
function monsterSprite(){
  if(!G.mon) return S.monsters['0'];
  const n=curStage();
  const tier=G.mon.boss ? (Math.floor((n-1)/20)%4) : (Math.floor((n-1)/(2*MONSTER_COUNT))%4);
  return tintMonster(S.monsters[String(G.mon.type)] || S.monsters['0'], tier);
}
function monsterScale(){ return 2; }

function heroDrawPos(){ return {x:HX, y:FOOT}; }

const heroTintCache=new Map(), weaponTintCache=new Map();
function recolorGrid(grid, map){ return grid.map(row=>row.map(c=>map[c]||c)); }
function getHeroSprite(){
  const eq=G.s.equip; const r=(sl)=>eq[sl]?eq[sl].r:-1;
  const key=`${r('鎧')},${r('足')}`;
  if(!heroTintCache.has(key)){
    const map={};
    if(r('鎧')>=0){ map[HERO_PAL_TUNIC]=GEAR_COL[r('鎧')][0]; map[HERO_PAL_TUNIC2]=GEAR_COL[r('鎧')][1]; }
    if(r('足')>=0) map[HERO_PAL_BOOTS]=GEAR_COL[r('足')][1];
    let grid=S.hero;
    if(Object.keys(map).length){ grid=recolorGrid(S.hero,map); tagSprites(grid); }
    heroTintCache.set(key,grid);
  }
  return heroTintCache.get(key);
}

function getWeaponSprite(){
  const w = G.s.equip['武器'];
  if(!w){ const g=S.weapons['sword']; return {grid:g.g, grip:g.grip, kind:'sword'}; }
  const wt=w.wt||'sword';
  if(w.look && S.special_weapons[w.look]){ const g=S.special_weapons[w.look]; return {grid:g.g, grip:g.grip, kind:wt}; }
  const g=S.weapons[wt] || S.weapons['sword'];
  const key=[wt,w.r,w.uid||'',w.nid||''].join('|');
  let grid;
  if(weaponTintCache.has(key)) grid=weaponTintCache.get(key);
  else{
    const color=(w.uid && UNIQUE_BY_ID[w.uid] && UNIQUE_BY_ID[w.uid].color) || (w.nid && NAMED_BY_ID[w.nid] && NAMED_BY_ID[w.nid].color) || BLADE_COL[w.r] || WEAPON_DEFAULT_BLADE;
    const map={};
    if(color!==WEAPON_DEFAULT_BLADE) map[WEAPON_DEFAULT_BLADE]=color;
    if(w.r>=3 && color===WEAPON_DEFAULT_BLADE) map['#e8bd3a']=BLADE_COL[w.r];
    grid=Object.keys(map).length?recolorGrid(g.g,map):g.g;
    if(Object.keys(map).length) tagSprites(grid);
    weaponTintCache.set(key,grid);
  }
  return {grid, grip:(typeof g.grip==='number'?g.grip:8), kind:wt};
}

function drawScene(dt){
  ensureScene();
  const ctx=G.sctx;
  drawBg();
  const t=G.t;

  if(G.mode==='field'){
    ctx.save();
    ctx.strokeStyle='rgba(255,255,255,0.08)';
    ctx.lineWidth=2;
    const off=(G.scroll%80);
    for(let x=-80-off;x<CW+80;x+=80){ ctx.beginPath(); ctx.moveTo(x,GROUND+18); ctx.lineTo(x+30,GROUND+18); ctx.stroke(); }
    ctx.restore();
  } else {
    BUILDINGS.forEach((b,i)=>{
      const key=b[0], name=b[1];
      let spr;
      if(key==='market') spr=S.market;
      else if(key==='dungeon') spr=S.gate;
      else if(key==='altar') spr=S.altar;
      else{
        // 工房・ショップなどレベルのない固定建物は完成済み(tier 2)として描画する
        const lv=G.s.fac[key]||0;
        const tier=FIXED_BLD.has(key) ? 2 : (lv===0?0:lv<4?1:lv<8?2:3);
        spr=S.buildings[key][String(tier)]||S.buildings[key]['0'];
      }
      const x=40+i*72, y=BASE_Y+(i%3)*7;
      if(spr) drawSprite(ctx,spr,x,y,{scale:2});
      const label=FIXED_BLD.has(key)?name:`${name} Lv${G.s.fac[key]||0}`;
      ctx.save(); ctx.font='bold 9px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle='#000'; ctx.fillText(label,x+1,y+12);
      ctx.fillStyle='#fff'; ctx.fillText(label,x,y+11);
      ctx.restore();
    });
  }

  // hero, weapon, mates, pets
  const bob=Math.round(Math.sin(t*(G.atk_t>0?14:3))*(G.mode==='base'?1.5:2));
  const lunge=(G.atk_t>0?22*(G.atk_t/0.25):0);
  const hx=HX+lunge, hy=FOOT+bob;
  drawSprite(ctx,getHeroSprite(),hx,hy,{scale:1});
  const ws=getWeaponSprite();
  let ang=0;
  if(G.mode==='field'){
    if(G.atk_t>0){
      const fi=Math.min(SWING_ANGLES.length-1, Math.floor((0.12-Math.min(G.atk_t,0.12))/0.12*SWING_ANGLES.length));
      ang=SWING_ANGLES[fi]*Math.PI/180;
    } else ang=({'bow':0,'staff':8,'tome':8}[ws.kind]||0)*Math.PI/180;
  }
  const ox=hx+HERO_HAND[0], oy=hy-112+HERO_HAND[1];
  drawRotatedGrid(ctx,ws.grid,ox,oy,ws.grip,ang,2,G.flash_t>0?'white':null);
  const handsImg=gridToCanvas(S.hands,1);
  ctx.drawImage(handsImg,Math.round(ox-9),Math.round(oy-6));
  let slot=0;
  for(const m of MATES){
    if((G.s.mates[m[0]]||0)>0 && S.mates[m[0]]){
      const x=10+slot*64+(G.mate_t[m[0]]>0?14:0);
      drawSprite(ctx,S.mates[m[0]],x,FOOT+Math.round(Math.sin(t*3+slot)*1.5),{scale:1.5});
      slot++;
    }
  }
  (G.s.pet_on||[]).slice(0,3).forEach((key,j)=>{
    const p=PETS.find(x=>x[0]===key); if(!p) return;
    const spr=S.monsters[String(p[2])]; if(!spr) return;
    drawSprite(ctx,spr,hx+150+j*52,FOOT-128+Math.round(Math.sin(t*4+j)*4),{scale:1});
  });

  if(G.mode==='field'){
    if(G.mon){
      const ms=monsterSprite(), mScale=monsterScale();
      const slide=Math.max(0,1-G.spawn_t/0.35);
      const mx=MX+slide*320+(G.flash_t>0?(Math.random()<0.5?-3:3):0);
      const my=FOOT+Math.round(Math.sin(t*4)*2);
      const flash=(G.flash_t>0?'white':(G.freeze_t>0?'ice':null));
      drawSprite(ctx,ms,mx,my,{scale:mScale,flash});
      const size=ms.length*mScale, top=my-size;
      const ratio=Math.max(0,G.mon.hp)/G.mon.max;
      ctx.fillStyle='#301010'; ctx.fillRect(mx-50,top-14,100,8);
      ctx.fillStyle='#e04040'; ctx.fillRect(mx-49,top-13,98*ratio,6);
      ctx.strokeStyle='#000'; ctx.strokeRect(mx-50,top-14,100,8);
      if(G.mon.boss){ ctx.fillStyle='#ff5050'; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.fillText('BOSS',mx,top-28); }
      ctx.fillStyle='#fff'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(G.mon.name,mx,top-(G.mon.boss?42:18));
    }
    for(const pr of G.projs){
      const fr=pr.t/0.18; const x=HX+95+(MX-40-HX-95)*fr; const y=pr.y;
      if(pr.kind==='arrow'){ ctx.strokeStyle='#e8d8a8'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+34,y); ctx.stroke(); ctx.fillStyle='#fff'; ctx.fillRect(x+32,y-2,4,4); }
      else { ctx.fillStyle=pr.col||'#a060ff'; ctx.beginPath(); ctx.arc(x+8,y,7,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.stroke(); }
    }
    for(const bl of G.bolts){
      ctx.save(); ctx.globalAlpha=Math.max(0,bl.life/bl.max); ctx.strokeStyle='#fff27a'; ctx.lineWidth=3; ctx.beginPath();
      bl.pts.forEach((p,i)=>{ if(i===0) ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); }); ctx.stroke(); ctx.restore();
    }
  }

  // floats
  for(const f of G.floats){
    ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,f.life/0.25)); ctx.fillStyle=f.color; ctx.font=`bold ${f.size}px sans-serif`; ctx.textAlign='center'; ctx.fillText(f.text,f.x,f.y); ctx.restore();
  }

  // scene label
  ctx.save(); ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(8,8,240,22); ctx.fillStyle='#fff'; ctx.font='13px sans-serif'; ctx.textAlign='left';
  const label=(G.mode==='base')?'拠点の街':(G.dg?`${DG_BY_ID[G.dg.id].name} B${G.dg.floor}F`:`ステージ ${G.s.stage}`);
  ctx.fillText(label,14,24); ctx.restore();
}

function drawRotatedGrid(ctx, grid, x, y, grip, angle, scale=2, flash=null){
  const img = gridToCanvas(grid, scale, flash);
  // grip is y-from-bottom in original grid coords (python draw_weapon returns grip as int)
  const g = (typeof grip === 'number') ? grip : (Array.isArray(grip) ? (grip[1] ?? 8) : 8);
  const gx = (grid[0].length * scale) / 2;
  const gy = (grid.length - g) * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.drawImage(img, -gx, -gy);
  ctx.restore();
}

function refreshEquipIfOpen(){ if(G.panel==='equip') refreshEquip(); }

// ---------- save/load ----------
function save(){
  if(G.saveDisabled) return;
  try{
    G.s.saved_at = Date.now()/1000;
    localStorage.setItem(SAVE_KEY, JSON.stringify(G.s));
  }catch(e){ console.warn('save failed', e); }
}
function deleteSave(){
  if(!confirm('セーブデータを消去して、最初からやり直しますか？\nこの操作は取り消せません。')) return;
  G.saveDisabled = true;
  try{ localStorage.removeItem(SAVE_KEY); }catch(e){}
  G.s = newState();
  G.mode='field'; G.dg=null; G.mon=null; G.kills=0; G.hp=calc().maxhp; G.tp=0;
  G.sel=null; G.synthA=null; G.synthB=null; G.matBuyQty={};
  G.smithIdx=-1; G.smithFxIdx=0; G.rbIdx=-1; G.codexIdx=-1; G.dgIdx=0;
  G.dailyCache=null; G.floats=[]; G.projs=[]; G.bolts=[]; G.mate_acc={}; G.mate_t={};
  $('stageInput').value='1';
  closePanel();
  spawn();
  refreshAll();
  log('セーブデータを消去しました。最初からスタートです。');
}
function load(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return false;
    const d = JSON.parse(raw);
    const base = newState();
    // shallow merge with defaults
    for(const k of Object.keys(base)){
      if(d[k]===undefined) continue;
      if(typeof base[k]==='object' && base[k] && !Array.isArray(base[k])) base[k] = {...base[k], ...d[k]};
      else base[k]=d[k];
    }
    // ensure nested
    for(const m of ALL_MATS) if(base.mats[m]===undefined) base.mats[m]=0;
    for(const it of ITEMS) if(base.items[it[0]]===undefined) base.items[it[0]]=0;
    for(const k of ['atk','gold','exp']) if(base.buffs[k]===undefined) base.buffs[k]=0;
    for(const f of FACILITIES) if(base.fac[f[0]]===undefined) base.fac[f[0]]=0;
    for(const m of MATES) if(base.mates[m[0]]===undefined) base.mates[m[0]]=0;
    for(const k of ['strike','heal','focus']) if(base.skills[k]===undefined) base.skills[k]=0;
    for(const k of Object.keys(base.stats)) { /*keep*/ }
    // fix items
    for(const sl of SLOTS) if(base.equip[sl]) fixItem(base.equip[sl]);
    for(const it of base.inv) fixItem(it);
    G.s = base;
    return true;
  }catch(e){ console.warn('load failed', e); return false; }
}
function doOfflineReward(){
  const s=G.s; const t0=s.saved_at; if(!t0) return;
  const el=Math.min(Date.now()/1000 - t0, 8*3600); if(el<60) return;
  farmTick(el);
  const st=calc(); const n=Math.max(1, s.stage-1);
  const rate = st.aps / Math.max(1, Math.ceil(15*Math.pow(1.3,n-1) / Math.max(1,st.atk)));
  const gold = 8*Math.pow(1.33,n-1) * st.gold * rate * el * 0.3;
  s.gold += gold;
  s.exp += 6*Math.pow(1.2,n-1) * st.exp * rate * el * 0.3;
  checkLevel();
  const mins=Math.floor(el/60);
  log(`おかえり！ 放置中（${mins}分）に ${jp(gold)}G を稼いだ。`);
  setTimeout(()=>alert(`${mins}分の放置で ${jp(gold)}G を獲得しました！\n（最大8時間分）`), 200);
}

// ---------- UI helpers ----------
function showPanel(name){
  G.panel=name;
  $('panelHost').classList.add('show');
  $('panelBackdrop').classList.add('show');
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active', p.id==='panel-'+name));
  const titles={equip:'装備', shop:'ショップ・アイテム', smith:'鍛冶', skill:'スキル', fac:'拠点施設', mate:'仲間', pet:'ペット', market:'闇市', dungeon:'ダンジョン', rebirth:'転生', dex:'図鑑', ach:'実績・統計', codex:'装備図鑑', status:'ステータス', help:'ヘルプ・遊び方'};
  $('panelTitle').textContent = titles[name]||'メニュー';
  refreshPanel(name);
}
function closePanel(){ G.panel=null; $('panelHost').classList.remove('show'); $('panelBackdrop').classList.remove('show'); }
function refreshPanel(name){ if(!name) return; ({equip:refreshEquip,shop:refreshShop,smith:refreshSmith,skill:refreshSkill,fac:refreshFac,mate:refreshMate,pet:refreshPet,market:refreshMarket,dungeon:refreshDungeon,dex:refreshDex,ach:refreshAch,codex:refreshCodex,status:refreshStatus,rebirth:refreshRebirth})[name]?.(); }
function refreshAll(){ refreshTop(); if(G.panel) refreshPanel(G.panel); }

// ---------- top / bars ----------
function pct(v,m){ return Math.max(0, Math.min(100, m>0 ? v/m*100 : 0)); }
function refreshTop(){
  const s=G.s, st=calc();
  $('debt').textContent = s.debt<=0 ? '借金: 完済！' : `借金: ${jp(s.debt)} G`;
  $('goldTop').textContent = `所持金: ${jp(s.gold)} G`;
  $('matsTop').textContent = ALL_MATS.map(m=>`${m}:${jp(Math.floor(s.mats[m]||0))}`).join('  ');
  const need=expNeed(s.lv);
  $('barHp').style.width=pct(G.hp,st.maxhp)+'%'; $('txtHp').textContent=`${jp(G.hp)}/${jp(st.maxhp)}`;
  $('barTp').style.width=pct(G.tp,TP_MAX)+'%'; $('txtTp').textContent=`${Math.floor(G.tp)}/${TP_MAX}`;
  $('barExp').style.width=pct(s.exp,need)+'%'; $('txtExp').textContent=`Lv${s.lv}  ${jp(s.exp)}/${jp(need)}`;
  const monHp = G.mon?Math.max(0,G.mon.hp):0, monMax=G.mon?G.mon.max:1;
  $('barMon').style.width=pct(monHp,monMax)+'%'; $('txtMon').textContent = G.mon ? `${G.mon.name} ${jp(monHp)}` : '---';
  $('stageInput').max = String(s.max_stage);
  $('btnMode').textContent = G.mode==='base' ? 'ステージへ出撃' : '拠点へ戻る';
  $('chkAutoSell').checked = !!s.autosell;
}

// ---------- equipment panel ----------
function refreshEquip(){
  const s=G.s;
  refreshSynthUI();
  // equip list
  const eq=$('eqList'); eq.innerHTML='';
  for(const slot of SLOTS){
    const it=s.equip[slot];
    const li=document.createElement('li');
    li.className = (G.sel && G.sel.src==='eq' && G.sel.slot===slot) ? 'sel' : '';
    li.style.color = it?rarityColor(it.r):'#666';
    li.textContent = `${slot}: ${it?itemName(it):'なし'}`;
    li.onclick=()=>{ G.sel={src:'eq',slot}; refreshEquip(); };
    eq.appendChild(li);
  }
  // tabs
  const tabs=$('invTabs'); tabs.innerHTML='';
  INV_TABS.forEach((name, idx)=>{
    const b=document.createElement('button');
    const n = idx===0 ? s.inv.length : s.inv.filter(it=>it.slot===name).length;
    b.textContent=`${name}(${n})`; b.className = G.invTab===idx?'active':''; b.onclick=()=>{G.invTab=idx; refreshEquip();};
    tabs.appendChild(b);
  });
  // inv list
  const inv=$('invList'); inv.innerHTML='';
  const want = G.invTab===0 ? null : INV_TABS[G.invTab];
  const order = s.inv.map((it,i)=>({it,i})).filter(o=>!want || o.it.slot===want).sort((a,b)=> (b.it.r-a.it.r) || ((b.it.lvl||0)-(a.it.lvl||0)) || a.i-b.i);
  G.invOrder = order.map(o=>o.i);
  order.forEach(({it,i})=>{
    const li=document.createElement('li');
    li.className = (G.sel && G.sel.src==='inv' && G.sel.index===i)?'sel':'';
    li.style.color = rarityColor(it.r);
    li.textContent = itemName(it) + '  ' + (it.fx||[]).slice(0,2).map(([k,v])=>fxText(k,v*(FLATK.has(k)?enhMult(it):1))).join(' / ');
    li.onclick=()=>{ G.sel={src:'inv', index:i}; refreshEquip(); };
    inv.appendChild(li);
  });
  // detail
  const det=$('equipDetail');
  const cur = getSelectedItem();
  det.textContent = cur ? itemDetail(cur) : '装備を選択してください';
  det.style.color = cur? '#222':'#666';
}

function getSelectedItem(){ const s=G.s; if(!G.sel) return null; if(G.sel.src==='eq') return s.equip[G.sel.slot]||null; if(G.sel.src==='inv') return s.inv[G.sel.index]||null; return null; }

function equipSelected(){
  const s=G.s; if(!G.sel || G.sel.src!=='inv') { log('持ち物の装備を選んでください。'); return; }
  const it=s.inv[G.sel.index]; if(!it) return;
  const slot=it.slot; const old=s.equip[slot];
  s.equip[slot]=it; s.inv.splice(G.sel.index,1);
  if(old) s.inv.push(old);
  G.sel={src:'eq',slot};
  log(`${slot}に ${itemTitle(it)} を装備した。`);
  refreshEquip(); refreshTop();
}
function toggleLockSelected(){
  const it=getSelectedItem(); if(!it){ log('装備を選択してください。'); return; } it.lock=!it.lock; refreshEquip();
}
function sellSelected(){
  const s=G.s; if(!G.sel || G.sel.src!=='inv' || !s.inv[G.sel.index]){ log('持ち物の装備を選んでください（装備中のものは売れません）。'); return; }
  const it=s.inv[G.sel.index]; if(it.lock){ log('ロック中の装備は売却できません。'); return; }
  s.inv.splice(G.sel.index,1); s.gold += sellValue(it); G.sel=null; log(`${itemTitle(it)} を売却した（${jp(sellValue(it))}G）`); refreshEquip(); refreshTop();
}
function sellNormals(){
  const s=G.s; let total=0; const keep=[]; for(const it of s.inv){ if(it.r===0 && !it.lock) total+=sellValue(it); else keep.push(it); }
  s.inv=keep; s.gold+=total; G.sel=null; log(`ノーマルを一括売却 +${jp(total)}G`); refreshEquip(); refreshTop();
}
function sellAll(){
  const s=G.s; const sell=s.inv.filter(it=>!it.lock); if(!sell.length){ log('売却できる装備がありません。'); return; }
  if(!confirm(`ロック以外の装備 ${sell.length}個 を売却します。よろしいですか？`)) return;
  let total=0; const keep=[]; for(const it of s.inv){ if(it.lock) keep.push(it); else total+=sellValue(it); }
  s.inv=keep; s.gold+=total; G.sel=null; log(`装備を一括売却 +${jp(total)}G`); refreshEquip(); refreshTop();
}
function autoEquip(){
  const s=G.s; const all = s.inv.slice().concat(Object.values(s.equip).filter(Boolean));
  const best={}; for(const slot of SLOTS){ let b=null, bv=-1; for(const it of all){ if(it.slot!==slot) continue; const v=itemPower(it); if(v>bv){bv=v;b=it;} } if(b) best[slot]=b; }
  // rebuild inv/equip
  const used=new Set();
  for(const slot of SLOTS){ const b=best[slot]; if(b){ s.equip[slot]=b; used.add(b); } }
  s.inv = all.filter(it=>!used.has(it));
  log('おまかせ装備を実行した。'); G.sel=null; refreshEquip(); refreshTop();
}
function itemPower(it){ const st=SLOT_STAT[it.slot]; let v=it.base*enhMult(it); for(const [k,val] of fxEff(it)){ if(k===st) v+=val*2; else if(k==='atk'||k==='hp'||k==='def') v+=val; else if(k==='crit') v+=val*2; else if(k==='critdmg') v+=val*1.5; else if(k==='spd') v+=val*20; else v+=val*0.5; } return v; }
function fuseSelected(){
  if(needBase('錬成')) return;
  const s=G.s; if(!G.sel || G.sel.src!=='inv' || !s.inv[G.sel.index]){ log('錬成する装備を持ち物から選んでください。'); return; }
  const it=s.inv[G.sel.index], r=it.r;
  if(r>=RARITY.length-1){ log('最高レア度の装備はこれ以上錬成できません。'); return; }
  const pool=s.inv.filter(x=>x.r===r && !x.lock && x!==it);
  if(it.lock || pool.length<2){ log('ロックされていない同レア度の装備が3個必要です（選択した装備を含む）。'); return; }
  const cost=(r+1)*2;
  if((s.mats['魂']||0)<cost){ log(`錬成には魂が${cost}個必要です。`); return; }
  s.mats['魂']-=cost;
  const consume=[it, pool[0], pool[1]];
  for(const x of consume){ const i=s.inv.indexOf(x); if(i>=0) s.inv.splice(i,1); }
  const nw=makeItem(s.max_stage,false,r+1,0,null,true);
  noteItem(nw);
  s.inv.push(nw);
  s.stats.fused=(s.stats.fused||0)+1;
  if(nw.r>=3) s.stats.legend=(s.stats.legend||0)+1;
  if(nw.r>=4) s.stats.mythic=(s.stats.mythic||0)+1;
  if(nw.uid||nw.pid) s.stats.unique=(s.stats.unique||0)+1;
  checkAch();
  G.sel=null;
  log(`錬成成功！ ${itemName(nw)} を入手！`);
  refreshEquip(); refreshTop();
}

function synthLabel(it){ return it ? itemName(it) : '-'; }
function refreshSynthUI(){
  const el=$('synthInfo'); if(!el) return;
  const s=G.s;
  if(G.synthA && !s.inv.includes(G.synthA) && !Object.values(s.equip).includes(G.synthA)) G.synthA=null;
  if(G.synthB && !s.inv.includes(G.synthB) && !Object.values(s.equip).includes(G.synthB)) G.synthB=null;
  const a=G.synthA, b=G.synthB;
  const cost = (a&&b) ? (500000 + ((a.r||0)+(b.r||0))*500000) : null;
  el.innerHTML = `素材A: ${a?esc(synthLabel(a)):'-'}<br>素材B: ${b?esc(synthLabel(b)):'-'}${cost?`<br><span class="muted">合成費用: ${jp(cost)}G</span>`:''}`;
}
function synthPick(which){
  if(needBase('合成')) return;
  const s=G.s;
  if(!G.sel || G.sel.src!=='inv' || !s.inv[G.sel.index]){ log('持ち物から装備を選んでください。'); return; }
  const it=s.inv[G.sel.index];
  if(which==='A'){ G.synthA=it; if(G.synthB===it) G.synthB=null; log(`合成素材Aに選んだ: ${itemName(it)}`); }
  else { G.synthB=it; if(G.synthA===it) G.synthA=null; log(`合成素材Bに選んだ: ${itemName(it)}`); }
  refreshSynthUI();
}
function synthClear(){ G.synthA=null; G.synthB=null; refreshSynthUI(); }
function synthDo(){
  if(needBase('合成')) return;
  const s=G.s;
  const a=G.synthA, b=G.synthB;
  if(!a||!b){ log('素材Aと素材Bを選んでください。'); return; }
  if(a===b){ log('同じ装備は合成できない。'); return; }
  if(!s.inv.includes(a) || !s.inv.includes(b)){ log('素材が持ち物に見つからない。'); synthClear(); return; }
  if(a.lock || b.lock){ log('ロック中の装備は合成に使えない。'); return; }
  const cost = 500000 + (a.r+b.r)*500000;
  if(s.gold < cost){ log(`合成には${jp(cost)}G必要です。`); return; }
  if(!invRoom()){ /* will free 2 then add 1, so ok */ }
  s.gold -= cost;
  // remove both
  const items = [a,b];
  // ensure distinct indices removal
  for(const x of items){ const i=s.inv.indexOf(x); if(i>=0) s.inv.splice(i,1); }
  // build result: base on A's slot/type identity
  const out = deepCopy(a);
  // rarity: weighted toward higher, can go up by 1
  out.r = clamp(Math.max(a.r,b.r) + (Math.random()<0.35?1:0), 0, 4);
  // level: mix
  out.lvl = clamp(Math.floor(((a.lvl||0)+(b.lvl||0))*0.6 + Math.max(a.lvl||0,b.lvl||0)*0.4), 0, LV_CAP[out.r] + 5*(Math.max(a.capb||0,b.capb||0)));
  // base: blend
  const baseA = a.base * (1+0.05*(a.rbn||0));
  const baseB = b.base * (1+0.05*(b.rbn||0));
  out.base = Math.round(Math.max(baseA,baseB) * (1.02 + Math.random()*0.10) + Math.min(baseA,baseB)*0.15);
  // merge fx: take union, keep best values, slight chaos
  const map={};
  for(const it of [a,b]){
    for(const [k,v] of (it.fx||[])){
      const vv = Number(v)||0;
      if(map[k]===undefined) map[k]=vv;
      else map[k] = Math.max(map[k], vv) * (1 + Math.random()*0.08); // mix bonus
    }
  }
  // random mutation: sometimes boost one stat beyond normal roll
  const keys=Object.keys(map);
  if(keys.length){
    const k = keys[rndi(0,keys.length-1)];
    if(Math.random()<0.6) map[k] = map[k] * (1.1 + Math.random()*0.5);
  }
  out.fx = Object.entries(map).map(([k,v])=>{
    const e=EFF[k];
    if(!e) return [k, Math.round(v*10)/10];
    if(k==='spd') return [k, Math.round(v*100)/100];
    if(PCT.has(k) || k==='atk_pct'||k==='hp_pct'||k==='gold_pct'||k==='exp_pct'||k==='crit'||k==='critdmg'||k==='dodge'||k==='drop'||k==='leech'||k==='tp') return [k, Math.round(v*10)/10];
    return [k, Math.round(v)];
  });
  // cap total fx count (keep strongest by value-ish)
  const maxFx = 2 + out.r + (Math.random()<0.5?1:0);
  if(out.fx.length > maxFx){
    out.fx.sort((x,y)=> (Math.abs(y[1]) - Math.abs(x[1])));
    out.fx = out.fx.slice(0,maxFx);
  }
  // carry some meta
  out.capb = Math.max(a.capb||0,b.capb||0);
  out.rbn = Math.max(a.rbn||0,b.rbn||0);
  out.ulv = Math.max(a.ulv||0,b.ulv||0);
  if(!out.uid && b.uid && out.slot==='武器' && out.wt===b.wt) out.uid=b.uid;
  if(!out.pid && b.pid) out.pid=b.pid;
  if(!out.nid && b.nid && b.slot===out.slot) out.nid=b.nid;
  out.lock=false; out.v2=true;
  // keep weapon/armor type coherent
  if(out.slot==='武器'){
    if(!out.wt) out.wt = b.wt || 'sword';
  } else {
    if(out.kt===undefined && b.kt!==undefined && b.slot===out.slot) out.kt=b.kt;
  }
  if(!s.inv) s.inv=[];
  s.inv.push(out);
  noteItem(out);
  if(out.r>=3) s.stats.legend=(s.stats.legend||0)+1;
  if(out.r>=4) s.stats.mythic=(s.stats.mythic||0)+1;
  if(out.uid||out.pid) s.stats.unique=(s.stats.unique||0)+1;
  G.synthA=null; G.synthB=null; G.sel={src:'inv', index:s.inv.length-1};
  checkAch();
  log(`合成成功！ ${itemName(out)} が生まれた。（費用 ${jp(cost)}G）`);
  refreshEquip(); refreshSynthUI(); refreshTop();
}

// ---------- shop ----------
function refreshShop(){
  const s=G.s;
  // item shop
  const sl=$('shopList'); sl.innerHTML='';
  for(const [key,name,desc,base] of ITEMS){
    const row=document.createElement('div'); row.className='row'; row.style.margin='4px 0';
    const price = base; // fixed in python price() returned base
    row.innerHTML = `<div style="flex:1;min-width:220px">${name} <span class="muted small">(${desc})</span> <b>${jp(price)}G</b></div>`;
    const b1=document.createElement('button'); b1.textContent='買う'; b1.onclick=()=>buyItem(key,1);
    const b10=document.createElement('button'); b10.textContent='x10'; b10.onclick=()=>buyItem(key,10);
    row.appendChild(b1); row.appendChild(b10); sl.appendChild(row);
  }
  // bag
  const bl=$('bagList'); bl.innerHTML='';
  for(const [key,name] of ITEMS){
    const row=document.createElement('div'); row.className='row'; row.style.margin='4px 0';
    row.innerHTML=`<div style="width:120px">${name} x${s.items[key]||0}</div>`;
    const b=document.createElement('button'); b.textContent='使う'; b.onclick=()=>useItem(key);
    row.appendChild(b); bl.appendChild(row);
  }
  // buffs
  const act = Object.entries(s.buffs).filter(([,v])=>v>0).map(([k,v])=>`${BUFF_NAME[k]} ${v.toFixed(0)}秒`);
  $('buffInfo').textContent = '効果中: ' + (act.length?act.join(' / '):'なし');
  // mat shop
  const ms=$('matShop'); ms.innerHTML='';
  for(const m of MATS){
    const box=document.createElement('div'); box.className='box'; box.style.minWidth='150px';
    box.innerHTML = `<div><b>${m}</b></div><div class="small">所持 ${Math.floor(s.mats[m]||0).toLocaleString()}</div><div class="small">買 ${MAT_PRICE[m].toLocaleString()}G / 売 ${Math.max(1,Math.floor(MAT_PRICE[m]/2)).toLocaleString()}G</div>`;
    const row=document.createElement('div'); row.className='row'; row.style.marginTop='6px';
    const inp=document.createElement('input'); inp.type='number'; inp.min='1'; inp.step='1'; inp.value=String(G.matBuyQty[m]||1); inp.style.width='72px';
    inp.oninput=()=>{ const v=Math.floor(Number(inp.value)||0); if(v>0) G.matBuyQty[m]=v; };
    const b1=document.createElement('button'); b1.textContent='買う'; b1.onclick=()=>buyMat(m, Math.max(1, Math.floor(Number(inp.value)||1)));
    const bmax=document.createElement('button'); bmax.textContent='買えるだけ'; bmax.onclick=()=>buyMat(m, Math.floor(s.gold/MAT_PRICE[m]));
    const s1=document.createElement('button'); s1.textContent='売1'; s1.onclick=()=>sellMat(m,1);
    const sa=document.createElement('button'); sa.textContent='全売'; sa.onclick=()=>sellMat(m, Math.floor(s.mats[m]||0));
    row.append(inp,b1,bmax,s1,sa); box.appendChild(row); ms.appendChild(box);
  }
}
function buyItem(key,n){ if(needBase('購入')) return; const s=G.s; const def=ITEMS.find(i=>i[0]===key); const price=def[3]*n; if(s.gold<price){ log('ゴールドが足りない。'); return; } s.gold-=price; s.items[key]=(s.items[key]||0)+n; log(`${def[1]} x${n} を購入した。`); refreshShop(); refreshTop(); }
function buyMat(m,n){
  if(needBase('素材購入')) return;
  const s=G.s;
  n=Math.max(1, Math.floor(Number(n)||0));
  const unit=MAT_PRICE[m];
  const affordable=Math.floor(s.gold/unit);
  if(affordable<=0){ log('ゴールドが足りない。'); return; }
  let clamped=false;
  if(n>affordable){ n=affordable; clamped=true; }
  const price=unit*n;
  s.gold-=price;
  s.mats[m]=(s.mats[m]||0)+n;
  G.matBuyQty[m]=n;
  log(`${m} を${n}個購入した。（${jp(price)}G${clamped?'／予算内で買えるだけ':''}）`);
  refreshShop(); refreshTop();
}
function sellMat(m,n){ if(needBase('素材売却')) return; const s=G.s; n=Math.max(0, Math.min(n, Math.floor(s.mats[m]||0))); if(n<=0) return; const gain=Math.max(1, Math.floor(MAT_PRICE[m]/2))*n; s.mats[m]-=n; s.gold+=gain; refreshShop(); refreshTop(); }

// ---------- smith ----------
function smithCosts(it){
  const r=it.r, n=it.lvl||0;
  return {enh:[Math.floor(400*Math.pow(1.27,n)),2*(1+n),1+n,Math.floor(n/5),Math.max(0.35,1-0.006*n)],
          val:[Math.floor(20000*Math.pow(2.5,r)),20*(r+1),0],
          eff:[Math.floor(50000*Math.pow(3,r)),0,3*(r+1)],
          all:[Math.floor(150000*Math.pow(3,r)),0,8*(r+1)]};
}
function smithPay(g=0,iron=0,stone=0,soul=0){
  const s=G.s;
  if(s.gold<g || (s.mats['鉄']||0)<iron || (s.mats['石']||0)<stone || (s.mats['魂']||0)<soul){ log('必要なゴールド/素材が足りない。'); return false; }
  s.gold-=g; s.mats['鉄']-=iron; s.mats['石']-=stone; s.mats['魂']-=soul; return true;
}
function smithItem(){ if(needBase('工房の作業')) return null; const e=G.smithEntries?.[G.smithIdx]; return e?e.it:null; }
function refreshSmith(){
  const s=G.s;
  const list=$('smithList'); list.innerHTML='';
  const eq=SLOTS.map(sl=>s.equip[sl]).filter(Boolean);
  const inv=s.inv.slice().sort((a,b)=> (b.r-a.r) || SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot) || ((b.lvl||0)-(a.lvl||0)));
  const entries=eq.concat(inv).map(it=>({it}));
  G.smithEntries=entries;
  if(G.smithIdx<0 || G.smithIdx>=entries.length) G.smithIdx=entries.length?0:-1;
  entries.forEach((e,idx)=>{
    const li=document.createElement('li');
    li.className = (G.smithIdx===idx)?'sel':'';
    li.style.color=rarityColor(e.it.r);
    li.textContent = (idx<eq.length?'【装備中】':'') + itemName(e.it);
    li.onclick=()=>{ G.smithIdx=idx; G.smithFxIdx=0; refreshSmith(); };
    list.appendChild(li);
  });
  const det=$('smithDetail'); const act=$('smithActions'); act.innerHTML='';
  const cur = entries[G.smithIdx]?.it || null;
  if(!cur){ det.textContent='左の一覧から、強化・調整したい装備を選んでください。（強化と効果の変更は、拠点でのみ行えます）'; det.style.color='#666'; $('fxList').innerHTML=''; return; }
  det.style.color='#222'; det.textContent=itemDetail(cur);
  if(G.smithFxIdx >= (cur.fx||[]).length) G.smithFxIdx=0;
  const fx=$('fxList'); fx.innerHTML='';
  fxEff(cur).forEach(([k,v],i)=>{
    const li=document.createElement('li'); li.textContent=fxText(k,v);
    li.className = (G.smithFxIdx===i)?'sel':'';
    li.onclick=()=>{ G.smithFxIdx=i; refreshSmith(); };
    fx.appendChild(li);
  });
  const c=smithCosts(cur), enh=c.enh;
  const enhTxt = (cur.lvl||0)>=lvlCap(cur) ? `強化上限です（+${lvlCap(cur)}）` : `強化: ${jp(enh[0])}G / 鉄${enh[1]} / 石${enh[2]}` + (enh[3]?` / 魂${enh[3]}`:'') + ` 成功率${Math.round(enh[4]*100)}%`;
  const mkBtn=(label,fn,disabled=false)=>{ const b=document.createElement('button'); b.textContent=label; b.disabled=disabled; b.onclick=fn; act.appendChild(b); };
  mkBtn(enhTxt, ()=>smithEnhance(), (cur.lvl||0)>=lvlCap(cur));
  mkBtn(`選択中の効果の数値を振り直す: ${jp(c.val[0])}G / 鉄${c.val[1]}`, ()=>smithRerollValues(), !(cur.fx||[]).length);
  mkBtn(`選んだ効果を別の効果に変える: ${jp(c.eff[0])}G / 魂${c.eff[2]}`, ()=>smithChangeEffect(), !(cur.fx||[]).length);
}
function smithEnhance(){
  const it=smithItem(); if(!it) return;
  if((it.lvl||0)>=lvlCap(it)){ log('強化上限です（転生ショップで上限を広げられます）。'); return; }
  const [g,iron,stone,soul,rate]=smithCosts(it).enh;
  if(!smithPay(g,iron,stone,soul)) return;
  if(Math.random()<rate){ it.lvl=(it.lvl||0)+1; G.s.stats.enhanced=(G.s.stats.enhanced||0)+1; log(`強化成功！ ${itemName(it)}`); }
  else log('強化失敗…');
  checkAch(); refreshEquipIfOpen(); refreshSmith(); refreshTop();
}
function smithRerollValues(){
  const it=smithItem(); if(!it) return;
  if(!it.fx || G.smithFxIdx>=it.fx.length || G.smithFxIdx<0){ log('数値を振り直す効果を、一覧から選んでください。'); return; }
  const [g,iron]=smithCosts(it).val;
  if(!smithPay(g,iron)) return;
  const k=it.fx[G.smithFxIdx][0];
  it.fx[G.smithFxIdx][1]=fxValue(k,it.r);
  log(`選択中の効果（${fxText(k,it.fx[G.smithFxIdx][1])}）の数値を振り直した。 ${itemName(it)}`);
  refreshEquipIfOpen(); refreshSmith(); refreshTop();
}
function smithChangeEffect(){
  const it=smithItem(); if(!it) return;
  if(!it.fx || G.smithFxIdx>=it.fx.length || G.smithFxIdx<0){ log('変更する効果を、一覧から選んでください。'); return; }
  const [g,,soul]=smithCosts(it).eff;
  if(!smithPay(g,0,0,soul)) return;
  const used=new Set(it.fx.map(x=>x[0]));
  const pool=Object.keys(EFF).filter(k=>!used.has(k));
  if(!pool.length){ log('変更できる効果がない。'); return; }
  const k=choice(pool);
  it.fx[G.smithFxIdx]=[k,fxValue(k,it.r)];
  log(`効果を変更した。 ${itemName(it)}`);
  refreshEquipIfOpen(); refreshSmith(); refreshTop();
}

// ---------- status/skills/fac/mates/pets ----------
function refreshStatus(){
  const s=G.s, st=calc();
  $('ptInfo').textContent = `未使用ポイント: ${s.pts}`;
  const sb=$('statButtons'); sb.innerHTML='';
  const defs=[['str','STR 力 (攻撃力)'],['vit','VIT 体力 (HP/防御)'],['agi','AGI 素早さ (攻撃速度/回避)'],['luk','LUK 運 (クリ率/ドロップ)'],['tec','TEC 技巧 (会心ダメ/TP)']];
  for(const [k,label] of defs){
    const row=document.createElement('div'); row.className='row';
    row.innerHTML=`<div style="width:260px">${label}: <b>${s[k]}</b></div>`;
    const b=document.createElement('button'); b.textContent='+1'; b.disabled = s.pts<=0 || G.mode!=='base'; b.onclick=()=>{ if(s.pts<=0||G.mode!=='base') return; s[k]++; s.pts--; refreshStatus(); refreshTop(); };
    row.appendChild(b); sb.appendChild(row);
  }
  $('statusCalc').innerHTML = `攻撃力 ${jp(st.atk)}<br>HP ${jp(st.maxhp)}<br>防御 ${jp(st.def)}<br>攻撃速度 ${st.aps.toFixed(2)}/秒<br>クリ率 ${st.crit.toFixed(1)}% / クリダメ ${ (st.critdmg*100).toFixed(0)}%<br>回避 ${st.dodge.toFixed(1)}%<br>ドロップ x${st.drop.toFixed(2)} / ゴールド x${st.gold.toFixed(2)} / EXP x${st.exp.toFixed(2)}<br>TP獲得 ${st.tpgain.toFixed(1)} / 吸収 ${st.leech.toFixed(1)}% / ボス特効 ${st.boss.toFixed(1)}%<br>スキル倍率+${st.skill.toFixed(2)} / 2連撃 ${st.multi.toFixed(1)}%`;
}
function refreshSkill(){
  const s=G.s; const box=$('skillList'); box.innerHTML='';
  for(const def of SKILLS_DEF){
    const key=def[0], name=def[1]; const lv=s.skills[key]||0; const cur=skillDesc(key,lv); const next=lv<SKILL_MAX?skillDesc(key,lv+1):'';
    const row=document.createElement('div'); row.className='box'; row.style.margin='6px 0';
    const cost = Math.floor(500*Math.pow(1.5,lv)); const soul=lv+1;
    row.innerHTML=`<b>${name}</b> Lv ${lv}${lv>=SKILL_MAX?'（最大）':''}<div class="small">今: ${cur}${next?`<br>次: ${next}`:''}</div><div class="small muted">費用: ${jp(cost)}G / 魂${soul}</div>`;
    const b=document.createElement('button'); b.textContent='強化'; b.style.marginTop='6px'; b.disabled = lv>=SKILL_MAX;
    b.onclick=()=>{ if(G.mode!=='base'){ log('スキルの強化は拠点でのみ行えます。'); return; } if(lv>=SKILL_MAX) return; if(s.gold<cost|| (s.mats['魂']||0)<soul){ log('スキル強化に必要なゴールド/魂が足りない。'); return; } s.gold-=cost; s.mats['魂']-=soul; s.skills[key]=lv+1; log(`スキル ${name} が Lv${s.skills[key]} になった！`); refreshSkill(); refreshTop(); };
    row.appendChild(b); box.appendChild(row);
  }
}
function refreshFac(){
  const s=G.s; const box=$('facList'); box.innerHTML='';
  for(const f of FACILITIES){
    const [key,name,maxLv,baseCost]=f; const lv=s.fac[key]||0;
    const goldCost=Math.floor(baseCost*Math.pow(1.8,lv)); const wood=10*(lv+1); const stone=5*(lv+1);
    const row=document.createElement('div'); row.className='box'; row.style.margin='6px 0';
    row.innerHTML=`<b>${name}</b> Lv ${lv}/${maxLv}<div class="small">${esc(facDesc(key,lv))}` + (lv<maxLv?` → ${esc(facDesc(key,lv+1))}`:'') + `</div>` + (lv<maxLv?`<div class="small muted">強化費用: ${jp(goldCost)}G / 木材${wood} / 石${stone}</div>`:'<div class="small muted">最大</div>');
    const b=document.createElement('button'); b.textContent='建設/強化'; b.disabled=lv>=maxLv; b.style.marginTop='6px';
    b.onclick=()=>{ if(needBase('施設の建設・強化')) return; if(s.fac[key]>=maxLv) return; if(s.gold<goldCost|| (s.mats['木材']||0)<wood || (s.mats['石']||0)<stone){ log('建設に必要なゴールド/木材/石が足りない。'); return; } s.gold-=goldCost; s.mats['木材']-=wood; s.mats['石']-=stone; s.fac[key]++; log(`${name}を強化した！（Lv${s.fac[key]}）`); refreshFac(); refreshTop(); };
    row.appendChild(b); box.appendChild(row);
  }
}
function refreshMate(){
  const s=G.s; const box=$('mateList'); box.innerHTML='';
  const maxLv=10+5*(s.fac.tavern||0);
  for(const [key,name,interval,coef,need,desc] of MATES){
    const lv=s.mates[key]||0; const unlocked=(s.fac.tavern||0)>=need; const cost=Math.floor(2000*Math.pow(1.4,lv));
    const row=document.createElement('div'); row.className='box'; row.style.margin='6px 0';
    const spr=S.mates[key] ? `<img src="${gridToCanvas(S.mates[key],2).toDataURL()}" style="width:56px;height:40px;image-rendering:pixelated;vertical-align:middle;margin-right:8px">` : '';
    row.innerHTML=spr+`<b>${name}</b> ${lv>0?('Lv '+lv):'未雇用'} <span class="small muted">(${interval}秒ごと)</span><div class="small">${esc(desc)}</div><div class="small muted">${unlocked?(lv<maxLv?`${lv?'強化':'雇用'}費: ${jp(cost)}G / 最大Lv ${maxLv}`:'最大Lv'):`酒場Lv${need}で解放`}</div>`;
    const b=document.createElement('button'); b.textContent = lv>0 ? '強化' : '雇う'; b.style.marginTop='6px'; b.disabled = !unlocked || lv>=maxLv;
    b.onclick=()=>{ if(needBase('仲間の雇用・強化')) return; if((s.fac.tavern||0)<need){ log(`酒場Lv${need}にすると雇えます。`); return; } if(s.mates[key]>=maxLv){ log('最大Lvです。酒場を強化すると上限が上がります。'); return; } if(s.gold<cost){ log('ゴールドが足りない。'); return; } s.gold-=cost; s.mates[key]++; log(lv>0?`${name}がLv${s.mates[key]}になった！`:`${name}が仲間になった！`); checkAch(); refreshMate(); refreshTop(); };
    row.appendChild(b); box.appendChild(row);
  }
}
function petEffectText(fmt, per, lv){ return fmt.replace(/\{:\.2f\}/g, (per*lv).toFixed(2)).replace(/\{:\.1f\}/g, jp(per*lv)); }
function refreshPet(){
  const s=G.s; const box=$('petList'); box.innerHTML='';
  const slots=petSlotN();
  box.innerHTML=`<div class="small muted">同行スロット: ${(s.pet_on||[]).length}/${slots}（ペット小屋で増加）　未入手のペットは卵から孵化すると分かります。</div>`;
  for(const [key,name,idx,ek,per,fmt] of PETS){
    const lv=s.pets[key]||0; const on=(s.pet_on||[]).includes(key);
    const cost=Math.floor(1000*Math.pow(1.4,lv));
    const spr = S.monsters[String(idx)] ? `<img src="${gridToCanvas(S.monsters[String(idx)],2,lv?null:'sil').toDataURL()}" style="width:48px;height:48px;image-rendering:pixelated;vertical-align:middle;margin-right:8px">` : '';
    const row=document.createElement('div'); row.className='box'; row.style.margin='6px 0';
    row.innerHTML=spr + (lv
      ? `<b>${name}</b> Lv ${lv}/${PET_MAX} ${on?'<span style="color:#0a0">【同行中】</span>':''}<div class="small">${esc(petEffectText(fmt,per,lv))}</div><div class="small muted">${lv<PET_MAX?`育成: ${jp(cost)}G`:'最大Lv'}</div>`
      : '<b>？？？（未入手）</b><div class="small">効果: ？？？</div><div class="small muted">卵から孵化すると分かる</div>');
    const b1=document.createElement('button'); b1.textContent = on?'同行を外す':'同行する'; b1.style.margin='6px 6px 0 0'; b1.disabled=!lv;
    b1.onclick=()=>{ if(on){ s.pet_on=s.pet_on.filter(x=>x!==key); } else { if((s.pet_on||[]).length>=slots){ log('同行枠がありません。ペット小屋を強化すると増えます。'); return; } s.pet_on.push(key);} refreshPet(); refreshTop(); };
    const b2=document.createElement('button'); b2.textContent='育成'; b2.disabled=!lv||lv>=PET_MAX;
    b2.onclick=()=>{ if(needBase('ペットの育成')) return; if(lv>=PET_MAX) return; if(s.gold<cost){ log('ゴールドが足りない。'); return; } s.gold-=cost; s.pets[key]=lv+1; log(`${name}がLv${s.pets[key]}になった！`); checkAch(); refreshPet(); refreshTop(); };
    row.append(b1,b2); box.appendChild(row);
  }
  $('petEggInfo').textContent = `ペットの卵: ${s.items.egg||0}個`;
}
function hatchFromUI(){ const s=G.s; if((s.items.egg||0)<=0){ log('ペットの卵がない。'); return; } s.items.egg--; hatchEgg(); refreshPet(); refreshTop(); }

// ---------- market / dungeon / rebirth / dex / ach / codex ----------
function dailyKey(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function getDailyOffers(){
  const today=dailyKey(); const s=G.s;
  if(!G.dailyCache || G.dailyCache.date!==today){
    // deterministic by local date (Python: date.today().toordinal()*7919+13)
    const d=new Date();
    const ordinal = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/86400000) + 719163;
    const seed = ordinal*7919+13;
    let x=seed;
    const rand=()=>{ x=(Math.imul(x,1103515245)+12345)>>>0; return x/4294967296; };
    const pick=(arr)=>arr[Math.floor(rand()*arr.length)];
    const rndi2=(a,b)=>Math.floor(rand()*(b-a+1))+a;
    // temporarily monkeypatch Math.random? easier make local generator versions
    const offers=[];
    for(const [stageRef,rar] of DAILY_SLOTS){
      let it=null;
      for(let tries=0; tries<8; tries++){
        // build with local randomness by swapping Math.random
        const _r=Math.random; Math.random=rand; try{ it=makeItem(stageRef,false,rar,0,null,true); } finally { Math.random=_r; }
        if(!offers.some(o=>itemTitle(o)===itemTitle(it))) break;
      }
      it.lvl = rndi2(Math.floor(lvlCap(it)*0.5), Math.floor(lvlCap(it)*0.9));
      const _r=Math.random; Math.random=rand; try{ marketBoost(it); } finally { Math.random=_r; }
      offers.push(it);
    }
    G.dailyCache={date:today, offers};
    if(!s.daily || s.daily.date!==today) s.daily={date:today,bought:[]};
  }
  return G.dailyCache.offers;
}
function dailyPrice(it){ const base=DAILY_GOLD[String(it.r)] ?? DAILY_GOLD[it.r] ?? 500000; return Math.floor(base * (1 + (it.lvl||0)/20)); }
function dailyMatPrice(it){ const m = DAILY_MATS[String(it.r)] ?? DAILY_MATS[it.r] ?? DAILY_MATS["0"]; return m; }
function marketBoost(it){
  // 闇市品は工房の通常ロールより上振れすることがある（上限超えの掘り出し物）
  const r = it.r||0;
  const fxn = Math.max(1, (it.fx||[]).length);
  it.fx = (it.fx||[]).map(([k,v])=>{
    const mult = 1.15 + Math.random()*(0.85 + r*0.25); // ~1.15x .. 2.25x+(rarity)
    if(PCT.has(k) || k==='spd' || k==='boss' || k==='multi' || k==='skill' || k==='tp' || k==='crit' || k==='critdmg' || k==='dodge' || k==='drop' || k==='leech' || k==='atk_pct' || k==='hp_pct' || k==='gold_pct' || k==='exp_pct') return [k, Math.round(v*mult*10)/10];
    return [k, Math.round(v*mult)];
  });
  // まれに追加効果が付く（工房で付け替え可能な枠として扱える）
  if(Math.random() < 0.35 + r*0.08){
    const used=new Set(it.fx.map(x=>x[0]));
    const pool=Object.keys(EFF).filter(k=>!used.has(k));
    if(pool.length){ const k=choice(pool); it.fx.push([k, fxValue(k, Math.min(4,r+1))]); }
  }
  // 基礎値も少し盛る
  it.base = Math.round(it.base * (1.05 + Math.random()*(0.25 + r*0.1)));
  it._market = true;
  return it;
}

function refreshMarket(){
  const offers=getDailyOffers(); const s=G.s;
  const now=new Date();
  const nxt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  const rem=Math.max(0, Math.floor((nxt-now)/1000));
  $('marketHead').textContent = `本日の品揃え（${dailyKey()}）  更新まで ${Math.floor(rem/3600)}:${String(Math.floor(rem%3600/60)).padStart(2,'0')}:${String(rem%60).padStart(2,'0')}`;
  const box=$('marketList'); box.innerHTML='';
  offers.forEach((it,i)=>{
    const sold=(s.daily.bought||[]).includes(i);
    const row=document.createElement('div'); row.className='box'; row.style.margin='6px 0'; row.style.opacity=sold?0.6:1;
    const mats = Object.entries(dailyMatPrice(it)).map(([m,v])=>`${m}${v}`).join(' ');
    row.innerHTML = `<div style="color:${rarityColor(it.r)};font-weight:700">${esc(itemName(it))}</div><div class="small">${esc(itemSummary(it))}</div><div class="small muted" style="margin-top:4px">${sold?'売り切れ':`価格: ${jp(dailyPrice(it))}G　/　素材: ${mats}`}</div>`;
    const b1=document.createElement('button'); b1.textContent='ゴールドで買う'; b1.disabled=sold; b1.style.margin='6px 6px 0 0';
    b1.onclick=()=>buyDaily(i,false);
    const b2=document.createElement('button'); b2.textContent='素材で買う'; b2.disabled=sold; b2.style.marginTop='6px';
    b2.onclick=()=>buyDaily(i,true);
    row.append(b1,b2); box.appendChild(row);
  });
}
function buyDaily(i, useMats){ if(needBase('闇市での購入')) return; const s=G.s; const offers=getDailyOffers(); if((s.daily.bought||[]).includes(i)) return; const it=deepCopy(offers[i]); const price=dailyPrice(it); const matNeed=dailyMatPrice(it);
  if(useMats){ for(const [m,v] of Object.entries(matNeed)){ if((s.mats[m]||0)<v){ log('素材が足りない。'); return; } } } else { if(s.gold<price){ log('ゴールドが足りない。'); return; } }
  if(!invRoom()){ log('持ち物がいっぱいで買えない。'); return; }
  if(useMats){ for(const [m,v] of Object.entries(matNeed)) s.mats[m]-=v; } else s.gold-=price;
  s.daily.bought.push(i); s.inv.push(it); noteItem(it); if(it.r>=3) s.stats.legend++; if(it.r>=4) s.stats.mythic++; if(it.uid||it.pid) s.stats.unique++;
  log(`闇市で ${itemName(it)} を購入した！`); refreshMarket(); refreshEquip(); refreshTop();
}

function refreshDungeon(){
  const list=$('dgList'); list.innerHTML='';
  DUNGEONS.forEach((d,i)=>{
    const li=document.createElement('li');
    const status = dgStatus(d);
    li.textContent = `[${status}] ${d.name}`; li.style.color = (status==='未解放'||status==='本日挑戦済み') ? '#888':'#000';
    if(G.dgIdx===i) li.classList.add('sel');
    li.onclick=()=>{ G.dgIdx=i; refreshDungeon(); };
    list.appendChild(li);
  });
  refreshDungeonDetail();
}
function dgStatus(d){ const s=G.s; if(G.dg && G.dg.id===d.id) return '挑戦中'; if(s.stats.best_stage < d.unlock) return '未解放'; if(d.daily && s.dg.daily[d.id]===dailyKey()) return '本日挑戦済み'; return '挑戦可' + (d.daily?'（無料）':''); }
function refreshDungeonDetail(){
  const d=DUNGEONS[G.dgIdx]; if(!d) return; const s=G.s;
  const kinds={mats:'報酬: 敵を倒すたびに素材がどっさり。ボスと踏破では大量（鉄・石・魂など）。装備はドロップしない。', limited:'報酬: 各階のボスが「限定装備」を確定で落とす（このダンジョンでしか手に入らない限定品）。', exp:`報酬: 獲得経験値が${d.emul||20}倍。ボスと踏破に、特別な報酬はない。`, gold:`報酬: 獲得ゴールドが${d.gmul||8}倍。ボスと踏破に、特別な報酬はない。`, souls:'報酬: 敵を倒すたびに魂がたくさん。ボスと踏破では大量に手に入る。', arena:`報酬: 敵がすべてボス。1体倒すごとに装備（レジェンド${d.boss[1]}・ミシック${d.boss[2]}）と深淵の欠片${d.frag[0]}〜${d.frag[1]}個。`, endless:`報酬: ボスごとにエピック以上の装備（確率 エピック${d.boss[0]}・レジェンド${d.boss[1]}・ミシック${d.boss[2]}）と、深淵の欠片${d.frag[0]}〜${d.frag[1]}個。`};
  const base = d.base ? `ステージ${d.base}相当` : `あなたの最高ステージ-${d.poff||2}（現在ステージ${Math.max(3, s.max_stage-(d.poff||2))}相当）`;
  let html = `<b>${esc(d.name)}</b><br><br>${esc(d.desc)}<br><br>入場料: ${d.fee.toLocaleString()} G${d.daily?'（毎日1回・無料）':''}<br>解放条件: ステージ${d.unlock}到達（あなたの最高 ${s.stats.best_stage}）<br>階層: ${d.floors?`${d.floors}階建て`:'無限（階が進むほど強くなる）'} / 1階の敵: ${base}<br>${esc(kinds[d.kind]||'')}<br><br>最高到達: B${s.dg.best[d.id]||0}F　状態: ${dgStatus(d)}`;
  if(G.dg) html += `<br><br>▶ 挑戦中: ${esc(DG_BY_ID[G.dg.id].name)} B${G.dg.floor}F`;
  $('dgDetail').innerHTML = html;
}

function rbPay(n){
  if((G.s.mats['転生の雫']||0)<n){ log('転生の雫が足りない。'); return false; }
  G.s.mats['転生の雫']-=n; return true;
}
function refreshRebirth(){
  const s=G.s;
  const drops=Math.floor(s.mats['転生の雫']||0);
  $('rbInfo').innerHTML = `現在 第${(s.gen||0)+1}世代 / 最高到達ステージ ${s.max_stage} / Lv${s.lv}<br><br>`+
    `ステージ10以上で世代交代（転生）ができます。レベル・ステージ・ステータス振りが初期化される代わりに、<br>`+
    `・攻撃力/HPが永続で+25%（世代ごと）<br>・素材がもらえる<br>・「転生の雫」がもらえる（転生ショップで装備の覚醒や恒久強化に使える）<br>`+
    `ゴールド・装備・施設・仲間・ペットは引き継ぎます。<br><br>`+
    `所持: 転生の雫 ${drops}個 / 転生の書 ${s.rebooks||0}冊 / 深淵の欠片 ${Math.floor(s.mats['深淵の欠片']||0)}個<br>`+
    `今すぐ世代交代すると 転生の雫 +${dropsGain()} 個`;
  const bl=$('rbBoonList'); bl.innerHTML='';
  for(const [key,name] of RB_BOONS){
    const lv=s.rb[key]||0; const cost=2+Math.floor(lv*1.5);
    const row=document.createElement('div'); row.className='row'; row.style.margin='4px 0';
    row.innerHTML=`<div style="width:260px">${name} Lv${lv}/30（+${3*lv}%） ${lv>=30?'最大':`→ +${3*lv+3}%  転生の雫 ${cost}`}</div>`;
    const b=document.createElement('button'); b.textContent='強化'; b.disabled=lv>=30;
    b.onclick=()=>{ if(lv>=30 || !rbPay(cost)) return; s.rb[key]=lv+1; log(`${name}を強化した！（Lv${s.rb[key]}）`); refreshRebirth(); refreshTop(); };
    row.appendChild(b); bl.appendChild(row);
  }
  // item picker (equipped + inv)
  const eq=SLOTS.map(sl=>s.equip[sl]).filter(Boolean);
  const inv=s.inv.slice().sort((a,b)=> (b.r-a.r) || SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot) || ((b.lvl||0)-(a.lvl||0)));
  const candidates=eq.concat(inv);
  G.rbEntries=candidates;
  if(G.rbIdx<0 || G.rbIdx>=candidates.length) G.rbIdx=candidates.length?0:-1;
  const list=$('rbList'); list.innerHTML='';
  candidates.forEach((it,idx)=>{
    const li=document.createElement('li'); li.style.color=rarityColor(it.r);
    li.className = G.rbIdx===idx?'sel':'';
    li.textContent = (idx<eq.length?'【装備中】':'') + itemName(it);
    li.onclick=()=>{ G.rbIdx=idx; refreshRebirth(); };
    list.appendChild(li);
  });
  const cur = candidates[G.rbIdx];
  let detail = cur ? itemDetail(cur) : '左の一覧から、装備を選んでください。';
  if(cur){
    const r=cur.r, hasU=!!(cur.uid||cur.pid), ulv=cur.ulv||0, cb=cur.capb||0, n=cur.rbn||0;
    detail += `\n\n覚醒: ${r>=4?'最高レア度です':`${RARITY[r][0]} → ${RARITY[r+1][0]}  転生の雫 ${RB_RARITY_COST[r]}`}`+
      `\n固有強化: ${!hasU?'固有効果のない装備です':ulv>=10?'最大です':`+${ulv} → +${ulv+1}  転生の雫 ${6+4*ulv}`}`+
      `\n強化上限拡張: ${cb>=4?'最大です':`上限 +${lvlCap(cur)} → +${lvlCap(cur)+5}  転生の雫 ${5+3*cb}`}`+
      `\n装備転生: ${canRebirth(cur)?'転生できます（転生の書でも可）':`条件を満たしていません（${RARITY[r][0]} +${cur.lvl||0}）`}`+
      `\n転生後基礎値: x${(1+EB_BONUS*n).toFixed(1)} → x${(1+EB_BONUS*(n+1)).toFixed(1)}`;
  }
  $('rbDetail').textContent = detail;
  const act=$('rbActions'); act.innerHTML='';
  const mk=(label,fn,disabled=false)=>{ const b=document.createElement('button'); b.textContent=label; b.disabled=disabled; b.onclick=fn; act.appendChild(b); };
  mk(`レア度を上げる（転生の雫 ${cur && cur.r<4 ? RB_RARITY_COST[cur.r] : '-'}）`, ()=>{
    const it=G.rbEntries?.[G.rbIdx]; if(!it || it.r>=4) return;
    if(!rbPay(RB_RARITY_COST[it.r])) return; rarityUp(it);
    log(`覚醒！ ${itemName(it)} のレア度が上がった。`); checkAch(); refreshRebirth(); refreshEquipIfOpen(); refreshTop();
  }, !cur || cur.r>=4);
  mk(`固有効果を強化（転生の雫 ${cur && (cur.uid||cur.pid) && (cur.ulv||0)<10 ? 6+4*(cur.ulv||0) : '-'}）`, ()=>{
    const it=G.rbEntries?.[G.rbIdx]; if(!it || !(it.uid||it.pid) || (it.ulv||0)>=10) return;
    const cost=6+4*(it.ulv||0); if(!rbPay(cost)) return;
    it.ulv=(it.ulv||0)+1; log(`固有効果が強化された。（+${it.ulv}）`); refreshRebirth(); refreshEquipIfOpen(); refreshTop();
  }, !cur || !(cur.uid||cur.pid) || (cur.ulv||0)>=10);
  mk(`強化上限を+5（転生の雫 ${cur && (cur.capb||0)<4 ? 5+3*(cur.capb||0) : '-'}）`, ()=>{
    const it=G.rbEntries?.[G.rbIdx]; if(!it || (it.capb||0)>=4) return;
    const cost=5+3*(it.capb||0); if(!rbPay(cost)) return;
    it.capb=(it.capb||0)+1; log(`強化の上限が +${lvlCap(it)} になった。`); refreshRebirth(); refreshEquipIfOpen(); refreshTop();
  }, !cur || (cur.capb||0)>=4);
  mk('装備を転生させる（ミシック+100のみ）', ()=>{
    const it=G.rbEntries?.[G.rbIdx]; if(!it) return;
    if(!canRebirth(it)){ log('ミシックで強化+100の装備だけが、転生できます。'); return; }
    rebirthItem(it); log(`装備が転生した！ ${itemName(it)}（基礎値x${(1+EB_BONUS*(it.rbn||0)).toFixed(1)}）`);
    refreshRebirth(); refreshEquipIfOpen(); refreshTop();
  }, !cur || !canRebirth(cur));
  mk('転生の書で装備を転生させる', ()=>{
    const it=G.rbEntries?.[G.rbIdx]; if(!it) return;
    if((s.rebooks||0)<=0){ log('転生の書がない。'); return; }
    s.rebooks--; rebirthItem(it); log(`転生の書で転生した！ ${itemName(it)}（基礎値x${(1+EB_BONUS*(it.rbn||0)).toFixed(1)}）`);
    refreshRebirth(); refreshEquipIfOpen(); refreshTop();
  }, !cur || (s.rebooks||0)<=0);
  mk(`深淵の欠片 ${EB_BOOK_COST}個 → 転生の書 1冊`, ()=>{
    if((s.mats['深淵の欠片']||0)<EB_BOOK_COST){ log(`深淵の欠片が足りない（${EB_BOOK_COST}個必要）。`); return; }
    s.mats['深淵の欠片']-=EB_BOOK_COST; s.rebooks=(s.rebooks||0)+1;
    log(`転生の書を1冊手に入れた！（所持 ${s.rebooks}冊）`); refreshRebirth(); refreshTop();
  });
}

function doRebirth(){
  const s=G.s;
  if(s.max_stage<10){ alert('ステージ10まで進むと世代交代できます。'); return; }
  const gain=dropsGain();
  s.mats['転生の雫']=(s.mats['転生の雫']||0)+gain;
  s.gen=(s.gen||0)+1;
  s.lv=1; s.exp=0; s.pts=0; s.str=s.vit=s.agi=s.luk=s.tec=0;
  s.stage=1; s.max_stage=1;
  for(const m of MATS.slice(0,5)) s.mats[m]=(s.mats[m]||0)+50*s.gen;
  s.mats['魂']=(s.mats['魂']||0)+5*s.gen;
  G.kills=0; G.acc_h=0; G.acc_m=0; G.tp=0; G.hp=calc().maxhp;
  $('stageInput').value='1';
  if(G.mode==='field') spawn();
  checkAch();
  log(`第${s.gen+1}世代が始まった！ 転生の雫を${gain}個手に入れた。（転生ショップで使えます）`);
  refreshAll(); save();
}

function refreshDex(){
  const s=G.s; const box=$('dexList'); box.innerHTML='';
  const groups=[];
  for(let i=0;i<MONSTER_COUNT;i++){ const n=s.dex[String(i)]||0; groups.push([`通常: ${DEX_NAMES[i]||('モンスター'+(i+1))}`, n, 100]); }
  groups.push(['ボス: 魔王の手先', s.dex['boss']||0, 10]);
  groups.push(['ボス: 古代竜', s.dex['boss2']||0, 10]);
  $('dexInfo').textContent = `討伐図鑑（倒した数に応じて攻撃力・HPに永続ボーナス）　図鑑ボーナス合計: +${Math.round(dexBonus()*100)}%`;
  for(const [name,n,unit] of groups){ const row=document.createElement('div'); row.className='row'; row.style.margin='4px 0'; row.innerHTML=`<div style="width:260px">${esc(name)}</div><div style="width:120px">${n}体</div><div class="small muted">+${Math.min(10, Math.floor(n/unit))}% (/${unit})</div>`; box.appendChild(row); }
}
function refreshAch(){
  const s=G.s, st=s.stats||{}, sec=Math.floor(st.play||0);
  $('achStats').innerHTML = `プレイ時間 ${Math.floor(sec/3600)}時間${Math.floor(sec%3600/60)}分${sec%60}秒 / 撃破数 ${jp(st.kills||0)}体（ボス ${jp(st.bosses||0)}体）<br>`+
    `獲得ゴールド累計 ${jp(st.gold_total||0)}G / 最大ダメージ ${jp(st.max_hit||0)}<br>`+
    `強化成功 ${jp(st.enhanced||0)}回 / 錬成 ${jp(st.fused||0)}回 / レジェンド入手 ${jp(st.legend||0)}個<br>`+
    `実績 ${(s.ach||[]).length}/${ACH.length}（1つにつき攻撃力・HP+1%）`;
  checkAch();
  const box=$('achList'); box.innerHTML='';
  for(const [name,desc] of ACH){ const ok=(s.ach||[]).includes(name); const div=document.createElement('div'); div.textContent = `[${ok?'達成':'    '}] ${name}：${desc}`; div.style.color = ok?'#1565c0':'#555'; box.appendChild(div); }
}
function refreshCodex(){
  const s=G.s;
  const got = ownedNamedCount();
  $('codexHead').textContent = `発見 ${got} / ${bestiaryCount()}（手に入れた名品・ユニークが記録されます）`;
  const list=$('codexList'); list.innerHTML='';
  const all = NAMED.slice().sort((a,b)=> (a.r-b.r)||(a.min-b.min)||a.id.localeCompare(b.id));
  G.codexEntries=all;
  if(G.codexIdx<0 || G.codexIdx>=all.length) G.codexIdx=all.length?0:-1;
  all.forEach((n,idx)=>{
    const owned=(s.codex||[]).includes(n.id);
    const li=document.createElement('li'); li.className = G.codexIdx===idx?'sel':'';
    li.style.color = owned?rarityColor(n.r):'#888';
    li.textContent = `[${RARITY[n.r][0]}] ` + (owned ? n.name : '？？？');
    li.onclick=()=>{ G.codexIdx=idx; refreshCodex(); };
    list.appendChild(li);
  });
  const n = all[G.codexIdx];
  if(!n){ $('codexDetail').textContent='左の一覧から選んでください。'; return; }
  const owned=(s.codex||[]).includes(n.id);
  const enemy = (e)=> DEX_NAMES[e] || (e===-1?'魔王の手先':'古代竜');
  let txt = `[${RARITY[n.r][0]}] ${owned?n.name:'？？？'}\n部位: ${n.slot}` + (n.wt?` / 武器種: ${WTYPES[n.wt].name}`:'');
  if(owned){ txt += `\n\n${n.desc}\n\n` + (n.only?`入手条件: ダンジョン「${DG_BY_ID[n.only].name}」のボス限定`:`入手条件: ステージ${n.min}以降 / ${n.from? n.from.map(enemy).join('、')+' から':'どの敵からでも'}`); if(n.look) txt += '\n※専用デザインの武器'; }
  else { txt += `\n\nまだ手に入れていません。` + (n.only?'\nヒント: どこかのダンジョンで手に入る限定品らしい…':`\nヒント: ステージ${n.min}以降で見つかるかもしれません。`); }
  $('codexDetail').textContent = txt;
}

// ---------- misc game actions ----------
function farmTick(sec){
  const s=G.s; const lv=s.fac.farm||0; if(lv<=0) return;
  s.farm_acc=(s.farm_acc||0)+sec;
  const cycles=Math.floor(s.farm_acc/60); if(cycles<=0) return;
  s.farm_acc-=cycles*60;
  const amt=lv*(2+Math.floor((s.max_stage||1)/5))*cycles;
  for(const m of ['草','木材','布']) s.mats[m]=(s.mats[m]||0)+amt;
  if(lv>=5){ s.mats['鉄']=(s.mats['鉄']||0)+Math.floor(amt/2); s.mats['石']=(s.mats['石']||0)+Math.floor(amt/2); }
  if(lv>=10) s.mats['魂']=(s.mats['魂']||0)+cycles;
}
function toggleMode(){
  G.atk_t=0;
  if(G.mode==='field'){
    if(G.dg){ endDungeon('ダンジョンから撤退した', false); return; }
    G.mode='base';
    log('拠点に戻った。HPが全回復する。鍛冶・ショップ・施設が使える。');
    G.hp = calc().maxhp; G.tp=0;
  } else {
    G.mode='field'; G.kills=0; G.acc_h=0; G.acc_m=0;
    G.tp = TP_MAX * Math.min(1, 0.1*(G.s.fac.inn||0));
    spawn();
    log(G.dg ? `${DG_BY_ID[G.dg.id].name} B${G.dg.floor}F へ突入！` : `ステージ${G.s.stage}へ出撃！`);
  }
  refreshAll();
}
function changeStage(){
  const s=G.s; const v = clamp(parseInt($('stageInput').value||'1',10)||1, 1, s.max_stage);
  s.stage=v; $('stageInput').value=String(v); G.kills=0; G.acc_h=G.acc_m=0;
  if(G.mode==='field'){ spawn(); log(`ステージ${v}へ移動した。`); }
  refreshTop();
}

function doTick(dt){
  const s=G.s;
  // buffs
  for(const k of Object.keys(s.buffs)) s.buffs[k]=Math.max(0,(s.buffs[k]||0)-dt);
  s.stats.play = (s.stats.play||0)+dt;
  farmTick(dt);
  G.slow_t += dt;
  if(G.slow_t >= 1){
    G.slow_t=0;
    checkAch(); refreshTop();
    if(G.panel==='market') refreshMarket();
    if(G.panel==='dungeon') refreshDungeon();
    if(G.panel==='ach') refreshAch();
  }
  const st=calc();
  G.hp = Math.min(G.hp, st.maxhp);
  G.tp = Math.min(TP_MAX, G.tp);
  if(G.mode==='base'){
    G.hp = st.maxhp; G.tp=0;
    if(now()-G.lastSave > 30){ G.lastSave=now(); save(); }
    return;
  }
  if(!G.mon) spawn();
  G.freeze_t = Math.max(0, G.freeze_t-dt);
  G.cur_wt = st.wt;
  if(st.uid==='yggdrasil') G.hp = Math.min(st.maxhp, G.hp + st.maxhp*0.012*dt);
  const w=s.equip['武器'];
  G.cur_col = w ? ((w.uid && UNIQUE_BY_ID[w.uid])?UNIQUE_BY_ID[w.uid].color : (BLADE_COL[w.r]||'#cfd8e3')) : '#cccccc';
  G.acc_h += dt * st.aps;
  let n=0;
  while(G.acc_h >= 1 && n < 40 && G.mon){
    G.acc_h -= 1; n++;
    let dmg = st.atk * rnd(0.9,1.1);
    if(G.mon.boss && st.boss) dmg *= 1 + st.boss/100;
    let crit = Math.random()*100 < st.crit;
    if(crit) dmg *= st.critdmg;
    if(st.multi && Math.random()*100 < st.multi){ dmg *= 2; floatText(MX+rndi(-30,30), FOOT-120, '連撃！', '#ffd070', 11, 0.7); }
    if(st.leech) G.hp = Math.min(st.maxhp, G.hp + dmg*st.leech/100);
    G.mon.hp -= dmg;
    s.stats.max_hit = Math.max(s.stats.max_hit||0, dmg);
    weaponProcs(st,dmg);
    fxHit(dmg,crit);
    G.tp = Math.min(TP_MAX, G.tp + st.tpgain);
    if(G.mon.hp <= 0){ kill(st); break; }
  }
  if(G.mode!=='field' || !G.mon) return;
  matesAct(dt, st);
  if(G.mode!=='field' || !G.mon) return;
  G.acc_m += (G.freeze_t<=0 ? dt : 0);
  while(G.acc_m >= 1.2 && G.mon){
    G.acc_m -= 1.2;
    const m = G.mon.atk;
    if(Math.random()*100 < st.dodge){ floatText(HX+30, FOOT-80, 'MISS', '#a0e0ff'); continue; }
    const mdmg = Math.max(1.0, m*m/(m + st.def));
    G.hp -= mdmg;
    floatText(HX+30, FOOT-80, '-'+jp(mdmg), '#ff6060');
    if(G.hp <= 0){
      if(G.dg){ endDungeon('力尽きて、ダンジョンから追い出された'); return; }
      G.hp = st.maxhp; G.kills = 0; log('やられた…！ 体勢を立て直して再挑戦。'); spawn(); return;
    }
  }
  if($('chkAuto').checked){
    if(G.hp < st.maxhp*0.35 && G.tp >= HEAL_COST) heal();
    else if(G.tp >= STRIKE_COST + 100) strike();
  }
  if($('chkPotion').checked && G.hp < st.maxhp*0.3 && (s.items.potion||0)>0) useItem('potion');
  if(now()-G.lastSave > 30){ G.lastSave=now(); save(); }
}

function anim(dt){
  G.t += dt;
  if(G.mode==='field'){
    G.spawn_t += dt;
    const slide = Math.max(0, 1 - G.spawn_t/0.35);
    if(slide>0) G.scroll = (G.scroll + 14) % 80;
  }
  G.atk_t = Math.max(0, G.atk_t-dt);
  G.flash_t = Math.max(0, G.flash_t-dt);
  G.text_cd = Math.max(0, G.text_cd-dt);
  for(const k of Object.keys(G.mate_t)) G.mate_t[k]=Math.max(0, G.mate_t[k]-dt);
  // floats
  for(const f of G.floats){ f.life -= dt; f.y += f.vy*dt; }
  G.floats = G.floats.filter(f=>f.life>0);
  // projectiles/bolts
  for(const pr of G.projs) pr.t += dt;
  G.projs = G.projs.filter(pr=>pr.t < 0.18);
  for(const bl of G.bolts) bl.life -= dt;
  G.bolts = G.bolts.filter(bl=>bl.life>0);
  drawScene(dt);
}

// ---------- wiring ----------
function bindUI(){
  $('btnRepayAll').onclick=()=>repay(true);
  $('btnRepayHalf').onclick=()=>repay(false);
  $('btnClosePanel').onclick=closePanel;
  $('panelBackdrop').onclick=closePanel;
  $('btnDeleteSave').onclick=deleteSave;
  $('btnMode').onclick=toggleMode;
  $('btnStage').onclick=changeStage;
  $('btnStrike').onclick=strike;
  $('btnHeal').onclick=heal;
  $('btnEquip').onclick=equipSelected;
  $('btnLock').onclick=toggleLockSelected;
  $('btnSell').onclick=sellSelected;
  $('btnSellNormals').onclick=sellNormals;
  $('btnSellAll').onclick=sellAll;
  $('btnAutoEquip').onclick=autoEquip;
  $('btnFuse').onclick=fuseSelected;
  $('btnSynthPickA').onclick=()=>synthPick('A');
  $('btnSynthPickB').onclick=()=>synthPick('B');
  $('btnSynthDo').onclick=synthDo;
  $('btnSynthClear').onclick=synthClear;
  $('chkAutoSell').onchange=(e)=>{ G.s.autosell = e.target.checked; };
  $('btnHatch').onclick=hatchFromUI;
  $('btnEnterDg').onclick=()=>enterDungeon(DUNGEONS[G.dgIdx]?.id || 'abyss');
  $('btnExitDg').onclick=()=>{ if(G.dg) endDungeon('ダンジョンから撤退した'); else log('ダンジョン中ではない。'); };
  $('btnRebirth').onclick=()=>{ if(confirm('レベルとステージが初期化されます（ゴールド・装備・素材は引き継ぎ）。\n世代交代しますか？')) doRebirth(); };
  document.querySelectorAll('[data-panel]').forEach(btn=> btn.addEventListener('click', ()=>{ const p=btn.dataset.panel; if(G.panel===p) closePanel(); else showPanel(p); }));
  window.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closePanel(); });
  // click on canvas to close? no
}

function boot(){
  ensureScene();
  bindUI();
  load();
  for(const sl of SLOTS) if(G.s.equip[sl]) fixItem(G.s.equip[sl]);
  for(const it of G.s.inv) fixItem(it);
  // make sure inv is array
  if(!Array.isArray(G.s.inv)) G.s.inv=[];
  G.hp = calc().maxhp;
  G.tp = 0;
  spawn();
  refreshAll();
  doOfflineReward();
  refreshTop();
  log('ゲーム開始。ステージを進めて装備を集めよう！');
  // loops
  let lastT=performance.now();
  function frame(ts){
    const dt = Math.min(0.1, (ts-lastT)/1000); lastT=ts;
    try{ doTick(dt); anim(dt); }catch(e){ console.error(e); if(!G._err){ G._err=true; log('エラー: '+e.message); } }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setInterval(()=>{ try{ save(); }catch(e){} }, 30000);
  window.addEventListener('beforeunload', ()=>{ try{ save(); }catch(e){} });
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();

})();

