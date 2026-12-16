"""Exercise the static app or its GitHub Pages deployment in Chromium."""
import pathlib,sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else pathlib.Path('docs/index.html').resolve().as_uri()
with sync_playwright() as p:
 browser=p.chromium.launch()
 t=browser.new_page(viewport={'width':1440,'height':900},reduced_motion="reduce")
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
 t.goto(url,wait_until='networkidle')
 t.wait_for_function('document.querySelector("#photo").naturalWidth > 0')
 t.screenshot(path='/tmp/deep-final.png',full_page=True)
 print('First slide',t.title(),t.evaluate('document.body.scrollHeight'),flush=True)
 t.click('#listen');t.wait_for_function('audio.currentTime > .15')
 t.click('#readAlong');assert t.evaluate('!audio.paused')
 assert t.locator('#scriptText p').count()==4
 t.click('#scriptPlay');assert t.evaluate('audio.paused')
 t.click('#scriptSeek');t.wait_for_function('audio.currentTime>20')
 t.keyboard.press('Escape')
 t.click('#seek');t.wait_for_function('audio.currentTime>5')
 t.click('#auto');t.evaluate('audio.currentTime=audio.duration-.2')
 t.wait_for_function('document.querySelector("h1").textContent==="Pillars of Creation" && !audio.paused')
 t.click('#lenses button:last-child')
 assert t.evaluate('current().telescope==="Webb" && !audio.paused')
 t.click('#auto');t.click('#listen')
 t.click('#zoom')
 t.wait_for_function('large.naturalWidth>1600 && !loading.textContent')
 t.click('#plus');assert t.evaluate('scale===1.5')
 t.click('#fit');assert t.evaluate('scale===1')
 t.click('#viewerLens button:first-child')
 t.wait_for_function('current().telescope==="Hubble" && large.naturalWidth>1600 && !loading.textContent')
 t.keyboard.press('Escape')
 t.click('#browse');assert t.locator('#results button').count()==30
 t.fill('#search','Abell 2218');t.locator('#results button').first.click()
 assert '2218' in t.title()
 t.click('#about');assert 'arcs' in t.inner_text('#art')
 t.keyboard.press('Escape')
 t.keyboard.press('ArrowRight');assert 'MACS J0416' in t.title()
 t.click('#forward');t.click('#auto');t.wait_for_function('audio.currentTime > .1')
 t.evaluate('audio.currentTime=audio.duration-.15')
 t.wait_for_function("document.querySelector('#auto').getAttribute('aria-checked')==='false'")
 t.click('#forward');assert 'Cosmic Cliffs' in t.title()
 print('Playback, seeking, autoplay transition, search, details, navigation and final stop passed',flush=True)
 for i in range(30):
  t.evaluate('i=>go(i,false)',i)
  t.wait_for_function('photo.complete && photo.naturalWidth>1000 && audio.readyState>=1 && audio.duration>=60 && Math.abs(audio.duration-objects[index].duration)<0.3')
  assert t.evaluate("i=>index===i && objects[i].narration.length===2",i)
  t.click('#listen');t.wait_for_function('audio.currentTime>.1')
  t.evaluate('audio.currentTime=60');t.wait_for_function('audio.currentTime>60.05')
  t.click('#listen')
  t.click('#readAlong');assert len(t.inner_text('#scriptText').split())>160
  t.keyboard.press('Escape')
  if t.locator('#lenses button').count()==2:
   t.click('#lenses button:last-child')
   t.wait_for_function('photo.complete && photo.naturalWidth>1000 && photo.src.includes(current().code)')
  t.click('#about');assert 'undefined' not in t.inner_text('#details');t.keyboard.press('Escape')
 print('All 30 images, audio durations and source panels passed',flush=True)
 for w,h in [(320,700),(390,844),(600,900),(768,1024),(920,760),(1100,820),(1280,720),(1440,900),(1920,1080)]:
  t.set_viewport_size(dict(width=w,height=h))
  t.evaluate('go(0,false);layout()')
  t.wait_for_timeout(160)
  if w in [390,1280]:t.screenshot(path='/tmp/deep-final'+str(w)+'.png',full_page=True)
  checks=t.evaluate('''()=>{
  const failures=[];
  for(let i=0;i<30;i++){
   go(i,false);
   const bounds=s=>document.querySelector(s).getBoundingClientRect();
   const issue=[];
   if(document.documentElement.scrollWidth>innerWidth)issue.push('horizontal scroll');
   if(bounds('dl>div:last-child').right>innerWidth-5) issue.push('stats');
   if(bounds('h1').height>parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight)*2.1)issue.push('heading');
   if(innerWidth>900 && document.body.scrollHeight>innerHeight+2)issue.push('height '+document.body.scrollHeight);
   const boxes=Array.from(document.querySelectorAll('.stop'),n=>{const range=document.createRange();range.selectNodeContents(n.lastChild);return range.getBoundingClientRect()});
   if(boxes.some((b,k)=>k&&b.left<boxes[k-1].right+2))issue.push('rail overlap');
   if(issue.length)failures.push([i+1,...issue]);
  }
  return failures;
  }''')
  print(w,checks[:10],len(checks),flush=True)
  if checks:errors.append([w,checks[:3]])
 assert not errors,errors[:10]
 print('No script or HTTP errors')
 browser.close()
