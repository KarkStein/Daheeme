srv.listen(8765,async()=>{
  // Florian 12.12.2026: „Erst ab einer Woche Rest“: „voll etwa <Tag>“ nur, wenn der Balken in höchstens 7 Tagen voll ist
  const b=await chromium.launch();const errs=[];const out=process.argv[2];
  const c=await b.newContext({viewport:{width:360,height:900},deviceScaleFactor:2,timezoneId:'Europe/Berlin'});const A=await c.newPage();A.setDefaultTimeout(8000);await A.clock.setFixedTime(new Date('2026-12-12T10:00:00+01:00'));A.on('pageerror',e=>errs.push(e.message));
  await A.goto('http://localhost:8765/');await A.click('[data-act=newhouse]');await A.click('[data-act=template]');await A.waitForSelector('[data-me=p0]');await A.click('[data-me=p0]');await A.waitForTimeout(800);
  const key=/k=([^&]+)/.exec(A.url())[1];const put=(pa,d)=>fetch('http://localhost:8765/haushalt/'+key+'/'+pa+'.json',{method:'PUT',body:JSON.stringify(d)});
  const nav=async v=>{await A.evaluate(v=>{const b=document.createElement("button");b.dataset.nav=v;b.id="zz";document.getElementById("app").appendChild(b)},v);await A.click("#zz");await A.waitForTimeout(500)};
  for(let i=0;i<20;i++){await A.waitForTimeout(300);if((get(['haushalt',key,'config','tasks'])||[]).some(t=>t.freq==='need'))break}
  const T=(get(['haushalt',key,'config','tasks'])||[]).filter(t=>t.freq==='need'&&t.every===28);const now=Date.parse('2026-12-12T10:00:00+01:00'),D=864e5;
  const soon=T[0],far=T[1];
  await put('food/need/'+soon.id+'/x1',{at:now-23*D,by:'p1'});await put('food/need/'+far.id+'/x1',{at:now-10*D,by:'p1'});
  await nav('woche|wp:0');await A.waitForTimeout(400);if(!await A.$('#sec-need .needrow'))await A.click('#sec-need [data-tfold]');await A.waitForTimeout(300);
  const row=n=>A.$eval(`.needrow:has-text("${n}")`,e=>e.innerText.replace(/\n/g,' | ')).catch(()=>'');
  const r={soon:await row(soon.name),far:await row(far.name)};
  await A.$eval(`.needrow:has-text("${soon.name}")`,e=>e.scrollIntoView({block:'center'}));if(out)await A.screenshot({path:out+'/nachbedarf-voll-etwa.png'});
  console.log(JSON.stringify(r),errs);
  console.log(!errs.length&&/voll etwa Do 17\./.test(r.soon)&&!/voll etwa/.test(r.far)?'NEEDBALD OK':'NEEDBALD FAIL');
  await b.close();process.exit(0)});
