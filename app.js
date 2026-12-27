const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='familyQuizData_v1';
let db=load(), currentId=db.members[0]?.id||'m1', queue=[], qi=0, activeQuestion=null, lastResult=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{members:[{id:'m1',name:'家庭成员1'}],questions:[],records:[]}}catch(e){return {members:[{id:'m1',name:'家庭成员1'}],questions:[],records:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));renderAll()}
function id(){return 'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function tab(name){$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));$$('.panel').forEach(x=>x.classList.toggle('active',x.id===name));if(name==='practice')renderQuiz();if(name==='bank')renderBank();if(name==='wrong')renderWrong();if(name==='stats')renderStats()}
$$('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));$$('[data-goto]').forEach(b=>b.onclick=()=>tab(b.dataset.goto));
$('#memberSelect').onchange=e=>{currentId=e.target.value;renderAll()};
$('#addMember').onclick=()=>{let n=prompt('请输入家庭成员称呼：');if(n&&n.trim()){db.members.push({id:id(),name:n.trim()});currentId=db.members.at(-1).id;save();toast('已添加成员')}};
function renderMembers(){let s=$('#memberSelect');s.innerHTML=db.members.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('');s.value=currentId}
function renderAll(){renderMembers();$('#questionCount').textContent=db.questions.length+' 道题';renderQuiz();renderBank();renderWrong();renderStats()}
function typeOf(q){return q.type||'单选题'}
function isSubjective(q){return ['简答题','主观题'].includes(typeOf(q))}
function parseOptions(q){if(Array.isArray(q.options))return q.options;return ['A','B','C','D','E','F'].map(k=>q[k]||q['选项'+k]).filter(Boolean).map((v,i)=>({key:'ABCDEF'[i],text:v}))}
function normalize(raw){let type=raw.type||raw['题型']||'单选题', title=raw.title||raw.question||raw['题目']||raw['题干']||'';if(!title)return null;
 let opts=raw.options||['A','B','C','D','E','F'].map(k=>raw[k]||raw['选项'+k]).filter(Boolean);
 if(typeof opts==='string')opts=opts.split(/\n|;/).map((v,i)=>({key:'ABCDEF'[i],text:v.replace(/^[A-F][.、:：]\s*/, '')}));
 if(Array.isArray(opts)&&opts.length&&typeof opts[0]==='string')opts=opts.map((v,i)=>({key:'ABCDEF'[i],text:v}));
 return {id:id(),type:String(type),title:String(title),options:opts||[],answer:String(raw.answer||raw['答案']||''),explain:String(raw.explain||raw['解析']||''),topic:String(raw.topic||raw['知识点']||'')}}
function renderQuiz(){let area=$('#quizArea');let type=$('#typeFilter').value,scope=$('#scopeFilter').value;let wrongIds=new Set(db.records.filter(r=>r.memberId===currentId&&!r.correct).map(r=>r.questionId));
 let qs=db.questions.filter(q=>(type==='all'||q.type===type)&&(scope==='all'||wrongIds.has(q.id)));
 if(!qs.length){area.className='empty';area.innerHTML='<div class="emptyicon">✎</div><b>没有符合条件的题目</b><p>请导入题目，或调整筛选条件。</p><button class="primary" data-goto="backup">导入题目</button>';area.querySelector('[data-goto]')?.addEventListener('click',()=>tab('backup'));return}
 area.className='';if(!activeQuestion||!qs.some(q=>q.id===activeQuestion.id)){queue=qs;qi=0;activeQuestion=queue[0];lastResult=null}
 let q=activeQuestion, opts=parseOptions(q);
 area.innerHTML=`<div class="question"><div class="qmeta"><span class="pill">${esc(q.type)}</span><span>${queue.length?qi+1:1} / ${queue.length}</span>${q.topic?`<span>· ${esc(q.topic)}</span>`:''}</div><h2>${esc(q.title)}</h2><div id="answerOptions">${isSubjective(q)?`<textarea id="answerText" placeholder="在这里输入你的答案…"></textarea>`:opts.map(o=>`<label class="choice"><input type="${q.type==='多选题'?'checkbox':'radio'}" name="answer" value="${esc(o.key||'')}"><span><b>${esc(o.key||'')}</b>　${esc(o.text||'')}</span></label>`).join('')}</div><div class="actions"><button class="primary" id="submitAnswer">提交答案</button><button class="secondary" id="nextQuestion">下一题</button></div><div id="answerResult"></div></div>`;
 $('#submitAnswer').onclick=()=>submit(q);$('#nextQuestion').onclick=()=>{qi=(qi+1)%queue.length;activeQuestion=queue[qi];lastResult=null;renderQuiz()};
}
$('#typeFilter').onchange=()=>{activeQuestion=null;renderQuiz()};$('#scopeFilter').onchange=()=>{activeQuestion=null;renderQuiz()};
function submit(q){let answer=isSubjective(q)?$('#answerText').value.trim():$$('#answerOptions input:checked').map(x=>x.value).sort().join('');if(!answer){toast('请先作答');return}
 if(isSubjective(q)){let rec={id:id(),memberId:currentId,questionId:q.id,answer,correct:null,score:null,date:new Date().toISOString()};db.records.push(rec);save();$('#answerResult').innerHTML=`<div class="result">已提交主观题答案。请由家长核对参考答案并人工评分。<p><b>参考答案：</b>${esc(q.answer||'暂未设置')}</p><label>人工评分（0–100）</label><input id="manualScore" type="number" min="0" max="100" value="0" style="width:90px;padding:8px;border:1px solid #ccd4e2;border-radius:8px"><button class="small" id="saveScore">保存评分</button></div>`;$('#saveScore').onclick=()=>{let r=db.records.at(-1);r.score=Math.max(0,Math.min(100,Number($('#manualScore').value)||0));r.correct=r.score>=60;save();toast('评分已保存')};return}
 let expected=q.answer.toUpperCase().replace(/[\s,，、]/g,'').split('').sort().join(''), got=answer.toUpperCase().replace(/[\s,，、]/g,'').split('').sort().join(''), correct=!!expected&&got===expected;
 db.records.push({id:id(),memberId:currentId,questionId:q.id,answer,correct,score:correct?100:0,date:new Date().toISOString()});save();
 $('#answerResult').innerHTML=`<div class="result ${correct?'good':'bad'}"><b>${correct?'回答正确 ✓':'回答错误 ✕'}</b><p>你的答案：${esc(answer)}　正确答案：${esc(q.answer||'未设置')}</p>${q.explain?`<p>解析：${esc(q.explain)}</p>`:''}</div>`;
}
function renderBank(){let term=$('#bankSearch').value?.toLowerCase()||'';let list=db.questions.filter(q=>(q.title+' '+q.topic).toLowerCase().includes(term));$('#bankList').innerHTML=list.length?list.map(q=>`<div class="listitem"><div><b>${esc(q.title)}</b><small>${esc(q.type)} · ${esc(q.topic||'未分类')}</small></div><button class="small danger" data-del="${q.id}">删除</button></div>`).join(''):'<div class="empty">题库暂无题目</div>';$$('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('确定删除这道题？')){db.questions=db.questions.filter(q=>q.id!==b.dataset.del);save()}})}
$('#bankSearch').oninput=renderBank;
function renderWrong(){let wrong=new Set(db.records.filter(r=>r.memberId===currentId&&!r.correct).map(r=>r.questionId));let qs=db.questions.filter(q=>wrong.has(q.id));$('#wrongCount').textContent=qs.length+' 道';$('#wrongList').innerHTML=qs.length?qs.map(q=>`<div class="listitem"><div><b>${esc(q.title)}</b><small>${esc(q.type)} · ${esc(q.answer?'答案：'+q.answer:'未设置答案')}</small></div><button class="small" data-practice="${q.id}">去练习</button></div>`).join(''):'<div class="empty">太棒了！当前还没有错题。</div>';$$('[data-practice]').forEach(b=>b.onclick=()=>{activeQuestion=db.questions.find(q=>q.id===b.dataset.practice);queue=[activeQuestion];qi=0;tab('practice')})}
function renderStats(){let rs=db.records.filter(r=>r.memberId===currentId), graded=rs.filter(r=>r.correct!==null), good=graded.filter(r=>r.correct).length, wrong=new Set(rs.filter(r=>r.correct===false).map(r=>r.questionId));$('#attempts').textContent=rs.length;$('#accuracy').textContent=graded.length?Math.round(good/graded.length*100)+'%':'—';$('#wrongStat').textContent=wrong.size;$('#recent').innerHTML=rs.length?rs.slice(-5).reverse().map(r=>{let q=db.questions.find(q=>q.id===r.questionId);return `<p>${q?esc(q.title):'已删除题目'} <span class="muted">· ${r.correct===null?'待评分':r.correct?'正确':'错误'} · ${new Date(r.date).toLocaleDateString()}</span></p>`}).join(''):'还没有答题记录。'}
function download(name,data,type='application/json'){let blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('#exportAll').onclick=()=>download('家庭刷题完整备份_'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({...db,kind:'family-backup',backupVersion:1,exportedAt:new Date().toISOString()},null,2));
$('#exportBank').onclick=()=>download('家庭共享题库_'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({kind:'question-bank',questions:db.questions},null,2));
$('#exportRecords').onclick=()=>download('答题记录_'+(db.members.find(m=>m.id===currentId)?.name||'成员')+'.json',JSON.stringify({kind:'member-records',member:db.members.find(m=>m.id===currentId),records:db.records.filter(r=>r.memberId===currentId)},null,2));
function parseCSV(txt){let rows=[],row=[],cell='',q=false;for(let i=0;i<txt.length;i++){let c=txt[i];if(c==='"'&&txt[i+1]==='"'&&q){cell+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.some(x=>x.trim()))rows.push(row);let headers=rows.shift()||[];return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h.trim(),r[i]||''])))}
function wordToRows(text){let paras=text.split(/\n+/).map(s=>s.trim()).filter(Boolean),out=[],cur={};function flush(){if(cur['题目'])out.push(cur);cur={}};for(let p of paras){let m=p.match(/^(题型|题目|题干|答案|解析|知识点|选项[A-F]|[A-F])[：:.\s、]+(.*)$/);if(m){let k=m[1],v=m[2];if(k==='题型'&&cur['题目'])flush();if(k.length===1&&'ABCDEF'.includes(k))k='选项'+k;cur[k]=v}else if(!cur['题目'])cur['题目']=p;else cur['题目']+=' '+p}flush();return out}
$('#importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;let status=$('#importStatus');try{let ext=f.name.split('.').pop().toLowerCase(),rows=[];
 if(ext==='json'){let obj=JSON.parse(await f.text());if(obj.questions){let normalized=obj.questions.map(normalize).filter(Boolean);db.questions.push(...normalized);if(obj.kind==='family-backup'||obj.members){if(confirm('检测到完整备份。是否同时恢复其中的家庭成员和答题记录？这会追加记录，不会覆盖现有数据。')){db.members.push(...(obj.members||[]).filter(m=>!db.members.some(x=>x.id===m.id)));db.records.push(...(obj.records||[]))}}save();status.textContent=`成功导入 ${normalized.length} 道题目。`;toast('导入完成');return}if(obj.records){db.records.push(...obj.records);save();status.textContent='已追加答题记录';return}throw Error('JSON 文件中没有识别到题目或记录')}
 if(ext==='csv')rows=parseCSV(await f.text());
 else if(ext==='xlsx'){if(!window.XLSX)throw Error('Excel 解析组件加载失败，请联网后重试');let wb=XLSX.read(await f.arrayBuffer(),{type:'array'});rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''})}
 else if(ext==='docx'){if(!window.mammoth)throw Error('Word 解析组件加载失败，请联网后重试');let res=await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});rows=wordToRows(res.value)}
 else throw Error('暂不支持此文件类型');
 let qs=rows.map(normalize).filter(Boolean);if(!qs.length)throw Error('没有识别到题目，请检查模板格式');db.questions.push(...qs);save();status.textContent=`成功导入 ${qs.length} 道题目。`;toast('导入完成');
 }catch(err){status.textContent='导入失败：'+err.message;toast('导入失败，请检查文件格式')}e.target.value=''};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
$('#installHint').onclick=()=>alert('在 Safari 打开此网页后，点“分享”图标，再选择“添加到主屏幕”。如果看不到该选项，请向下滚动分享菜单。');
renderAll();