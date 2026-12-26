// Escape Room — level data + pure puzzle logic (no DOM, unit-testable).
export const LEVELS=[
{id:1,name:"The Study",theme:"A locked Victorian study",wall:0x4a3b5c,floor:0x6b4a2f,accent:0xd9a441,light:0xffe2b0,
 intro:"The study door clicked shut behind you. Find a way out.",
 hints:["Search the desk first.","Something heavy is hiding under the rug.","The note explains the safe code — check the clock and painting."],
 objects:[
  {id:"desk",kind:"desk",label:"Desk",x:-2.1,z:-1.9,search:{gives:"Screwdriver",text:"In the desk drawer: a screwdriver."}},
  {id:"note",kind:"note",label:"Note on desk",x:-1.2,z:-2.2,clue:"Note: 'Safe code = clock hour, sails on the painting, then legs on the desk.'"},
  {id:"clock",kind:"clock",label:"Wall clock",x:0.4,z:-2.55,wall:true,clue:"The clock is stopped at 4 o'clock."},
  {id:"painting",kind:"painting",label:"Painting",x:2.1,z:-2.55,wall:true,clue:"A tall ship under full sail — you count 7 sails."},
  {id:"rug",kind:"rug",label:"Rug",x:0.2,z:0.6,draggable:true,sets:"rugMoved",text:"You drag the rug aside — a floor hatch underneath!"},
  {id:"hatch",kind:"hatch",label:"Floor hatch",x:0.2,z:0.6,hiddenUntil:"rugMoved",useWith:{"Screwdriver":{sets:"hatchOpen",text:"You unscrew the hatch. Inside is a small safe."}}},
  {id:"safe",kind:"safe",label:"Safe",x:0.2,z:-0.4,hiddenUntil:"hatchOpen",code:"474",codeGives:"Brass Key",codeText:"Click! Inside the safe: a brass key."},
  {id:"plant",kind:"plant",label:"Plant",x:-2.9,z:-0.6,search:{text:"Just soil and a very smug-looking fern."}},
  {id:"door",kind:"door",label:"Study door",x:2.9,z:-1.6,exitRequiresItem:"Brass Key"}],
 solution:[["search","desk"],["drag","rug"],["use","Screwdriver","hatch"],["code","safe","474"],["exit"]]},
{id:2,name:"The Kitchen",theme:"A chef's kitchen after hours",wall:0x2e5e5a,floor:0x8a8f94,accent:0xe4572e,light:0xfff3d6,
 intro:"The kitchen's locked for the night. Dinner service is over — escape isn't.",
 hints:["Check the oven and the freezer.","Steam melts ice.","The recipe card holds the pantry code."],
 objects:[
  {id:"oven",kind:"oven",label:"Oven",x:-2.4,z:-2,search:{gives:"Kettle",text:"A kettle, still warm, inside the oven."}},
  {id:"fridge",kind:"fridge",label:"Fridge",x:2.5,z:-2,search:{gives:"Ice Block",text:"In the freezer: a key frozen inside a block of ice!"}},
  {id:"sink",kind:"table",label:"Sink",x:0,z:-2.2,useWith:{"Kettle":{requiresItem:"Ice Block",gives:"Pantry Key",consume:"Ice Block",text:"You pour hot water over the ice — the pantry key drops out."}}},
  {id:"recipe",kind:"note",label:"Recipe card",x:-1,z:-2.55,wall:true,clue:"Recipe card: 'Pantry code — 3 eggs, 1 lemon, 5 chillies. In that order, always.'"},
  {id:"crate",kind:"crate",label:"Crate",x:-2.2,z:0.8,draggable:true,sets:"crateMoved",text:"Behind the crate: the pantry door."},
  {id:"pantry",kind:"cabinet",label:"Pantry",x:-2.2,z:-0.2,hiddenUntil:"crateMoved",requiresItem:"Pantry Key",code:"315",codeGives:"Door Handle",codeText:"The pantry opens. On a shelf: the missing door handle."},
  {id:"plant",kind:"plant",label:"Herb pots",x:2.8,z:0.4,search:{text:"Basil. Smells great, helps nobody escape."}},
  {id:"door",kind:"door",label:"Kitchen door",x:1.2,z:-2.4,useWith:{"Door Handle":{sets:"handleFitted",text:"You fit the handle. The door swings open!"}},exitRequiresFlag:"handleFitted"}],
 solution:[["search","oven"],["search","fridge"],["use","Kettle","sink"],["drag","crate"],["code","pantry","315"],["use","Door Handle","door"],["exit"]]},
{id:3,name:"The Cabin",theme:"A snowed-in mountain cabin",wall:0x5c4033,floor:0x7a5a3a,accent:0xc0392b,light:0xffd9a0,
 intro:"Snow has buried the cabin door from outside. There's another way out — find it.",
 hints:["Search the bed and the wood pile.","The sofa is heavier than it looks.","Count the antlers, the logs and the candles."],
 objects:[
  {id:"bed",kind:"bed",label:"Bed",x:-2.3,z:-1.8,search:{gives:"Matches",text:"Under the pillow: a box of matches."}},
  {id:"logs",kind:"barrel",label:"Wood pile",x:2.6,z:-1.9,search:{gives:"Firewood",text:"You take a bundle of dry firewood.",clue:"6 logs are stacked by the door."}},
  {id:"fireplace",kind:"machine",label:"Fireplace",x:0,z:-2.3,useWith:{"Matches":{requiresItem:"Firewood",sets:"fireLit",text:"The fire roars to life, melting the ice sealing the cellar hatch."}}},
  {id:"antlers",kind:"painting",label:"Antlers",x:-1.4,z:-2.55,wall:true,clue:"Mounted antlers with 8 points."},
  {id:"candles",kind:"table",label:"Candles",x:1.5,z:-2.2,clue:"2 candles on the mantel."},
  {id:"sofa",kind:"sofa",label:"Sofa",x:0.4,z:0.9,draggable:true,sets:"sofaMoved",text:"You heave the sofa aside — a cellar hatch, rimed with ice."},
  {id:"hatch",kind:"hatch",label:"Cellar hatch",x:0.4,z:0.9,hiddenUntil:"sofaMoved",requiresFlag:"fireLit",code:"862",codeGives:"Cellar Key",codeText:"The hatch padlock opens: antlers, logs, candles. A cellar key inside."},
  {id:"door",kind:"door",label:"Cellar door",x:2.9,z:-0.8,exitRequiresItem:"Cellar Key"}],
 solution:[["search","bed"],["search","logs"],["use","Matches","fireplace"],["drag","sofa"],["code","hatch","862"],["exit"]]},
{id:4,name:"The Laboratory",theme:"A sealed research lab",wall:0x274156,floor:0x3d5a73,accent:0x2ee6a8,light:0xd8fff2,
 intro:"Decontamination lockdown. The exit needs power, a code and a keycard.",
 hints:["Search the bench and the locker.","The cabinet slides.","The whiteboard formula gives the safe code."],
 objects:[
  {id:"bench",kind:"table",label:"Lab bench",x:-2.2,z:-2,search:{gives:"Battery",text:"A charged battery pack on the bench."}},
  {id:"locker",kind:"locker",label:"Locker",x:2.7,z:-2,search:{gives:"Fuse",text:"Inside the locker: a spare fuse."}},
  {id:"whiteboard",kind:"painting",label:"Whiteboard",x:0,z:-2.55,wall:true,clue:"Whiteboard: 'Safe = H₂O (2) … CO₂ (2) … O₃ (3) — subscripts, left to right.'"},
  {id:"cabinet",kind:"cabinet",label:"Cabinet",x:-2.4,z:0.7,draggable:true,sets:"cabMoved",text:"The cabinet slides on rails — a wall safe behind it."},
  {id:"safe",kind:"safe",label:"Wall safe",x:-2.4,z:-0.3,hiddenUntil:"cabMoved",code:"223",codeGives:"Keycard",codeText:"The safe opens: a keycard."},
  {id:"console",kind:"console",label:"Power console",x:1.6,z:-2.2,useWith:{"Battery":{sets:"batteryIn",text:"Battery slotted in. One light turns green."},"Fuse":{requiresFlag:"batteryIn",sets:"powerOn",text:"Fuse fitted — power restored to the door reader!"}}},
  {id:"plant",kind:"plant",label:"Specimen plant",x:2.9,z:0.5,search:{text:"It moves slightly. You decide not to touch it again."}},
  {id:"door",kind:"door",label:"Lab door",x:0.2,z:-2.45,requiresFlag:"powerOn",exitRequiresItem:"Keycard"}],
 solution:[["search","bench"],["search","locker"],["drag","cabinet"],["code","safe","223"],["use","Battery","console"],["use","Fuse","console"],["exit"]]},
{id:5,name:"The Library",theme:"A candlelit old library",wall:0x3d2b4f,floor:0x5a3d2b,accent:0xe8c547,light:0xffe8b0,
 intro:"The library doors locked at closing time. The books know the way out.",
 hints:["Search the desk and the globe.","One bookcase is on castors.","Poetry, history, science — the shelf labels give the code."],
 objects:[
  {id:"desk",kind:"desk",label:"Librarian's desk",x:-2.2,z:-1.9,search:{gives:"Magnifier",text:"A magnifying glass in the desk."}},
  {id:"globe",kind:"statue",label:"Globe",x:2.5,z:-1.8,search:{gives:"Bookmark",text:"Tucked in the globe's stand: a brass bookmark."}},
  {id:"shelflabels",kind:"shelf",label:"Shelf labels",x:0.6,z:-2.4,clue:"Labels: Poetry — 9 shelves. History — 4 shelves. Science — 6 shelves."},
  {id:"bookcase",kind:"shelf",label:"Bookcase",x:-2.5,z:0.8,draggable:true,sets:"caseMoved",text:"The bookcase rolls aside — a reading nook with a locked drawer."},
  {id:"drawer",kind:"cabinet",label:"Locked drawer",x:-2.5,z:-0.2,hiddenUntil:"caseMoved",code:"946",codeText:"Poetry, history, science — the drawer clicks open. Inside, a tiny printed card.",sets:"drawerOpen"},
  {id:"card",kind:"note",label:"Printed card",x:-1.2,z:-0.2,hiddenUntil:"drawerOpen",requiresItem:"Magnifier",search:{gives:"Iron Key",text:"Through the magnifier: 'Key taped beneath the globe stand.' You fetch the iron key."}},
  {id:"chair",kind:"chair",label:"Armchair",x:1.8,z:0.8,search:{text:"Cushions, dust, and one lost button."}},
  {id:"door",kind:"door",label:"Library door",x:2.9,z:-2.2,exitRequiresItem:"Iron Key"}],
 solution:[["search","desk"],["drag","bookcase"],["code","drawer","946"],["search","card"],["exit"]]},
{id:6,name:"The Hotel Room",theme:"Room 613 — checkout was yesterday",wall:0x6e3b4e,floor:0x4e3a5c,accent:0xf2c14e,light:0xffe3c2,
 intro:"You woke in Room 613. The door is chained and the phone is dead.",
 hints:["Search the bedside table and the wardrobe.","The TV unit moves.","Your room number is part of the code."],
 objects:[
  {id:"bedside",kind:"cabinet",label:"Bedside table",x:-2.6,z:-2,search:{gives:"Hairpin",text:"A hairpin in the bedside drawer."}},
  {id:"wardrobe",kind:"wardrobe",label:"Wardrobe",x:2.6,z:-1.9,search:{gives:"Coat Hanger",text:"A wire coat hanger — and a note: 'Safe code = room number, backwards.'"}},
  {id:"bed",kind:"bed",label:"Bed",x:-1.2,z:-0.6,search:{text:"Crisp sheets. Nothing underneath but floor."}},
  {id:"tvunit",kind:"cabinet",label:"TV unit",x:0.8,z:0.9,draggable:true,sets:"tvMoved",text:"Behind the TV unit: the room safe."},
  {id:"safe",kind:"safe",label:"Room safe",x:0.8,z:-0.1,hiddenUntil:"tvMoved",code:"316",codeGives:"Chain Cutters",codeText:"613 backwards — the safe opens. Chain cutters inside."},
  {id:"bathroom",kind:"door",label:"Bathroom door",x:-2.9,z:0.6,useWith:{"Hairpin":{sets:"bathOpen",gives:"Towel",text:"The hairpin picks the bathroom lock. You grab a towel, for luck."}}},
  {id:"door",kind:"door",label:"Room door",x:2.9,z:-0.6,useWith:{"Chain Cutters":{sets:"chainCut",text:"Snip. The chain falls away."}},exitRequiresFlag:"chainCut"}],
 solution:[["search","bedside"],["search","wardrobe"],["drag","tvunit"],["code","safe","316"],["use","Chain Cutters","door"],["exit"]]},
{id:7,name:"The Garage",theme:"A mechanic's garage, shutter down",wall:0x37474f,floor:0x546e7a,accent:0xff7043,light:0xfff0d8,
 intro:"The roller shutter jammed half-down. Tools, tyres and one way out.",
 hints:["Search the toolbox and the car.","The tyre stack can be shifted.","Number plates tell stories."],
 objects:[
  {id:"toolbox",kind:"chest",label:"Toolbox",x:-2.4,z:-1.9,search:{gives:"Wrench",text:"A heavy wrench."}},
  {id:"car",kind:"machine",label:"Car",x:0.6,z:-1.2,search:{gives:"Car Jack",text:"In the boot: a car jack. The plate reads 'GRG 528'."}},
  {id:"tyres",kind:"barrel",label:"Tyre stack",x:2.6,z:0.8,draggable:true,sets:"tyresMoved",text:"You roll the tyres aside — a floor safe."},
  {id:"safe",kind:"safe",label:"Floor safe",x:2.6,z:-0.2,hiddenUntil:"tyresMoved",code:"528",codeGives:"Shutter Crank",codeText:"The plate number opens it: a shutter crank handle."},
  {id:"shutter",kind:"door",label:"Roller shutter",x:-0.6,z:-2.45,useWith:{"Shutter Crank":{requiresItem:"Car Jack",sets:"shutterUp",text:"Jack under the shutter, crank turning — daylight floods in!"}}},
  {id:"shelf",kind:"shelf",label:"Parts shelf",x:-2.8,z:0.4,search:{text:"Oil cans and a calendar from 2019."}},
  {id:"door",kind:"door",label:"Side door",x:2.9,z:-2,exitRequiresFlag:"shutterUp",exitText:"You duck under the raised shutter and out."}],
 solution:[["search","toolbox"],["search","car"],["drag","tyres"],["code","safe","528"],["use","Shutter Crank","shutter"],["exit"]]},
{id:8,name:"The Museum",theme:"A museum gallery after closing",wall:0x263238,floor:0x8d6e63,accent:0xffd54f,light:0xfff6da,
 intro:"Laser alarms armed, doors sealed. The exhibit holds the exit key.",
 hints:["Search the plinth and the bench.","The statue rotates on its base.","Dynasties have numbers."],
 objects:[
  {id:"plinth",kind:"display",label:"Display case",x:0,z:-1.6,search:{text:"A golden scarab behind glass. The label: '18th Dynasty'."}},
  {id:"bench",kind:"sofa",label:"Gallery bench",x:-2.2,z:0.6,search:{gives:"Gloves",text:"White curator's gloves under the bench."}},
  {id:"statue",kind:"statue",label:"Statue",x:2.4,z:-1.8,draggable:true,sets:"statueMoved",text:"The statue rotates — a keypad panel behind it."},
  {id:"panel",kind:"console",label:"Keypad panel",x:2.4,z:-2.4,hiddenUntil:"statueMoved",code:"1807",codeText:"Dynasty 18, case 07 — the lasers power down.",sets:"lasersOff"},
  {id:"case2",kind:"display",label:"Case 07",x:-2.4,z:-2,clue:"Case 07: 'The exit key rests with the scarab. Gloves required.'"},
  {id:"scarabcase",kind:"display",label:"Scarab case",x:1.2,z:-2.1,requiresFlag:"lasersOff",useWith:{"Gloves":{gives:"Exit Key",text:"Gloved hands lift the scarab — the exit key beneath it."}}},
  {id:"door",kind:"door",label:"Gallery door",x:-2.9,z:-0.8,exitRequiresItem:"Exit Key"}],
 solution:[["search","bench"],["drag","statue"],["code","panel","1807"],["use","Gloves","scarabcase"],["exit"]]},
{id:9,name:"The Starship",theme:"An airlock on a drifting starship",wall:0x1c2b4a,floor:0x2c3e63,accent:0x4fc3f7,light:0xd6f2ff,
 intro:"Airlock sealed, oxygen fine, dignity optional. Cycle the lock and get out.",
 hints:["Search the storage pods.","The cargo crate slides.","Star charts have coordinates."],
 objects:[
  {id:"pod1",kind:"locker",label:"Storage pod",x:-2.6,z:-2,search:{gives:"Oxygen Cell",text:"A spare oxygen cell."}},
  {id:"pod2",kind:"locker",label:"Tool pod",x:2.6,z:-2,search:{gives:"Multi-tool",text:"A multi-tool, magnetised."}},
  {id:"chart",kind:"painting",label:"Star chart",x:0,z:-2.55,wall:true,clue:"Star chart, circled: 'Airlock override — sector 7, deck 3, bay 9.'"},
  {id:"crate",kind:"crate",label:"Cargo crate",x:-2.2,z:0.8,draggable:true,sets:"crateMoved",text:"Behind the crate: a maintenance panel."},
  {id:"panel",kind:"console",label:"Maintenance panel",x:-2.2,z:-0.2,hiddenUntil:"crateMoved",useWith:{"Multi-tool":{sets:"panelOpen",text:"Panel off. A keypad and an empty cell slot."}}},
  {id:"keypad",kind:"console",label:"Override keypad",x:-1,z:-0.2,hiddenUntil:"panelOpen",code:"739",sets:"overrideOn",codeText:"Override accepted. The airlock needs an oxygen cell to cycle."},
  {id:"airlock",kind:"door",label:"Airlock",x:1.4,z:-2.4,useWith:{"Oxygen Cell":{requiresFlag:"overrideOn",sets:"airlockReady",text:"Cell fitted — the airlock cycles with a hiss."}},exitRequiresFlag:"airlockReady"}],
 solution:[["search","pod1"],["search","pod2"],["drag","crate"],["use","Multi-tool","panel"],["code","keypad","739"],["use","Oxygen Cell","airlock"],["exit"]]},
{id:10,name:"The Vault",theme:"A bank vault — the final room",wall:0x2b2b3a,floor:0x3a3a4d,accent:0xffc400,light:0xfff2cc,
 intro:"Every trick you've learned, one room. The vault door is the last lock.",
 hints:["Search everything — two items hide here.","The gold trolley moves.","Three clues, three digits, in the order: portrait, clock, ledger."],
 objects:[
  {id:"deposit",kind:"locker",label:"Deposit boxes",x:-2.6,z:-2,search:{gives:"Small Key",text:"One box is ajar: a small key."}},
  {id:"desk",kind:"desk",label:"Vault desk",x:2.4,z:-1.9,search:{gives:"UV Torch",text:"A UV torch in the desk."}},
  {id:"portrait",kind:"painting",label:"Founder's portrait",x:-1.2,z:-2.55,wall:true,clue:"The founder holds up 5 fingers. Odd, but noted."},
  {id:"clock",kind:"clock",label:"Vault clock",x:0.6,z:-2.55,wall:true,clue:"Stopped at 9 o'clock."},
  {id:"ledger",kind:"note",label:"Ledger",x:1.4,z:-2.2,requiresItem:"UV Torch",search:{text:"Under UV light, a digit glows on the ledger: 2."}},
  {id:"trolley",kind:"crate",label:"Gold trolley",x:-2.2,z:0.9,draggable:true,sets:"trolleyMoved",text:"The trolley rolls aside — the master keypad."},
  {id:"keypad",kind:"console",label:"Master keypad",x:-2.2,z:-0.1,hiddenUntil:"trolleyMoved",code:"592",sets:"vaultArmed",codeText:"Portrait, clock, ledger — the vault mechanism arms. Now the small key."},
  {id:"vaultdoor",kind:"door",label:"Vault door",x:0.4,z:-2.45,useWith:{"Small Key":{requiresFlag:"vaultArmed",sets:"vaultOpen",text:"The key turns. Ten tonnes of steel swing silently open."}},exitRequiresFlag:"vaultOpen"}],
 solution:[["search","deposit"],["search","desk"],["search","ledger"],["drag","trolley"],["code","keypad","592"],["use","Small Key","vaultdoor"],["exit"]]}
];

export function newState(levelIdx){return{level:levelIdx,inventory:[],flags:{},searched:{},moved:{},complete:false,hints:0,message:"",selected:null};}
const obj=(lv,id)=>lv.objects.find(o=>o.id===id);
export function isVisible(lv,st,o){return !o.hiddenUntil||!!st.flags[o.hiddenUntil];}
function give(st,item){if(item&&!st.inventory.includes(item))st.inventory.push(item);}
function fail(st,text){st.message=text;return{ok:false,message:text};}
function ok(st,text){st.message=text;return{ok:true,message:text};}

export function applyAction(lv,st,act){
  const[type,a,b]=act;
  if(st.complete)return fail(st,"Already out!");
  if(type==="exit"){
    const door=lv.objects.find(o=>o.exitRequiresItem||o.exitRequiresFlag);
    if(door.exitRequiresItem&&!st.inventory.includes(door.exitRequiresItem))
      return fail(st,`Locked. You need the ${door.exitRequiresItem}.`);
    if(door.exitRequiresFlag&&!st.flags[door.exitRequiresFlag])
      return fail(st,"Locked tight. Something still needs doing first.");
    st.complete=true;return ok(st,door.exitText||"You're out! 🎉");
  }
  const o=obj(lv,type==="use"?b:a);
  if(!o)return fail(st,"Nothing there.");
  if(!isVisible(lv,st,o))return fail(st,"You can't see that yet.");
  if(type==="drag"){
    if(!o.draggable)return fail(st,`The ${o.label.toLowerCase()} won't budge.`);
    if(st.moved[o.id])return fail(st,"Already moved.");
    st.moved[o.id]=true;if(o.sets)st.flags[o.sets]=true;
    return ok(st,o.text||"Moved.");
  }
  if(type==="search"){
    if(o.requiresItem&&!st.inventory.includes(o.requiresItem))
      return fail(st,`You need the ${o.requiresItem} to make sense of this.`);
    if(o.clue&&!o.search)return ok(st,o.clue);
    if(!o.search)return fail(st,o.clue||`Nothing useful about the ${o.label.toLowerCase()}.`);
    if(st.searched[o.id])return fail(st,"Already searched — nothing more there.");
    st.searched[o.id]=true;give(st,o.search.gives);
    return ok(st,o.search.text);
  }
  if(type==="code"){
    if(o.requiresItem&&!st.inventory.includes(o.requiresItem))
      return fail(st,`Locked. You need the ${o.requiresItem} first.`);
    if(o.requiresFlag&&!st.flags[o.requiresFlag])
      return fail(st,"It won't open yet — something's sealing it.");
    if(!o.code)return fail(st,"No keypad here.");
    if(String(b)!==o.code)return fail(st,"Wrong code — the keypad buzzes red.");
    if(o.sets)st.flags[o.sets]=true;give(st,o.codeGives);
    return ok(st,o.codeText||"Code accepted.");
  }
  if(type==="use"){
    const item=a;
    if(!st.inventory.includes(item))return fail(st,`You don't have the ${item}.`);
    const u=o.useWith&&o.useWith[item];
    if(!u)return fail(st,`The ${item} doesn't help with the ${o.label.toLowerCase()}.`);
    if(u.requiresItem&&!st.inventory.includes(u.requiresItem))
      return fail(st,`You also need the ${u.requiresItem}.`);
    if(u.requiresFlag&&!st.flags[u.requiresFlag])
      return fail(st,"Not yet — something else must happen first.");
    if(u.sets&&st.flags[u.sets])return fail(st,"Already done.");
    if(u.sets)st.flags[u.sets]=true;give(st,u.gives);
    if(u.consume)st.inventory=st.inventory.filter(i=>i!==u.consume);
    return ok(st,u.text);
  }
  return fail(st,"Nothing happens.");
}
export function hint(lv,st){const h=lv.hints[Math.min(st.hints,lv.hints.length-1)];st.hints++;return h;}
export function serializeProgress(p){return JSON.stringify({unlocked:p.unlocked,best:p.best||{}});}
export function parseProgress(s){try{const p=JSON.parse(s);return{unlocked:Math.min(10,Math.max(1,p.unlocked||1)),best:p.best||{}};}catch{return{unlocked:1,best:{}};}}
