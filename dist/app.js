let problems=[
 {id:'two-sum',title:'Two Sum',topic:'Arrays',difficulty:'Easy',time:'15 min',desc:'Find the two numbers that add to a target.',statement:'Given an array of integers nums and an integer target, return the indices of two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.',example:'Input: nums = [2, 7, 11, 15], target = 9\nOutput: [0, 1]\n\nBecause nums[0] + nums[1] = 9.',constraints:['2 ≤ nums.length ≤ 10⁴','-10⁹ ≤ nums[i], target ≤ 10⁹','Exactly one valid answer exists.'],status:'In progress',templates:{'Python 3.12':'def two_sum(nums, target):\n    # Write your solution here\n    pass\n','JavaScript (Node 20)':'function twoSum(nums, target) {\n  // Write your solution here\n}\n','Java 21':'class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    // Write your solution here\n    return new int[]{};\n  }\n}\n','C++ 17':'#include <vector>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n  // Write your solution here\n}\n'}},
 {id:'palindrome',title:'Valid Palindrome',topic:'Recursion',difficulty:'Easy',time:'20 min',desc:'Decide whether a cleaned string reads the same backwards.',statement:'Given a string s, return true if it is a palindrome after converting letters to lowercase and removing non-alphanumeric characters. Try to describe the base case before coding.',example:'Input: s = "A man, a plan, a canal: Panama"\nOutput: true',constraints:['1 ≤ s.length ≤ 2 × 10⁵','s consists of printable ASCII characters.'],status:'Not started'},
 {id:'anagram',title:'Group Anagrams',topic:'Hashing',difficulty:'Medium',time:'25 min',desc:'Collect strings that share the same character inventory.',statement:'Given an array of strings, group all anagrams together. The order of the answer does not matter.',example:'Input: ["eat", "tea", "tan", "ate", "nat", "bat"]\nOutput: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]',constraints:['1 ≤ strs.length ≤ 10⁴','0 ≤ strs[i].length ≤ 100'],status:'Solved'},
 {id:'islands',title:'Number of Islands',topic:'Graphs',difficulty:'Medium',time:'30 min',desc:'Count connected land regions in a grid.',statement:'Given a grid of 1s and 0s, return the number of islands. An island is connected horizontally or vertically.',example:'Input: [["1","1","0"],["0","1","0"],["1","0","1"]]\nOutput: 3',constraints:['1 ≤ m, n ≤ 300','grid[i][j] is 0 or 1'],status:'Not started'},
 {id:'lru',title:'LRU Cache',topic:'Linked List',difficulty:'Hard',time:'45 min',desc:'Design a constant-time least-recently-used cache.',statement:'Design a data structure that follows the constraints of a Least Recently Used cache.',example:'Input: put(1,1), put(2,2), get(1)\nOutput: 1',constraints:['1 ≤ capacity ≤ 3000','At most 2 × 10⁵ operations'],status:'Not started'},
 {id:'binary',title:'Binary Search',topic:'Searching',difficulty:'Easy',time:'15 min',desc:'Find a target index in a sorted array.',statement:'Given a sorted array and target, return its index or -1 if absent.',example:'Input: nums = [-1,0,3,5,9,12], target = 9\nOutput: 4',constraints:['1 ≤ nums.length ≤ 10⁴','All values are unique.'],status:'Not started'},
 {id:'first-unique',title:'First Unique Ticket',topic:'Hashing',difficulty:'Easy',time:'20 min',desc:'Locate the first value that appears exactly once.',statement:'Given an array of integer ticket IDs, return the first ID that occurs exactly once. Return -1 when every ID repeats.',example:'Input: [4, 7, 4, 9, 7, 3]\nOutput: 9',constraints:['1 ≤ ticketIds.length ≤ 10⁵','-10⁹ ≤ ticketIds[i] ≤ 10⁹'],status:'Not started'},
 {id:'digit-trail',title:'Digit Trail Sum',topic:'Recursion',difficulty:'Easy',time:'20 min',desc:'Use recursion to sum the digits of a non-negative number.',statement:'Given a non-negative integer n, return the sum of its decimal digits using recursion. Do not convert the number to a string.',example:'Input: 4827\nOutput: 21',constraints:['0 ≤ n ≤ 10¹⁸','Use a recursive base case for a single digit.'],status:'Not started'},
 {id:'bracket-score',title:'Bracket Score',topic:'Stacks & Queues',difficulty:'Medium',time:'25 min',desc:'Validate nested brackets and report the deepest level.',statement:'Given a string containing only parentheses, brackets, and braces, return the maximum nesting depth when it is valid. Return -1 when a closing bracket does not match.',example:'Input: {[()]}\nOutput: 3',constraints:['1 ≤ s.length ≤ 2 × 10⁵','s contains only ()[]{} characters.'],status:'Not started'},
 {id:'window-maximum',title:'Window Maximum',topic:'Stacks & Queues',difficulty:'Medium',time:'35 min',desc:'Find the largest value in every fixed-size window.',statement:'Given an integer array nums and window size k, return the maximum value for every contiguous window of length k.',example:'Input: nums = [1,3,-1,-3,5,3,6,7], k = 3\nOutput: [3,3,5,5,6,7]',constraints:['1 ≤ nums.length ≤ 10⁵','1 ≤ k ≤ nums.length'],status:'Not started'},
 {id:'tree-side-sum',title:'Tree Side Sum',topic:'Trees',difficulty:'Medium',time:'30 min',desc:'Add values visible from the left side of a binary tree.',statement:'Given the root of a binary tree, return the sum of the first node encountered at each depth during a left-to-right level traversal.',example:'Input: [5,3,8,1,4,null,9]\nOutput: 9',constraints:['1 ≤ number of nodes ≤ 10⁵','Node values are integers.'],status:'Not started'},
 {id:'climb-count',title:'Climb Count',topic:'Dynamic Programming',difficulty:'Medium',time:'25 min',desc:'Count ways to reach a platform using one, two, or three steps.',statement:'A climber can move 1, 2, or 3 steps at a time. Given n steps, return the number of distinct ways to reach exactly step n modulo 1,000,000,007.',example:'Input: 4\nOutput: 7',constraints:['0 ≤ n ≤ 10⁶','Use O(1) extra space if possible.'],status:'Not started'},
 {id:'min-coins',title:'Minimum Tokens',topic:'Dynamic Programming',difficulty:'Medium',time:'35 min',desc:'Find the fewest tokens needed to reach a target amount.',statement:'Given distinct positive token values and a target amount, return the minimum number of tokens needed to make exactly that amount, or -1 when it is impossible.',example:'Input: tokens = [1,3,4], amount = 6\nOutput: 2',constraints:['1 ≤ tokens.length ≤ 100','0 ≤ amount ≤ 10⁴'],status:'Not started'},
 {id:'course-order',title:'Workshop Order',topic:'Graphs',difficulty:'Hard',time:'40 min',desc:'Plan workshops while respecting prerequisite links.',statement:'Given n workshops and prerequisite pairs [before, after], return any valid order that completes all workshops. Return an empty array when a cycle makes this impossible.',example:'Input: n = 4, pairs = [[0,1],[1,2],[0,3]]\nOutput: [0,1,3,2]',constraints:['1 ≤ n ≤ 10⁵','0 ≤ pairs.length ≤ 2 × 10⁵'],status:'Not started'},
 {id:'meeting-fit',title:'Meeting Fit',topic:'Greedy',difficulty:'Medium',time:'25 min',desc:'Select the largest compatible set of meetings.',statement:'Given meeting intervals [start, end], choose the maximum number of non-overlapping meetings. A meeting ending at time t is compatible with one starting at t.',example:'Input: [[1,3],[2,5],[3,6],[6,7]]\nOutput: 3',constraints:['1 ≤ intervals.length ≤ 10⁵','0 ≤ start ≤ end ≤ 10⁹'],status:'Not started'},
 {id:'rotated-find',title:'Rotated Search',topic:'Searching',difficulty:'Medium',time:'30 min',desc:'Search a rotated sorted array in logarithmic time.',statement:'Given a strictly increasing array rotated at an unknown pivot and a target value, return the target index or -1.',example:'Input: nums = [6,7,8,1,2,3,4], target = 2\nOutput: 4',constraints:['1 ≤ nums.length ≤ 10⁵','All values are unique.'],status:'Not started'}
];
let current=problems[0], activeFilter='all', submissionHistory=[], serverIdentity=null, activeView='dashboard', viewHistory=[];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const todayLabel=$('#today-label');if(todayLabel)todayLabel.textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',day:'2-digit',month:'long'}).format(new Date()).toUpperCase();
function esc(v){return v.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]))}
function updateBackControls(){const available=viewHistory.length>0;$('#view-back').hidden=!available;$('#workspace-back').hidden=!available}
function closeMobileMenu(){const menu=$('#mobile-menu'),toggle=$('#mobile-menu-toggle');menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
function mountHowItWorks(){
  if($('#how-it-works'))return;
  const view=document.createElement('section');
  view.id='how-it-works';view.className='view legal-view';
  view.innerHTML=`<div class="section-intro"><div><p class="eyebrow">GETTING STARTED</p><h2>How to use OG.</h2><p>OG is a place to build coding judgment by working through real problems at your own pace.</p></div></div><section class="panel"><p class="eyebrow">START HERE</p><h3>Start with one problem</h3><p class="muted">Open the Practice library, choose a topic and difficulty, then use the workspace to read, think, and write your own solution.</p><button class="primary" data-view="practice">Explore practice library</button></section><p class="legal-lead">You can browse and keep a draft without an account. Sign in when you want OG to save eligible learning activity to your profile.</p>`;
  const journey=document.createElement('div');journey.className='legal-grid';
  journey.innerHTML=`<article class="panel"><p class="eyebrow">01 · CHOOSE</p><h3>Pick a focused challenge</h3><p>Use search, topic, or difficulty filters in the Practice Library. You can explore a problem before signing in.</p></article><article class="panel"><p class="eyebrow">02 · UNDERSTAND</p><h3>Read before you code</h3><p>Check the public statement, example, and constraints. Select the language you want to practise with.</p></article><article class="panel"><p class="eyebrow">03 · DRAFT</p><h3>Work in the workspace</h3><p>Write your own approach. Guest drafts stay in this browser; signing in is needed before eligible activity can be linked to your profile.</p></article><article class="panel"><p class="eyebrow">04 · GET UNSTUCK</p><h3>Ask for a nudge</h3><p>Nova gives progressive concept, approach, pseudocode, and explanation help. It does not receive hidden tests.</p></article><article class="panel"><p class="eyebrow">05 · VERIFY HONESTLY</p><h3>Know what was checked</h3><p>“Check syntax” only checks local code structure. A correctness verdict appears only when a secure isolated judge is connected and evaluates your submission.</p></article><article class="panel"><p class="eyebrow">06 · REFLECT</p><h3>Let real work shape progress</h3><p>Progress, readiness, and recommendations appear from eligible verified activity—not from estimates or placeholder scores.</p></article>`;
  view.querySelector('.panel').insertAdjacentElement('afterend',journey);
  const insights=$('#insights');insights.parentNode.insertBefore(view,insights);
  const sideLink=document.createElement('button');sideLink.className='nav-item';sideLink.dataset.view='how-it-works';sideLink.innerHTML='<span>?</span> How to use OG';
  const coachLink=$('.nav-item[data-view="coach"]');coachLink.insertAdjacentElement('afterend',sideLink);
  const mobileLink=document.createElement('button');mobileLink.dataset.view='how-it-works';mobileLink.textContent='How to use OG';
  const profileLink=$('#mobile-menu [data-view="profile"]');profileLink.insertAdjacentElement('beforebegin',mobileLink);
  const homeLink=$('#dashboard .panel-head .text-btn');if(homeLink&&homeLink.textContent.trim()==='How it works')homeLink.dataset.view='how-it-works';
}
mountHowItWorks();
const learnerTipStorageKey='og:dismissed-page-tips';
function dismissedLearnerTips(){try{const stored=JSON.parse(localStorage.getItem(learnerTipStorageKey)||'[]');return new Set(Array.isArray(stored)?stored:[])}catch{return new Set()}}
function dismissLearnerTip(id){const dismissed=dismissedLearnerTips();dismissed.add(id);try{localStorage.setItem(learnerTipStorageKey,JSON.stringify([...dismissed]))}catch{}const tip=document.querySelector(`[data-learner-tip="${id}"]`);if(tip)tip.hidden=true;toast('Page tip hidden. You can restore it from the full guide.');}
function restoreLearnerTips(){try{localStorage.removeItem(learnerTipStorageKey)}catch{}$$('[data-learner-tip]').forEach(tip=>tip.hidden=false);toast('Page tips restored.');}
function mountContextualInstructions(){
  if(document.querySelector('#learner-guidance-css'))return;
  const stylesheet=document.createElement('link');stylesheet.id='learner-guidance-css';stylesheet.rel='stylesheet';stylesheet.href='/learner-guidance.css';document.head.append(stylesheet);
  const dismissed=dismissedLearnerTips();
  const makeTip=(id,marker,title,body)=>{const tip=document.createElement('aside');tip.className='page-tip';tip.dataset.learnerTip=id;tip.hidden=dismissed.has(id);tip.setAttribute('role','note');tip.innerHTML=`<span class="page-tip-marker" aria-hidden="true">${marker}</span><div><strong>${title}</strong><p>${body}</p></div><button class="text-btn" data-view="how-it-works">Full guide</button><button class="page-tip-dismiss" type="button" data-dismiss-learner-tip="${id}" aria-label="Dismiss ${title} help">×</button>`;return tip};
  const practiceTip=makeTip('practice','01','Choose with a purpose','Search by problem or topic, then use filters to narrow the library. Open any problem to explore it; guest drafts remain only in this browser.');
  $('#practice .judge-notice').insertAdjacentElement('afterend',practiceTip);
  const workspaceTip=makeTip('workspace','02','Build your own first attempt','Read the example and constraints, choose a language, then sketch an approach. “Check syntax” cannot prove that an algorithm is correct.');workspaceTip.classList.add('workspace-tip');
  $('#submission-history').insertAdjacentElement('beforebegin',workspaceTip);
  const progressTip=makeTip('progress','03','Trust earned signals','Progress, topic readiness, and recommendations use eligible verified activity. Opening pages or running a local syntax check does not create a score.');
  $('#insights .section-intro').insertAdjacentElement('afterend',progressTip);
  const profileTip=makeTip('profile','04','Choose what OG remembers','Use Profile to save your display name, preferred languages, and optional in-OG mentor-insight preference. Local guest drafts stay on this device.');
  $('#profile .profile-card').insertAdjacentElement('afterend',profileTip);
  const coachTip=makeTip('guidance','05','Make guidance useful','Tell Nova what you tried, where you are stuck, and what you expect to happen. Start with a concept or approach hint before asking for deeper help.');
  $('#coach .coach-rules').insertAdjacentElement('afterend',coachTip);
  const restore=document.createElement('button');restore.className='text-btn';restore.type='button';restore.dataset.restoreLearnerTips='true';restore.textContent='Show page tips again';$('#how-it-works').append(restore);
}
mountContextualInstructions();
document.addEventListener('click',event=>{const dismiss=event.target.closest('[data-dismiss-learner-tip]');if(dismiss)dismissLearnerTip(dismiss.dataset.dismissLearnerTip);if(event.target.closest('[data-restore-learner-tips]'))restoreLearnerTips()});
function switchView(id,{record=true}={}){if(id==='admin'&&!serverIdentity?.isAdmin){toast('Administrator access is required.','error');return}if(id===activeView)return;if(record)viewHistory.push(activeView);activeView=id;$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===id));const title={dashboard:'Learn by solving',practice:'Practice library',workspace:'Problem workspace','how-it-works':'How to use OG',insights:'Your progress',coach:'Guided practice',admin:'Content studio',profile:'Your profile',privacy:'Privacy policy',disclosure:'Data disclosure'};const pageTitle=title[id]||'Optimal Guide';$('#page-title').textContent=pageTitle;document.title=pageTitle+' | OG — Optimal Guide';closeMobileMenu();updateBackControls();window.scrollTo(0,0)}
function goBackView(){const previous=viewHistory.pop();if(previous)switchView(previous,{record:false});else switchView('dashboard',{record:false})}
function renderHeat(){$('#heatmap').innerHTML=Array.from({length:28},()=>'<i></i>').join('')}
function diff(d){return `<span class="difficulty ${d.toLowerCase()}">${d}</span>`}
function renderRecommended(){ $('#recommended-list').innerHTML=problems.length?problems.slice(0,3).map((p,i)=>`<div class="problem-row"><span class="number">0${i+1}</span><span><strong>${p.title}</strong><small>${p.topic} · ${p.time}</small></span>${diff(p.difficulty)}<button class="text-btn" data-open-problem="${p.id}">Open</button></div>`).join(''):'<div class="empty-state"><span>⌕</span><p>No complete practice problems are available yet.</p></div>'}
function renderHistory(){ $('#submission-history').innerHTML=submissionHistory.map(h=>`<div class="history-row"><span>${h.when}</span><b style="color:${h.ok?'var(--aqua)':'var(--danger)'}">${h.result}</b></div>`).join('')}
function toast(message,type='success'){const t=$('#toast');t.textContent=message;t.className='toast-'+type+' show';setTimeout(()=>t.classList.remove('show'),2600)}
function selectCoachStage(stage){$$('.stage').forEach(x=>x.classList.toggle('active',x.dataset.stage===stage));$('#coach-input').placeholder='Ask Nova for a '+stage+'-level hint…';}
document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v)switchView(v.dataset.view);const p=e.target.closest('[data-open-problem]');if(p)openProblem(p.dataset.openProblem);const filter=e.target.closest('.filter');if(filter){activeFilter=filter.dataset.filter;$$('.filter').forEach(x=>x.classList.toggle('active',x===filter));renderCatalog()}const stage=e.target.closest('.stage');if(stage)selectCoachStage(stage.dataset.stage)});
renderHeat();renderRecommended();

/* Local editor assistance deliberately reports syntax only; the judge owns correctness. */
function plainEscape(value){return value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function syntaxMarkup(source,errorPositions=new Set()){
  /* Tokenise source once.  Earlier regex passes could re-process the HTML
     emitted by a prior pass (for example the `class` in a comment span). */
  const keywords=new Set(['def','function','class','return','if','else','for','while','in','new','public','private','static','void','int','boolean','true','false','import','from','using','namespace']);
  let offset=0;
  return source.split('\n').map((line)=>{
    let output='',index=0;
    while(index<line.length){
      const rest=line.slice(index),character=line[index];
      if(errorPositions.has(offset+index)) {output+='<span class="tok-error">'+plainEscape(character)+'</span>';index++;continue}
      if(character==='#'||rest.startsWith('//')){output+='<span class="tok-comment">'+plainEscape(rest)+'</span>';break}
      if(character==='"'||character==="'"){
        const quote=character;let end=index+1;
        while(end<line.length){if(line[end]===quote&&line[end-1]!=='\\') {end++;break}end++}
        output+='<span class="tok-string">'+plainEscape(line.slice(index,end))+'</span>';index=end;continue;
      }
      const word=rest.match(/^[A-Za-z_]\w*/);
      if(word){const value=word[0],after=line.slice(index+value.length);const token=keywords.has(value)?'tok-key':(/^\s*\(/.test(after)?'tok-fn':'');output+=token?'<span class="'+token+'">'+value+'</span>':plainEscape(value);index+=value.length;continue}
      const number=rest.match(/^\d+(?:\.\d+)?/);
      if(number){output+='<span class="tok-num">'+number[0]+'</span>';index+=number[0].length;continue}
      output+=plainEscape(character);index++;
    }
    offset+=line.length+1;return output;
  }).join('\n');
}
function bracketErrorPositions(source){
  const stack=[],errors=new Set(),pairs={')':'(',']':'[','}':'{'};
  for(let index=0;index<source.length;index++){
    const character=source[index];
    if(character==='"'||character==="'") {const quote=character;index++;while(index<source.length&&(source[index]!==quote||source[index-1]==='\\')) index++;continue}
    if(character==='#'){while(index<source.length&&source[index]!=='\n') index++;continue}
    if(character==='/'&&source[index+1]==='/'){while(index<source.length&&source[index]!=='\n') index++;continue}
    if('([{'.includes(character)){stack.push({character,index});continue}
    if(')]}'.includes(character)){const open=stack.pop();if(!open||open.character!==pairs[character]){errors.add(index);if(open)errors.add(open.index)}}
  }
  stack.forEach((open)=>errors.add(open.index));return errors;
}
function bracketsBalanced(source){return bracketErrorPositions(source).size===0}
function updateSyntax(){
  const editor=$('#code-editor'), layer=$('#syntax-layer code'), state=$('#syntax-state');
  const errors=bracketErrorPositions(editor.value),valid=errors.size===0;
  layer.innerHTML=syntaxMarkup(editor.value,errors)+(editor.value.endsWith('\n')?'':'\n');
  state.textContent=valid?'● Syntax structure looks balanced':'● Check unmatched brackets';
  state.className=valid?'syntax-ok':'syntax-error';
}
function run(){
  const code=$('#code-editor').value.trim();
  if(!code){toast('Add code before checking it.','error');return}
  updateSyntax();
  $('#console-state').textContent=$('#syntax-state').textContent.replace('● ','');
  $('#console-output').textContent='This local check colours syntax structure only. It cannot prove an algorithm is correct. A secure judge must run the code against approved public and hidden test suites.';
}
async function submit(){
  const source=$('#code-editor').value.trim();
  if(!source){toast('Add code before submitting.','error');return}
  if(!serverIdentity){$('#console-state').textContent='Sign in required';$('#console-output').textContent='Sign in before sending code to the isolated judge. Your draft remains in this browser.';switchView('profile');return}
  $('#console-state').textContent='Queueing secure submission…';
  try{
    const response=await fetch('/api/submissions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({problemId:current.id,language:$('#language-select').value,source})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'Submission was not accepted.');
    $('#console-state').textContent='Queued for isolated evaluation';
    $('#console-output').textContent='Submission '+data.submission.id+' is queued. Verdicts are published only by the isolated judge; OG will not invent a result.';
    toast('Submission queued securely.');
  }catch(error){$('#console-state').textContent='Submission not sent';$('#console-output').textContent=error.message;toast(error.message,'error')}
}
$('#view-back').addEventListener('click',goBackView);
$('#workspace-back').addEventListener('click',goBackView);
$('#brand-home').addEventListener('click',(event)=>{event.preventDefault();switchView('dashboard')});
$('#mobile-menu-toggle').addEventListener('click',()=>{const menu=$('#mobile-menu'),open=menu.hidden;menu.hidden=!open;$('#mobile-menu-toggle').setAttribute('aria-expanded',String(open))});
updateBackControls();
$('#run-code').addEventListener('click',run);
$('#submit-code').addEventListener('click',submit);
$('#problem-search').addEventListener('input',renderCatalog);
$('#code-editor').addEventListener('input',updateSyntax);
$('#code-editor').addEventListener('scroll',()=>{$('#syntax-layer').scrollTop=$('#code-editor').scrollTop;$('#syntax-layer').scrollLeft=$('#code-editor').scrollLeft});
$('#language-select').addEventListener('change',updateSyntax);
document.querySelectorAll('.admin-stats strong').forEach((node)=>node.textContent='—');
document.querySelectorAll('.admin-stats small').forEach((node)=>node.textContent='Connect the content service');
$('#admin-table').innerHTML='<tr><td colspan="5" class="muted">No catalogue service connected. Published versions will appear here from the authoritative content API.</td></tr>';
document.querySelectorAll('.score-line').forEach((node)=>node.remove());
document.querySelectorAll('.sequence').forEach((node)=>node.innerHTML='<div class="empty-state"><span>✦</span><p>Recommendations appear only after verified practice activity exists.</p></div>');
$('.readiness strong').textContent='—';
$('.readiness span').innerHTML='not calculated<br><small>no verified activity yet</small>';
document.querySelector('#insights .insight-grid .panel:nth-child(2) h3').textContent='Start with a real baseline';
document.querySelector('#insights .insight-grid .panel:nth-child(2) p.muted').textContent='Complete varied, verified problems and OG will identify meaningful patterns without guessing at your strengths or weaknesses.';
document.querySelector('#insights .insight-grid .panel:nth-child(2) button').textContent='Choose a problem';
document.addEventListener('click',(event)=>{if(event.target.closest('[data-open-problem]'))setTimeout(updateSyntax,0)});
function clearUnverifiedCatalogueStates(){
  document.querySelectorAll('.catalog .card-foot span:last-of-type').forEach((node)=>node.textContent='Sign in to track');
  const path=document.querySelector('.path-card');
  if(path){const detail=path.querySelector('p:not(.eyebrow)');const progress=path.querySelector('small');if(detail)detail.textContent='Sign in to let OG create a milestone from your verified activity.';if(progress)progress.textContent='No verified progress yet';}
}
clearUnverifiedCatalogueStates();
document.addEventListener('click',(event)=>{if(event.target.closest('[data-view="practice"],[data-filter]'))setTimeout(clearUnverifiedCatalogueStates,0)});
updateSyntax();

var practiceMeta={
  'two-sum':{related:['Hashing','Complement lookup']},
  'palindrome':{related:['Strings','Two pointers','Recursive base case']},
  'anagram':{related:['Strings','Frequency map']},
  'islands':{related:['DFS','BFS','Grid traversal']},
  'lru':{related:['Hashing','Doubly linked list']},
  'binary':{related:['Sorted arrays','Divide and conquer']}
};
function catalogueTerms(problem){return [problem.title,problem.topic,problem.difficulty].concat((((practiceMeta||{})[problem.id])||{related:[]}).related).join(' ').toLowerCase()}
function renderCatalog(){
  const query=$('#problem-search').value.trim().toLowerCase();
  const shown=problems.filter((problem)=>{const meta=((practiceMeta||{})[problem.id])||{related:[]};const filterMatch=activeFilter==='all'||problem.difficulty===activeFilter||problem.topic===activeFilter||meta.related.includes(activeFilter);return filterMatch&&catalogueTerms(problem).includes(query)});
  const status=$('#catalog-status');
  status.textContent=shown.length+' of '+problems.length+' problems'+(activeFilter==='all'?'':' · '+activeFilter)+(query?' · search: “'+query+'”':'');
  const html=shown.map((problem)=>{const meta=((practiceMeta||{})[problem.id])||{related:[]};const tags=meta.related.map((tag)=>'<span>'+esc(tag)+'</span>').join('');return '<article class="problem-card" data-open-problem="'+problem.id+'"><div class="card-top"><span class="topic">'+esc(problem.topic.toUpperCase())+'</span>'+diff(problem.difficulty)+'</div><h3>'+esc(problem.title)+'</h3><p>'+esc(problem.desc)+'</p><div class="related-tags">'+tags+'</div><div class="card-foot"><span>'+esc(problem.time)+'</span><span>·</span><span class="draft-note">Sign in to track</span><button class="text-btn" data-open-problem="'+problem.id+'" aria-label="Solve '+esc(problem.title)+'">Solve</button></div></article>'}).join('');
  $('#catalog').innerHTML=html||(problems.length?'<div class="catalog-empty"><span>⌕</span><h3>No matching problems</h3><p>Try a different search term or clear your active filters.</p><button class="primary" id="reset-filters">Reset filters</button></div>':'<div class="catalog-empty"><span>⌕</span><h3>No complete practice problems yet</h3><p>OG shows a problem here only after its public learning content is ready.</p></div>');
}
function draftKey(){return 'og:draft:'+current.id+':'+$('#language-select').value}
function loadDraft(){try{return localStorage.getItem(draftKey())}catch{return null}}
function saveDraft(){try{localStorage.setItem(draftKey(),$('#code-editor').value)}catch{}}
function openProblem(id){
  current=problems.find((problem)=>problem.id===id)||problems[0];
  if(!current){toast('No complete practice problems are available yet.','error');switchView('practice');return}
  $('#workspace-tags').textContent=current.topic+' · '+current.difficulty;
  $('#problem-meta').textContent=current.topic.toUpperCase()+' · '+current.difficulty.toUpperCase()+' · '+current.time.toUpperCase();
  $('#problem-title').textContent=current.title;
  $('#problem-statement').textContent=current.statement;
  $('#problem-example').textContent=current.example;
  $('#problem-constraints').innerHTML=current.constraints.map((constraint)=>'<li>'+esc(constraint)+'</li>').join('');
  $('#code-editor').value=loadDraft()||template();
  $('#console-state').textContent='Editing locally';
  $('#console-output').textContent='Guest drafts are stored only in this browser. Sign in to sync them and connect the isolated judge for verified results.';
  renderHistory();updateSyntax();switchView('workspace');
  $$('.nav-item').forEach((button)=>button.classList.toggle('active',button.dataset.openProblem===id));
}
$('#code-editor').addEventListener('input',saveDraft);
$('#language-select').addEventListener('change',()=>{$('#code-editor').value=loadDraft()||template();updateSyntax()});
$('#problem-search').addEventListener('keydown',(event)=>{if(event.key==='Escape'){event.preventDefault();event.currentTarget.value='';renderCatalog();}});
document.addEventListener('click',(event)=>{
  const filter=event.target.closest('.filter');
  if(filter){setTimeout(()=>$$('.filter').forEach((button)=>button.setAttribute('aria-pressed',String(button===filter))),0)}
  if(event.target.closest('#reset-filters')){activeFilter='all';$('#problem-search').value='';$$('.filter').forEach((button)=>{const active=button.dataset.filter==='all';button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});renderCatalog()}
});
renderCatalog();

function template(){
  const language=$('#language-select').value;
  if(current?.templates?.[language])return current.templates[language];
  if(!current)return '';
  const name=current.id.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase());
  if(language==='Python 3.12')return 'def '+name+'(input_data):\n    # Write your solution here\n    pass\n';
  if(language==='JavaScript (Node 20)')return 'function '+name+'(inputData) {\n  // Write your solution here\n}\n';
  if(language==='Java 21')return 'class Solution {\n  public Object '+name+'(Object inputData) {\n    // Write your solution here\n    return null;\n  }\n}\n';
  return '#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n  void '+name+'() {\n    // Write your solution here\n  }\n};\n';
}
$('#new-problem').addEventListener('click',()=>toast('Connect the content service to create and store a problem draft.'));
$('.icon-btn').addEventListener('click',()=>toast('No new notifications.'));

function appendCoachMessage(kind, title, body) {
  const node=document.createElement('div'); node.className='message '+(kind==='ai'?'ai-msg':'');
  const heading=document.createElement('strong'); heading.textContent=title;
  const text=document.createElement('p'); text.textContent=body;
  node.append(heading,text); $('#chat-messages').append(node); $('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;
}
$('#coach-form').addEventListener('submit',async(event)=>{
  event.preventDefault();event.stopImmediatePropagation();
  const input=$('#coach-input');const message=input.value.trim();if(!message)return;
  const stage=document.querySelector('.stage.active')?.dataset.stage||'concept';
  appendCoachMessage('user','You',message);input.value='';
  appendCoachMessage('ai','Nova is thinking…','Creating a '+stage+'-level hint without exposing a solution.');
  const pending=$('#chat-messages .message:last-child');
  try{
    const codeReview=/\b(code|bug|error|debug|complexity|runtime|syntax|review)\b/i.test(message);
    const response=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stage,mode:codeReview?'code_review':'mentor',problemId:current.id,language:$('#language-select').value,learnerMessage:message,code:codeReview?$('#code-editor').value:'',learnerSession:mentorSummary()})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'AI Coach is unavailable.');
    pending.querySelector('strong').textContent='Nova · '+stage;
    pending.querySelector('p').textContent=data.hint;
  }catch(error){const signInNeeded=error.message==='Sign in is required.';pending.querySelector('strong').textContent=signInNeeded?'Sign in to use Nova':'AI Coach setup needed';pending.querySelector('p').textContent=signInNeeded?'Nova uses your secure OG account so coaching and learning context stay private.':error.message==='AI Coach is not configured yet.'?'Add GEMINI_API_KEY to the server environment to enable coaching.':error.message;}
},true);

const mentorState={startedAt:Date.now(),activeSeconds:0,problemStartedAt:null,topicVisits:{},hintStages:{},breakShown:false};
function mentorEnabled(){try{return localStorage.getItem('og:mentor-consent')==='true'}catch{return false}}
function mentorSummary(){
  if(!mentorEnabled())return null;
  return {activeMinutes:Math.round(mentorState.activeSeconds/60),currentProblemMinutes:mentorState.problemStartedAt?Math.round((Date.now()-mentorState.problemStartedAt)/60000):0,topicVisits:mentorState.topicVisits,hintStages:mentorState.hintStages,scope:'current OG session only'};
}
function showBreakPrompt(){
  if(mentorState.breakShown||!mentorEnabled())return;mentorState.breakShown=true;
  const card=document.createElement('aside');card.className='mentor-break';card.setAttribute('role','dialog');
  card.innerHTML="<strong>You've been focused for a while.</strong><p>Take a short stretch, drink water, or look away from the screen for two minutes. Your draft is kept locally.</p><div><button class=\"secondary\" type=\"button\">Keep going</button><button class=\"primary\" type=\"button\">Start a 2-min break</button></div>";
  card.querySelector('.secondary').onclick=()=>card.remove();card.querySelector('.primary').onclick=()=>{card.querySelector('p').textContent='Break started. Come back when you feel ready.';setTimeout(()=>{card.remove();mentorState.breakShown=false},120000)};document.body.append(card);
}
setInterval(()=>{if(document.visibilityState==='visible'&&document.hasFocus()){mentorState.activeSeconds+=60;if(mentorState.activeSeconds>=2700)showBreakPrompt()}},60000);
$('#mentor-consent').checked=mentorEnabled();
$('#mentor-consent').addEventListener('change',(event)=>{try{localStorage.setItem('og:mentor-consent',String(event.target.checked))}catch{}toast(event.target.checked?'Personal mentor insights are enabled for this browser.':'Personal mentor insights are paused.');});
document.addEventListener('click',(event)=>{const problemButton=event.target.closest('[data-open-problem]');if(problemButton){setTimeout(()=>{mentorState.problemStartedAt=Date.now();mentorState.topicVisits[current.topic]=(mentorState.topicVisits[current.topic]||0)+1},0)}const stage=event.target.closest('.stage');if(stage){mentorState.hintStages[stage.dataset.stage]=(mentorState.hintStages[stage.dataset.stage]||0)+1}});
function authorizationHeaders(){return {}}
let turnstileWidgetId=null;
function resetTurnstile(message='For your security, complete a fresh verification before your next account action.'){
  const help=$('#captcha-help'),token=$('#captcha-token');
  if(!help||!token)return;
  token.value='';
  if(window.turnstile&&turnstileWidgetId!==null)window.turnstile.reset(turnstileWidgetId);
  help.textContent=message;
}
async function initialiseTurnstile(){
  const help=$('#captcha-help'),token=$('#captcha-token'),host=$('#turnstile-widget');
  try{
    const response=await fetch('/api/public-config');const config=await response.json();if(!response.ok||!config.turnstileSiteKey)throw new Error('Bot protection is not configured.');
    if(!window.turnstile){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Secure verification could not load.'));document.head.append(script)})}
    turnstileWidgetId=window.turnstile.render(host,{sitekey:config.turnstileSiteKey,callback:value=>{token.value=value;help.textContent='Verification complete. Choose one account action below.'},'expired-callback':()=>{token.value='';help.textContent='Verification expired. Please complete it again.'},'error-callback':()=>{token.value='';help.textContent='Verification could not complete. Please retry.'}});
    help.textContent='Complete the secure verification to continue.';
  }catch(error){help.textContent=error.message;}
}
function displayProfile(profile){
  const signedIn=Boolean(serverIdentity);$('#auth-form').hidden=signedIn;$('#profile-form').hidden=!signedIn;$('#sign-out').hidden=!signedIn;
  const sidebarName=$('#sidebar-learner-name'),sidebarAvatar=$('#sidebar-avatar'),sidebarSync=$('#sidebar-sync-status'),sidebarProfile=$('#sidebar-profile-status');
  if(!signedIn){sidebarName.textContent='Guest learner';sidebarAvatar.textContent='?';sidebarSync.textContent='Sign in to save progress';sidebarProfile.textContent='Profile & preferences';$('#profile-heading').textContent='Welcome, learner';$('#profile-summary').textContent='Sign in to securely save eligible learning activity to your profile.';return}
  const name=profile?.display_name||'Learner';sidebarName.textContent=name;sidebarAvatar.textContent=name.slice(0,1).toUpperCase();sidebarSync.textContent='Your account is connected';sidebarProfile.textContent='Profile & preferences';$('#profile-heading').textContent='Welcome, '+name;
  $('#profile-summary').textContent='Your account is connected. Only verified learning activity will sync to your profile.';
  $('#profile-name').value=profile?.display_name||'';$('#profile-role').value=profile?.target_role||'';
  [...$('#profile-languages').options].forEach(option=>option.selected=(profile?.preferred_languages||[]).includes(option.value));
  $('#mentor-consent').checked=Boolean(profile?.mentor_insights_consent);
  $('#workspace-status').textContent=window.ogJudgeEnabled?'Authenticated · judge connected':'Authenticated · judge not configured';
  $('#submit-code').textContent=window.ogJudgeEnabled?'Submit for verification':'Judge setup required';
}
function fromCatalogApi(entry){
  const version=entry.versions?.[0]||{};const templates={};(version.templates||[]).forEach(item=>templates[item.language]=item.source);
  const first=version.examples?.[0];return {...entry,statement:version.statement||'',constraints:Array.isArray(version.constraints)?version.constraints:[],example:first?`Input: ${first.input_text}\nOutput: ${first.output_text}${first.explanation?`\n\n${first.explanation}`:''}`:'',templates,status:'Not started'};
}
async function loadDatabaseCatalog(){
  const response=await fetch('/api/catalog',{headers:authorizationHeaders()});if(!response.ok)throw new Error('Catalog data is unavailable.');
  const data=await response.json();if(!Array.isArray(data.problems))throw new Error('Catalog data is unavailable.');
  problems=data.problems.map(fromCatalogApi);current=problems.find(item=>item.id===current?.id)||problems[0]||null;renderRecommended();renderCatalog();
}
async function syncVerifiedIdentity(){try{
  try{await loadDatabaseCatalog()}catch{/* Offline/static catalog remains usable until the public service is configured. */}
  let response=await fetch('/api/me',{headers:authorizationHeaders()});
  if(response.status===401){const refresh=await fetch('/api/auth/refresh',{method:'POST'});if(refresh.ok)response=await fetch('/api/me',{headers:authorizationHeaders()});}
  if(!response.ok){localStorage.removeItem('og:access-token');displayProfile(null);return}
  const data=await response.json();serverIdentity=data.user;window.ogJudgeEnabled=Boolean(data.judge?.enabled);$$('[data-admin-only]').forEach(node=>node.hidden=!serverIdentity.isAdmin);displayProfile(data.profile);await loadDatabaseCatalog();
}catch(error){displayProfile(null);}}
$('#auth-form').addEventListener('submit',async(event)=>{event.preventDefault();const button=$('#auth-form button[type="submit"]');let usedVerification=false;button.disabled=true;try{
  if(!$('#captcha-token').value)throw new Error('Complete bot verification before signing in.');usedVerification=true;const response=await fetch('/api/auth/sign-in',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('#auth-email').value,password:$('#auth-password').value,captchaToken:$('#captcha-token').value})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Sign-in failed.');if(data.requiresEmailConfirmation)throw new Error('Check your email to confirm your account before signing in.');toast('Signed in securely.');await syncVerifiedIdentity();
}catch(error){toast(error.message,'error')}finally{button.disabled=false;if(usedVerification)resetTurnstile()}});
$('#sign-up').addEventListener('click',async()=>{const button=$('#sign-up');const email=$('#auth-email').value,password=$('#auth-password').value,captchaToken=$('#captcha-token').value;let usedVerification=false;button.disabled=true;try{if(!captchaToken)throw new Error('Complete bot verification before creating an account.');usedVerification=true;const response=await fetch('/api/auth/sign-up',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,captchaToken})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Account creation failed.');if(!data.requiresEmailConfirmation)await syncVerifiedIdentity();toast(data.requiresEmailConfirmation?'Check your email to confirm your account, then sign in.':'Account created securely.')}catch(error){toast(error.message,'error')}finally{button.disabled=false;if(usedVerification)resetTurnstile()}});
$('#sign-out').addEventListener('click',async()=>{try{const response=await fetch('/api/auth/sign-out',{method:'POST'});const data=await response.json();if(!response.ok)throw new Error(data.error||'Sign out could not be completed.');localStorage.removeItem('og:access-token');serverIdentity=null;window.ogJudgeEnabled=false;displayProfile(null);toast('Signed out securely. Local drafts remain on this device.')}catch(error){toast(error.message,'error')}});
$('#profile-form').addEventListener('submit',async(event)=>{event.preventDefault();try{const preferredLanguages=[...$('#profile-languages').selectedOptions].map(option=>option.value);const response=await fetch('/api/profile',{method:'PATCH',headers:{'Content-Type':'application/json',...authorizationHeaders()},body:JSON.stringify({displayName:$('#profile-name').value,targetRole:$('#profile-role').value,preferredLanguages,mentorInsightsConsent:$('#mentor-consent').checked})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Profile could not be saved.');displayProfile(data.profile);toast('Profile saved securely.')}catch(error){toast(error.message,'error')}});
function mountRecoveryFlow(){
  const actions=$('#sign-up').parentElement;
  const google=document.createElement('button');google.id='google-sign-in';google.type='button';google.className='text-btn';google.textContent='Continue with Google';google.setAttribute('aria-label','Continue with Google');google.addEventListener('click',()=>{window.location.assign('/api/auth/google')});actions.insertBefore(google,$('#sign-up'));
  for(const [id,label,endpoint] of [['password-reset','Reset password','/api/auth/password-reset'],['resend-confirmation','Resend confirmation','/api/auth/resend-confirmation']]){const button=document.createElement('button');button.id=id;button.type='button';button.className='text-btn';button.textContent=label;button.addEventListener('click',async()=>{let used=false;button.disabled=true;try{const captchaToken=$('#captcha-token').value;if(!captchaToken)throw new Error('Complete bot verification before requesting an email.');used=true;const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('#auth-email').value,captchaToken})});const data=await response.json();if(!response.ok)throw new Error(data.error||'The request could not be completed.');toast('If this account needs attention, check its email for the next step.');}catch(error){toast(error.message,'error')}finally{button.disabled=false;if(used)resetTurnstile()}});actions.append(button)}
  const reset=document.createElement('section');reset.id='reset-password';reset.className='view legal-view';reset.innerHTML='<section class="panel"><p class="eyebrow">ACCOUNT RECOVERY</p><h2>Choose a new password</h2><p class="muted">Use at least 8 characters. This recovery session is valid only from the email link you opened.</p><form id="password-update-form" class="account-form"><label>New password<input id="new-password" type="password" autocomplete="new-password" minlength="8" required /></label><label>Confirm new password<input id="confirm-password" type="password" autocomplete="new-password" minlength="8" required /></label><button class="primary" type="submit">Update password</button></form></section>';
  document.querySelector('main').insertBefore(reset,document.querySelector('.site-footer'));
  $('#password-update-form').addEventListener('submit',async(event)=>{event.preventDefault();const password=$('#new-password').value;if(password!==$('#confirm-password').value){toast('The new passwords do not match.','error');return}try{const response=await fetch('/api/auth/password-update',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Password update could not be completed.');$('#new-password').value='';$('#confirm-password').value='';sessionStorage.removeItem('og:recovery-password');await syncVerifiedIdentity();switchView('profile');toast('Password updated securely.')}catch(error){toast(error.message||'Password update could not be completed.','error')}});
}
function showRecoveryPasswordForm(){switchView('reset-password',{record:false});$('#page-title').textContent='Reset password';document.title='Reset password | OG — Optimal Guide'}
async function acceptRecoveryLink(){const fragment=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);const type=fragment.get('type')||query.get('type');if(type!=='recovery')return false;const tokenHash=fragment.get('token_hash')||query.get('token_hash');const accessToken=fragment.get('access_token')||query.get('access_token'),refreshToken=fragment.get('refresh_token')||query.get('refresh_token');if(!tokenHash&&(!accessToken||!refreshToken))return false;try{const endpoint=tokenHash?'/api/auth/recovery-verify':'/api/auth/recovery-session';const body=tokenHash?{tokenHash}:{accessToken,refreshToken};const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw new Error(data.error||'Recovery link was not accepted.');sessionStorage.setItem('og:recovery-password','1');window.history.replaceState(null,'','/#reset-password');showRecoveryPasswordForm();void syncVerifiedIdentity();toast('Recovery session verified. Choose a new password.');return true}catch(error){window.history.replaceState(null,'','/#profile');sessionStorage.removeItem('og:recovery-password');switchView('profile',{record:false});toast(error.message,'error');return false}}
function consumeGoogleSignInNotice(){const [view,query='']=location.hash.slice(1).split('?');const outcome=new URLSearchParams(query).get('auth');if(!outcome)return;window.history.replaceState(null,'',`/#${view||'profile'}`);switchView('profile',{record:false});toast(outcome==='google'?'Google sign-in connected.':'Google sign-in could not be completed. Please try again.',outcome==='google'?'success':'error')}
async function initialiseAccountExperience(){initialiseTurnstile();mountRecoveryFlow();consumeGoogleSignInNotice();const requestedRecoveryView=location.hash==='#reset-password';const recovered=await acceptRecoveryLink();if(!recovered)await syncVerifiedIdentity();if(!recovered&&(requestedRecoveryView||sessionStorage.getItem('og:recovery-password')==='1')&&serverIdentity)showRecoveryPasswordForm()}
initialiseAccountExperience();
