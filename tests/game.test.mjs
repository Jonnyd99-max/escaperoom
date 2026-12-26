import test from "node:test";
import assert from "node:assert";
import {LEVELS,newState,applyAction,hint,serializeProgress,parseProgress,isVisible} from "../game.mjs";

test("10 levels, each with drag, code, search and exit",()=>{
  assert.equal(LEVELS.length,10);
  for(const lv of LEVELS){
    assert.ok(lv.objects.some(o=>o.draggable),lv.name+" drag");
    assert.ok(lv.objects.some(o=>o.code),lv.name+" code");
    assert.ok(lv.objects.some(o=>o.search),lv.name+" search");
    assert.ok(lv.objects.some(o=>o.exitRequiresItem||o.exitRequiresFlag),lv.name+" exit");
    assert.ok(lv.hints.length>=3,lv.name+" hints");
  }
});
for(const lv of LEVELS){
  test(`level ${lv.id} ${lv.name} solvable via intended solution`,()=>{
    const st=newState(lv.id-1);
    for(const step of lv.solution){
      const r=applyAction(lv,st,step);
      assert.ok(r.ok,`${lv.name} step ${step.join("/")} failed: ${r.message}`);
    }
    assert.ok(st.complete);
  });
}
test("wrong code rejected with feedback, right code works",()=>{
  const lv=LEVELS[0],st=newState(0);
  applyAction(lv,st,["search","desk"]);applyAction(lv,st,["drag","rug"]);
  applyAction(lv,st,["use","Screwdriver","hatch"]);
  assert.equal(applyAction(lv,st,["code","safe","000"]).ok,false);
  assert.match(st.message,/Wrong code/);
  assert.ok(applyAction(lv,st,["code","safe","474"]).ok);
  assert.ok(st.inventory.includes("Brass Key"));
});
test("exit locked without key; hidden objects unreachable",()=>{
  const lv=LEVELS[0],st=newState(0);
  assert.equal(applyAction(lv,st,["exit"]).ok,false);
  assert.equal(applyAction(lv,st,["code","safe","474"]).ok,false);
  assert.equal(isVisible(lv,st,lv.objects.find(o=>o.id==="safe")),false);
});
test("wrong item use gives clear feedback, inventory not consumed",()=>{
  const lv=LEVELS[0],st=newState(0);
  applyAction(lv,st,["search","desk"]);
  const r=applyAction(lv,st,["use","Screwdriver","plant"]);
  assert.equal(r.ok,false);assert.ok(st.inventory.includes("Screwdriver"));
  assert.equal(applyAction(lv,st,["use","Brass Key","hatch"]).ok,false);
});
test("repeat search/drag do not duplicate items",()=>{
  const lv=LEVELS[0],st=newState(0);
  applyAction(lv,st,["search","desk"]);applyAction(lv,st,["search","desk"]);
  assert.equal(st.inventory.filter(i=>i==="Screwdriver").length,1);
  applyAction(lv,st,["drag","rug"]);assert.equal(applyAction(lv,st,["drag","rug"]).ok,false);
});
test("hints escalate and cap at last hint",()=>{
  const lv=LEVELS[0],st=newState(0);
  assert.equal(hint(lv,st),lv.hints[0]);
  hint(lv,st);hint(lv,st);assert.equal(hint(lv,st),lv.hints[2]);
});
test("progress save round-trips and clamps",()=>{
  const p=parseProgress(serializeProgress({unlocked:7,best:{1:95}}));
  assert.equal(p.unlocked,7);assert.equal(p.best[1],95);
  assert.equal(parseProgress("garbage").unlocked,1);
  assert.equal(parseProgress('{"unlocked":99}').unlocked,10);
});
