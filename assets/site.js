'use strict';
const $ = s=>document.querySelector(s);
const esc = (value='')=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getPref=()=>{try{return localStorage.getItem('ws-academic-language')}catch{return null}};
let language = (getPref()==='zh'||new URLSearchParams(location.search).get('lang')==='zh')?'zh':'en';
let activeTopic='all', activeYear='all', query='', sortMode='year', pageIndex=0, sourceFilter='any';
const pageSize=15;
const libraryTopics=[...topics,{id:'vision',en:'Computer Vision',zh:'视觉感知与图像'},{id:'medical',en:'Medical AI & VR',zh:'医学人工智能与VR'},{id:'other',en:'Other',zh:'其他研究'}];
const topicMap=Object.fromEntries(libraryTopics.map(t=>[t.id,t]));
const byId=id=>publications.find(p=>p.id===id);
const tr=(en,zh)=>language==='zh'?zh:en;
const titleAndDesc=(titleEn,titleZh,descEn,descZh,link='')=>'<div class="section-header"><div><h2>'+esc(tr(titleEn,titleZh))+'</h2><p>'+esc(tr(descEn,descZh))+'</p></div>'+link+'</div>';
const label=(native,zh)=>esc(tr(native,zh));
function anchor(url,caption,kind='secondary'){
 return '<a class="button '+kind+'" href="'+esc(url)+'" '+(url.startsWith('mailto:')?'':'target="_blank" rel="noopener noreferrer"')+'>'+esc(caption)+'</a>';
}
function link(url,caption){
 if(!url)return esc(caption);
 return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(caption)+'</a>';
}
function authors(s){return esc(s).replace(/Wenfeng Song/g,'<strong class="author-highlight">Wenfeng Song</strong>')}
function articleLinks(p,full=false){return '<div class="article-links">'+(p.paper?link(p.paper,tr('Paper','论文')):'')+(p.project?link(p.project,tr('Project','项目主页')):'')+(p.code?link(p.code,tr('Code','代码')):'')+(p.news?link(p.news,tr('News','学校新闻')):'')+(full&&p.metadataSourceUrl?link(p.metadataSourceUrl,tr('Record','题录来源')):'')+(full?link('https://scholar.google.com/scholar?q='+encodeURIComponent(p.title),tr('Scholar search','Scholar 检索')):'')+'</div>';}
function pills(p,includeYear=true){let status={online:tr('Online','在线发表'),preprint:tr('Preprint','预印本'),correction:tr('Correction','更正'),user_imported:tr('Owner import','作者导入')}[p.status];return '<span class="pill">'+esc(p.venue||tr('Venue pending','期刊/会议待补'))+'</span>'+(includeYear?'<span class="pill year">'+esc(p.year||'—')+'</span>':'')+(status?'<span class="pill online">'+esc(status)+'</span>':'');}
function paperDesc(p){return (language==='zh'?p.descZh:p.descEn)||p.descEn||''}
function citationBadges(p){let sources=p.citationData||{},items=Object.entries(sources).map(([k,v])=>{let name=k==='scholar'?'Google Scholar':k==='openalex'?'OpenAlex':(v.source||tr('Other source','其他来源'));let labelText=name+' · '+v.count.toLocaleString()+' '+tr('citations','次引用');let tip=(v.asOf||'')+(v.note?' | '+v.note:'');return v.url?'<a class="citation-badge '+k+'" href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(tip)+'">'+esc(labelText)+'</a>':'<span class="citation-badge '+k+'" title="'+esc(tip)+'">'+esc(labelText)+'</span>'});return '<div class="citation-row">'+(items.length?items.join(''):'<span class="citation-missing">'+label('Citation data unavailable','引用数据暂缺')+'</span>')+'</div>'}
function figureButton(p){return p.image?'<button type="button" class="pub-thumb figure-button" data-figure="'+esc(p.id)+'" aria-label="'+label('View original figure','查看论文原图')+'"><img src="'+esc(p.image)+'" alt="'+esc(p.title)+'" loading="lazy"><span class="figure-open">'+label('View original','查看原图')+'</span></button>':'<div class="pub-text-marker"><span>'+label('Original figure not archived','原图待补')+'</span><small>'+esc(p.venue||'')+'</small></div>'}
function openFigure(id){const p=byId(id);if(!p||!p.image)return;const d=$('#figureDialog');d.innerHTML='<div class="lightbox-content"><div class="lightbox-head"><div><h2>'+esc(p.title)+'</h2><p>'+esc(p.imageCaption||tr('Original paper figure','论文原图'))+'</p></div><button type="button" class="lightbox-close" aria-label="'+label('Close','关闭')+'">×</button></div><img src="'+esc(p.image)+'" alt="'+esc(p.title)+'"><p class="lightbox-source">'+(p.imageSource?link(p.imageSource,tr('Original source','原图来源')):'')+' '+esc(tr('Original paper figure. Rights remain with the authors and publishers.','论文原图，版权归原作者及出版方所有。'))+'</p></div>';d.showModal()}
function navigation(){
 const items=[['home','Home','首页'],['research','Research','研究方向'],['publications','Publications','论文成果'],['news','News','学术动态'],['funding','Funding & Honors','项目与荣誉'],['contact','Contact','联系方式']];
 $('#mainNav').innerHTML=items.map(([id,en,zh])=>'<a href="#'+id+'">'+label(en,zh)+'</a>').join('');
 $('#languageToggle').textContent=tr('中文','EN');
 document.documentElement.lang=language==='zh'?'zh-CN':'en';
 document.title=tr('Wenfeng Song 宋文凤 | Academic Homepage','宋文凤 Wenfeng Song | 个人学术主页');
}
function hero(){
 return '<section class="hero" id="home"><div class="container hero-inner"><div class="hero-copy"><div class="overline">'+label('Computer Science · BISTU','北京信息科技大学 · 计算机学院')+'</div><h1>'+esc(tr(profile.name,profile.nameZh))+'</h1><span class="name-secondary">'+esc(tr(profile.nameZh,profile.name))+'</span><p class="role">'+esc(tr(profile.title,profile.titleZh))+'</p><p class="affiliation">'+esc(tr(profile.affiliation,profile.affiliationZh))+'</p><h2 class="hero-tagline">'+label('Intelligent digital humans: motion, interaction and the 3D world.','智能数字人：动作生成、情境交互与三维世界。')+'</h2><p class="bio">'+esc(profile.biography[language])+'</p><div class="actions">'+anchor(profile.scholar,'Google Scholar','')+anchor(profile.github,'GitHub')+anchor(profile.orcid,'ORCID')+anchor(profile.cv,tr('Academic CV','导师简介'))+anchor('mailto:'+profile.email,tr('Email','联系邮箱'))+'</div></div><figure class="photo-card"><div class="photo-frame"><img src="assets/images/profile.png" alt="'+label('Portrait of Wenfeng Song','宋文凤个人照片')+'" width="512" height="512"></div><figcaption class="photo-caption"><span>'+label('Beijing, China','中国 · 北京')+'</span>'+link(profile.original,tr('Original homepage','原学术主页'))+'</figcaption></figure></div></section>'+
 '<div class="metric-band"><div class="container"><div class="metrics"><div class="metric"><b>'+publicationMeta.recordCount+'</b><span>'+label('Reviewed publication records','已整理学术成果')+'</span></div><div class="metric"><b>'+publicationMeta.openalexCitationSum.toLocaleString()+'</b><span>'+label('OpenAlex citations · ','OpenAlex 引用合计 · ')+publicationMeta.openalexCoverage+label(' works',' 篇')+'</span></div><div class="metric"><b>'+publicationMeta.figureCount+'</b><span>'+label('Original figures archived','已收录论文原图')+'</span></div></div><p class="metric-note">'+label('Bibliography snapshot: ','题录快照：')+esc(publicationMeta.snapshotDate||'—')+' · '+label('OpenAlex citations are not Google Scholar citations.','OpenAlex 引用统计并非 Google Scholar 引用统计。')+'</p></div></div>';
}
function research(){
 return '<section class="section" id="research"><div class="container">'+titleAndDesc('Research Interests','研究方向','Exploring generative intelligence for human motion, 3D digital humans and interactive virtual worlds.','面向人体动作、三维数字人与交互虚拟世界的生成式智能。')+'<div class="research-grid">'+topics.map(t=>'<article class="research-card" style="--accent:'+t.color+'"><div class="research-icon">'+esc(tr(t.en.split(' ')[0].toUpperCase(),({motion:'动作',avatar:'数字人',scene:'三维场景',embodied:'交叉应用'})[t.id]))+'</div><h3>'+esc(tr(t.en,t.zh))+'</h3><p>'+esc(tr(t.descEn,t.descZh))+'</p><button type="button" data-topic-link="'+t.id+'">'+label('Related publications','相关论文')+'</button></article>').join('')+'</div></div></section>';
}
function spotlight(){
 const p=byId('flexmotion');
 const ids=['hoi-plus','dynavatar','fcmd','maskscene','hf-human'];
 return '<section class="section bg" id="spotlight"><div class="container">'+titleAndDesc('Latest Research','最新科研成果','Recent peer-reviewed and online publications in TPAMI and TVCG.','TPAMI、TVCG 等期刊的近期正式发表及在线发表成果。','<a class="section-link" href="#publications">'+label('Explore publications','浏览论文库')+'</a>')+'<div class="spotlight-grid"><article class="spotlight-main"><div class="spotlight-img"><img src="'+p.image+'" alt="'+label('Original framework of Flexible Motion Stylization','Flexible Motion Stylization 论文原始方法框架')+'" loading="lazy"></div><div class="spotlight-content"><div class="feature-head">'+pills(p)+'</div><h3>'+esc(p.title)+'</h3><div class="authors">'+authors(p.authors)+'</div><p>'+esc(paperDesc(p))+'</p>'+articleLinks(p)+'</div></article><div class="spotlight-list">'+ids.map(id=>{const p=byId(id);return '<article class="spotlight-row"><span class="venue-tag">'+esc(p.venue)+'</span><div class="details"><h3>'+link(p.paper,p.title)+'</h3><p>'+esc(paperDesc(p))+(p.status==='online'?' <span class="pill online">'+label('Online','在线发表')+'</span>':'')+'</p></div></article>'}).join('')+'</div></div></div></section>';
}
function selected(){
 const ids=['hoianimator','mcml-dm','ctrlavatar','talkingstyle','dkg','finestyle'];
 return '<section class="section" id="selected"><div class="container">'+titleAndDesc('Selected Research Projects','代表性科研工作','Original paper figures with links to publications, project pages and code.','以论文原图展示代表性研究，并链接原文、项目主页与代码。','<a class="section-link" href="#publications">'+label('Full selected list','查看全部精选成果')+'</a>')+'<div class="featured-grid">'+ids.map(id=>{const p=byId(id);return '<article class="feature-card"><figure class="feature-figure"><img src="'+p.image+'" alt="'+esc(p.title)+' — '+label('original paper figure','论文原图')+'" loading="lazy"></figure><div class="feature-body"><div class="feature-head">'+pills(p)+'</div><h3>'+link(p.paper,p.title)+'</h3><p>'+esc(paperDesc(p))+'</p>'+articleLinks(p)+'</div></article>'}).join('')+'</div><p class="section-notice">'+label('Figures are original illustrations from the author’s previous homepage and the linked research materials.','图示来源于作者原学术主页及对应论文研究材料，非示意重绘。')+'</p></div></section>';
}
function publicationSection(){
 let tabs=[{id:'all',en:'All topics',zh:'全部方向'},...libraryTopics.filter(t=>publications.some(p=>p.topic===t.id))];
 const years=[...new Set(publications.map(p=>p.year).filter(Boolean))].sort((a,b)=>b-a);
 const status=publicationMeta.scholarExact?tr('Owner-supplied Scholar export imported','已导入作者提供的完整 Scholar 题录'):tr('Scholar full export not yet imported','尚未导入 Google Scholar 完整导出');
 const snapshot='<div class="bibliography-status"><div class="biblio-kpis"><div><b>'+publicationMeta.recordCount+'</b><span>'+label('Records','公开核验题录')+'</span></div><div><b>'+publicationMeta.openalexCoverage+'/'+publicationMeta.recordCount+'</b><span>'+label('OpenAlex citation coverage','OpenAlex 引用覆盖')+'</span></div><div><b>'+publicationMeta.figureCount+'</b><span>'+label('Original figures','已归档论文原图')+'</span></div><div><b>'+publicationMeta.projectCount+'</b><span>'+label('Project / code links','项目或代码链接')+'</span></div></div><div class="biblio-sources"><p>'+label('Sources: ','题录来源：')+link('https://dblp.org/pid/47/8351.html','DBLP')+' · '+link('https://openalex.org/authors/A5064016745','OpenAlex')+' · '+label('publisher and institutional records.','出版商与机构公开信息。')+'</p><p>'+label('Snapshot: ','快照日期：')+esc(publicationMeta.snapshotDate||'—')+' · '+esc(status)+(publicationMeta.scholarCoverage?' · '+label('Scholar imported citation counts: ','Scholar 导入引用数：')+publicationMeta.scholarCoverage:'')+'</p><p>'+label('OpenAlex citations are a separate source; missing counts are not zero. Weekly sync workflow included; ','OpenAlex 引用独立统计，缺失不代表 0。已配置每周同步流程；')+(publicationMeta.lastSuccessfulSync?label('last successful sync: ','最近成功同步：')+esc(publicationMeta.lastSuccessfulSync):label('not yet run on GitHub.','尚未在 GitHub 运行。'))+'</p></div></div>';
 return '<section class="section bg" id="publications"><div class="container">'+titleAndDesc('Publication Library','完整成果库','Explore research outputs, original figures, official projects and citation records.','按研究方向、年份、标题和引用检索学术成果，查看论文原图与项目。','<a class="section-link" href="'+profile.scholar+'" target="_blank" rel="noopener noreferrer">'+label('Google Scholar profile','Google Scholar 个人主页')+'</a>')+snapshot+'<div class="pub-filter"><div class="filter-topics" id="topicFilters">'+tabs.map(t=>'<button type="button" class="filter-btn '+(activeTopic===t.id?'active':'')+'" data-filter-topic="'+t.id+'">'+esc(tr(t.en,t.zh))+'</button>').join('')+'</div><div class="filter-end"><select class="filter-select" id="yearFilter" aria-label="'+label('Publication year','发表年份')+'"><option value="all">'+label('All years','所有年份')+'</option>'+years.map(y=>'<option value="'+y+'" '+(String(y)===activeYear?'selected':'')+'>'+y+'</option>').join('')+'</select><select class="filter-select" id="sortFilter" aria-label="'+label('Sort papers','论文排序')+'">'+[['year','Newest first','最新发表'],['openalex','OpenAlex citations','OpenAlex 引用降序'],['scholar','Scholar citations','Scholar 引用降序'],['title','Title A–Z','标题 A–Z']].map(([v,en,zh])=>'<option value="'+v+'" '+(sortMode===v?'selected':'')+'>'+label(en,zh)+'</option>').join('')+'</select><select class="filter-select" id="mediaFilter" aria-label="'+label('Filter materials','资料筛选')+'">'+[['any','All records','全部题录'],['figure','Has original figure','含论文原图'],['project','Has project / code','含项目或代码'],['citations','Has citation count','含引用数据']].map(([v,en,zh])=>'<option value="'+v+'" '+(sourceFilter===v?'selected':'')+'>'+label(en,zh)+'</option>').join('')+'</select><label class="search-field"><span class="search-icon">⌕</span><input type="search" id="paperSearch" aria-label="'+label('Search publications','搜索论文')+'" placeholder="'+label('Search title, author, venue…','搜索标题、作者、期刊…')+'" value="'+esc(query)+'"></label></div></div><div id="publicationResults" aria-live="polite"></div></div></section>';
}
function renderPublications(){
 const have=p=>sourceFilter==='any'||(sourceFilter==='figure'&&p.image)||(sourceFilter==='project'&&(p.project||p.code))||(sourceFilter==='citations'&&Object.keys(p.citationData||{}).length);
 let entries=publications.filter(p=>(activeTopic==='all'||p.topic===activeTopic)&&(activeYear==='all'||String(p.year)===activeYear)&&have(p)&&(!query.trim()||[p.title,p.authors,p.venue,p.doi,p.descEn,p.descZh].join(' ').toLowerCase().includes(query.trim().toLowerCase())));
 if(sortMode==='title')entries.sort((a,b)=>a.title.localeCompare(b.title));
 else if(sortMode==='openalex'||sortMode==='scholar')entries.sort((a,b)=>(b.citationData?.[sortMode]?.count??-1)-(a.citationData?.[sortMode]?.count??-1)||b.year-a.year);
 const container=$('#publicationResults');if(!container)return;
 document.querySelectorAll('[data-filter-topic]').forEach(b=>{const selected=b.dataset.filterTopic===activeTopic;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
 const pages=Math.max(1,Math.ceil(entries.length/pageSize));pageIndex=Math.max(0,Math.min(pageIndex,pages-1));
 const begin=pageIndex*pageSize, end=Math.min(entries.length,begin+pageSize);
 const count='<div class="pub-result-count">'+label('Showing ','显示 ')+(entries.length?(begin+1)+'–'+end:'0')+' / '+entries.length+' '+label('matching records','条匹配成果')+' · '+publications.length+' '+label('total','条题录')+'</div>';
 if(!entries.length){container.innerHTML=count+'<div class="empty">'+label('No publications match these filters.','没有符合条件的论文。')+'</div>';return}
 const rows=entries.slice(begin,end).map(p=>{const topic=topicMap[p.topic]||topicMap.other;return '<article class="pub-row">'+figureButton(p)+'<div><div class="pub-meta">'+pills(p,true)+'<span class="pill year">'+esc(tr(topic.en,topic.zh))+'</span></div><h3>'+link(p.paper,p.title)+'</h3><div class="authors">'+authors(p.authors||'')+'</div>'+(p.biblio?'<div class="pub-biblio">'+esc(p.biblio)+'</div>':'')+citationBadges(p)+(paperDesc(p)?'<p class="pub-description">'+esc(paperDesc(p))+'</p>':'')+articleLinks(p,true)+'</div></article>'}).join('');
 const pager=pages>1?'<div class="pagination"><button type="button" data-page="prev" '+(pageIndex===0?'disabled':'')+'>'+label('Previous','上一页')+'</button><span>'+label('Page ','第 ')+(pageIndex+1)+' / '+pages+'</span><button type="button" data-page="next" '+(pageIndex>=pages-1?'disabled':'')+'>'+label('Next','下一页')+'</button></div>':'';
 container.innerHTML=count+'<div class="publication-group">'+rows+'</div>'+pager;
}
function record(r,kind){const name=esc(tr(r.en,r.zh));return '<article class="'+kind+'-card"><span class="record-year">'+esc(tr(r.year||r.date||'',r.year||r.dateZh||r.date||''))+'</span><div class="record-main"><h3>'+ (r.link?link(r.link, name.replace(/&amp;/g,'&')):name)+'</h3><p>'+esc(tr(r.detailEn,r.detailZh))+'</p>'+(r.roleEn?'<span class="role-tag">'+esc(tr(r.roleEn,r.roleZh))+'</span>':'')+'</div></article>'}
function newsAndEducation(){
 return '<section class="section" id="news"><div class="container"><div class="two-cols"><div>'+titleAndDesc('Academic News','学术动态','Research milestones and recent announcements.','近期学术成果及科研进展。')+'<div class="timeline">'+news.map(n=>'<div class="event"><time>'+esc(n.date)+'</time><p>'+(n.link?link(n.link,tr(n.en,n.zh)):esc(tr(n.en,n.zh)))+'</p></div>').join('')+'</div></div><div id="education">'+titleAndDesc('Education & Mentoring','教育经历与人才培养','Academic background and student development.','学术成长与学生科研培养。')+education.map(r=>record(r,'education')).join('')+'<div class="subsection"><h3>'+label('Student Mentoring','人才培养')+'</h3><ul class="mentor-list">'+mentoring[language].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></div></div></div></section>';
}
function funding(){
 return '<section class="section bg" id="funding"><div class="container">'+titleAndDesc('Funding & Honors','科研项目与学术荣誉','Selected research grants, recognition and academic service.','主要科研项目、科技奖励及学术服务。')+'<div class="two-cols"><div><div class="subsection" style="margin-top:0"><h3>'+label('Research Funding','主持科研项目')+'</h3>'+grants.map(r=>record(r,'grant')).join('')+'</div></div><div><div class="subsection" style="margin-top:0"><h3>'+label('Honors & Academic Service','获奖与学术服务')+'</h3>'+honors.map(r=>record(r,'honor')).join('')+'</div><p class="section-notice">'+label('Public funding records are linked where available. The award and service entries are drawn from the personal CV record.','公开立项信息附原始来源；奖励和学术服务条目依据个人简历记录整理。')+'</p></div></div></div></section>';
}
function contact(){
 return '<section class="section" id="contact"><div class="container"><div class="contact-panel"><div><h2>'+label('Contact & Collaboration','联系与科研合作')+'</h2><p>'+label('School of Computer Science, Beijing Information Science & Technology University','北京信息科技大学 · 计算机学院')+'<br>'+esc(profile.email)+'</p></div><div class="contact-actions">'+anchor('mailto:'+profile.email,tr('Email','联系邮箱'),'')+anchor(profile.scholar,'Google Scholar','')+anchor(profile.github,'GitHub','')+'</div></div></div></section>';
}
function footer(){
 $('#siteFooter').className='site-footer';
 $('#siteFooter').innerHTML='<div class="container footer-inner"><span>© 2026 Wenfeng Song · '+label('Academic Homepage','个人学术主页')+'<br>'+label('Publication snapshot: ','题录更新：')+esc(publicationMeta.snapshotDate||'—')+'</span><div class="footer-links">'+link(profile.original,tr('Original academic homepage','原学术主页'))+link(profile.cv,tr('Institutional profile','学校导师简介'))+link(profile.orcid,'ORCID')+'</div></div>';
}
function render(){
 navigation();$('#siteContent').innerHTML=hero()+research()+spotlight()+selected()+publicationSection()+newsAndEducation()+funding()+contact();footer();renderPublications();
}
function changeTopic(t){
 activeTopic=t;activeYear='all';query='';pageIndex=0;sourceFilter='any';renderPublications();if($('#mediaFilter'))$('#mediaFilter').value='any';
 let select=$('#yearFilter');if(select)select.value='all';let search=$('#paperSearch');if(search)search.value='';
}
function closeNav(){$('#mainNav').classList.remove('open');$('#navToggle').setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{
 const fig=e.target.closest('[data-figure]');if(fig){openFigure(fig.dataset.figure);return}
 if(e.target.closest('.lightbox-close')||e.target.id==='figureDialog'){if($('#figureDialog').open)$('#figureDialog').close();return}
 const page=e.target.closest('[data-page]');if(page&&!page.disabled){pageIndex+=page.dataset.page==='next'?1:-1;renderPublications();$('#publicationResults').scrollIntoView({behavior:'smooth',block:'start'});return}
 const filter=e.target.closest('[data-filter-topic]');if(filter){activeTopic=filter.dataset.filterTopic;pageIndex=0;renderPublications();return}
 const topic=e.target.closest('[data-topic-link]');if(topic){changeTopic(topic.dataset.topicLink);$('#publications').scrollIntoView({behavior:'smooth'});return}
 if(e.target.closest('#mainNav a'))closeNav();
});
document.addEventListener('input',e=>{if(e.target.id==='paperSearch'){query=e.target.value;pageIndex=0;renderPublications()}});
document.addEventListener('change',e=>{if(e.target.id==='yearFilter'){activeYear=e.target.value;pageIndex=0;renderPublications()}else if(e.target.id==='sortFilter'){sortMode=e.target.value;pageIndex=0;renderPublications()}else if(e.target.id==='mediaFilter'){sourceFilter=e.target.value;pageIndex=0;renderPublications()}});
$('#languageToggle').addEventListener('click',()=>{language=language==='zh'?'en':'zh';try{localStorage.setItem('ws-academic-language',language)}catch{};closeNav();render()});
$('#navToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#navToggle').setAttribute('aria-expanded',String(open))});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});
render();
