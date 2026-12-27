#!/usr/bin/env python3
"""Fetch public OpenAlex works, refresh citations, and discover corroborated new records.

No Google Scholar scraping. Same-name contamination is handled by exact DOI matching,
exact titles and trusted authorship. New records are auto-added only with DBLP
corroboration plus a trusted coauthor or institutional affiliation. Ambiguous
candidates are saved for owner review, never shown as published on the website.
"""
from pathlib import Path
from datetime import datetime, timezone
from urllib.request import Request,urlopen
from urllib.parse import urlencode
from urllib.error import HTTPError,URLError
import os,sys,json,re,time,hashlib,html,xml.etree.ElementTree as ET
from build_publications import ROOT, DATA, load,norm,doi_of,identity,write_json,main as build_main
CONFIG=load('update-config.json',{})
AUTHOR=CONFIG['openalex_author_id']
KEY=os.environ.get('OPENALEX_API_KEY','').strip()
NOW=datetime.now(timezone.utc).date().isoformat()
NAME='wenfengsong'
def request(url, params=None, accept='application/json'):
    params=dict(params or {})
    if url.startswith('https://api.openalex.org/') and KEY:params['api_key']=KEY
    target=url+('?' if '?' not in url else '&')+urlencode(params) if params else url
    req=Request(target,headers={'Accept':accept,'User-Agent':'WenfengSong-AcademicHomepage/2.0 (bibliographic metadata sync)'})
    for attempt in range(3):
        try:
            with urlopen(req,timeout=45) as response:return response.read()
        except HTTPError as exc:
            if exc.code==429 and attempt<2:
                try:delay=min(60,max(2,int(exc.headers.get('Retry-After','5'))))
                except ValueError:delay=5
                time.sleep(delay);continue
            raise
        except URLError:
            if attempt<2:time.sleep(3*(attempt+1));continue
            raise
def openalex_list(filt):
    results=[];page=1
    while True:
        data=json.loads(request('https://api.openalex.org/works',{'filter':filt,'per_page':100,'page':page,
            'select':'id,doi,display_name,publication_year,publication_date,primary_location,authorships,cited_by_count,type'}))
        part=data.get('results',[])
        if not isinstance(part,list):raise RuntimeError('Invalid OpenAlex response')
        results.extend(part)
        if len(part)<100:break
        page+=1
        if page>20:raise RuntimeError('Unexpected author-work pagination size; owner review required.')
        time.sleep(.2)
    return results
def authors_from_work(w):
    return [a.get('author',{}).get('display_name','') for a in w.get('authorships',[]) if a.get('author',{}).get('display_name')]
def author_evidence(w):
    aa=[a for a in w.get('authorships',[]) if (a.get('author',{}).get('id') or '').rstrip('/').split('/')[-1].upper()==AUTHOR.upper()]
    if len(aa)!=1:return False,False
    # The author ID is contaminated: use supporting evidence and never treat it alone as identity.
    aliases={norm(x) for x in CONFIG.get('trusted_coauthors',[])}
    has_coauthor=bool({norm(x) for x in authors_from_work(w)} & aliases)
    institution_text=' '.join([str(i.get('display_name','')) for a in aa for i in a.get('institutions',[])]+[str(s) for a in aa for s in a.get('raw_affiliation_strings',[])])
    aff=any(x.casefold() in institution_text.casefold() for x in CONFIG.get('trusted_affiliation_fragments',[]))
    return norm(aa[0].get('author',{}).get('display_name'))==NAME, has_coauthor or aff
def clean_xml(raw):
    # DBLP's public XML can contain DTD entities. Do not resolve external entities.
    s=raw.decode('utf-8','replace')
    s=re.sub(r'<!DOCTYPE[^>]*>','',s)
    s=re.sub(r'&([A-Za-z][A-Za-z0-9]+);',lambda m: m.group(0) if m.group(1) in {'amp','lt','gt','apos','quot'} else (html.unescape(m.group(0)) if html.unescape(m.group(0))!=m.group(0) else '&amp;'+m.group(0)[1:]),s)
    return ET.fromstring(s)
def dblp_records():
    raw=request('https://dblp.org/pid/'+CONFIG['dblp_pid']+'.xml',accept='application/xml')
    root=clean_xml(raw);records={}
    for r in root.findall('.//r'):
        for e in list(r):
            title=''.join(e.find('title').itertext()).rstrip('.') if e.find('title') is not None else ''
            if not title:continue
            names=[''.join(x.itertext()) for x in e.findall('author')]
            if NAME not in {norm(re.sub(r'\s+\d{4}$','',x)) for x in names}:continue
            dois=[doi_of({'doi': ''.join(x.itertext())}) for x in e.findall('ee') if 'doi.org/' in ''.join(x.itertext())]
            for d in dois:
                if d:records[d]={'title':title,'authors':names,'source':'https://dblp.org/pid/'+CONFIG['dblp_pid']+'.html','year':e.findtext('year')}
    return records
def citation(w):
    n=w.get('cited_by_count')
    if isinstance(n,int) and n>=0:
        return {'count':n,'source':'OpenAlex','asOf':NOW,'url':w.get('id') or 'https://openalex.org/'}
def guess_topic(title):
    t=norm(title)
    if any(x in t for x in ('motion','humanobjectinteraction','humansceneinteraction','gesture','animation','skeleton','actionrecognition')):return 'motion'
    if any(x in t for x in ('avatar','face','facial','humanreconstruction','gaussian','portrait','neuralradiance')):return 'avatar'
    if any(x in t for x in ('scene','knowledgegraph','spatiallayout')):return 'scene'
    if any(x in t for x in ('medical','dental','orthodont','carotid','surgery','diagnos','ctimage','ultrasound','radiographic')):return 'medical'
    if any(x in t for x in ('objectdetection','salien','reidentification','imagefusion','tracking','depth','image','vision')):return 'vision'
    if any(x in t for x in ('affordance','robot','dexterous','manipulation','embodied')):return 'embodied'
    return 'other'
def new_record(w,dblp):
    d=doi_of(w);t=w['display_name'];loc=w.get('primary_location') or {};src=loc.get('source') or {}
    y=w.get('publication_year'); pid='auto-'+hashlib.sha256((d or norm(t)).encode()).hexdigest()[:16]
    return {'id':pid,'title':t,'authors':', '.join(authors_from_work(w)),'year':y or 0,'venue':src.get('display_name') or 'Publication',
      'doi':d,'paper':'https://doi.org/'+d if d else loc.get('landing_page_url') or w.get('id'),'topic':guess_topic(t),
      'type':w.get('type') or 'article','status':'published','biblio':str(y or ''),'metadataSource':'DBLP + OpenAlex',
      'metadataSourceUrl':dblp['source'],'verification':'auto_cross_verified','openAlexId':w.get('id')}
def synchronize(author_works,dblp,extra_works):
    curated=load('publications-curated.json',[]);auto=load('publications-auto.json',[])
    citations=load('citations-openalex.json',{});old_pending=load('new-publication-candidates.json',[])
    excluded_dois={doi_of({'doi':d}) for d in CONFIG.get('excluded_dois',[])}
    excluded_titles={norm(t) for t in CONFIG.get('excluded_titles',[])}
    allworks=author_works+extra_works
    bydoi={doi_of(w):w for w in allworks if doi_of(w)}
    # Exact title fallback for works without usable DOI; require corroborating author name.
    bytitle={}
    for w in allworks:bytitle.setdefault(norm(w.get('display_name')),[]).append(w)
    existing=curated+auto
    doi_set={doi_of(p) for p in existing if doi_of(p)}
    title_set={norm(p.get('title')) for p in existing}
    refreshed=0
    for p in existing:
        d=doi_of(p);w=bydoi.get(d) if d else None
        if not w:
            ms=bytitle.get(norm(p.get('title')),[])
            ms=[m for m in ms if NAME in {norm(x) for x in authors_from_work(m)}]
            if len(ms)==1:
                # A known but conflicting DOI is not a match.
                if not d or not doi_of(ms[0]) or d==doi_of(ms[0]):w=ms[0]
        if w:
            c=citation(w)
            if c:citations[p['id']]=c;refreshed+=1
    pending=[];added=0
    for w in author_works:
        d=doi_of(w);t=norm(w.get('display_name'))
        if not t or (d and d in doi_set) or t in title_set or d in excluded_dois or t in excluded_titles:continue
        author_ok,corroboration=author_evidence(w);db=dblp.get(d) if d else None
        # Only peer-reviewed regular records; candidate unusual types and preprints for review.
        type_ok=w.get('type') in {'article','book-chapter','proceedings-article','book','review'}
        db_title_ok=bool(db and norm(db['title'])==t)
        # Avoid variants and supplements: only exact DOI + exact title + two-source identity agreement.
        trusted=bool(d and db_title_ok and author_ok and corroboration and type_ok and w.get('publication_year'))
        if trusted and CONFIG.get('auto_publish_cross_verified'):
            p=new_record(w,db);auto.append(p);doi_set.add(d);title_set.add(t)
            c=citation(w)
            if c:citations[p['id']]=c
            added+=1
        else:
            pending.append({'title':w.get('display_name'),'doi':d or None,'year':w.get('publication_year'),
              'authors':authors_from_work(w),'openAlexId':w.get('id'),'candidateReason':'Owner review needed: insufficient exact bibliographic and identity corroboration; NOT published automatically.'})
    pending.sort(key=lambda p:(p.get('year') or 0,p.get('title') or ''),reverse=True)
    status=load('sync-status.json',{})
    status.update({'lastAttempt':NOW,'lastSuccessfulSync':NOW,'snapshotDate':NOW,'workflowConfigured':True,'lastRefreshedCitations':refreshed,'lastAutoAdded':added,'discoverySource':'DBLP and OpenAlex'})
    write_json(DATA/'publications-auto.json',auto);write_json(DATA/'citations-openalex.json',citations)
    write_json(DATA/'new-publication-candidates.json',pending);write_json(DATA/'sync-status.json',status)
    build_main()
    print(f'Refreshed {refreshed} citation records; auto-added {added} corroborated publications; {len(pending)} candidates saved for review.')
def main():
    if '--offline' in sys.argv:
        build_main();return
    # Network errors fail the workflow before saving any source data.
    author_works=openalex_list('authorships.author.id:'+AUTHOR)
    if not author_works: raise RuntimeError('OpenAlex author query returned no records; preserve the previous snapshot.')
    dblp=dblp_records()
    if not dblp:raise RuntimeError('DBLP returned no usable metadata; preserve the previous snapshot.')
    existing=load('publications-curated.json',[])+load('publications-auto.json',[])
    indexed={doi_of(w) for w in author_works if doi_of(w)}
    missing=sorted({doi_of(p) for p in existing if doi_of(p)}-indexed)
    extra=[]
    for offset in range(0,len(missing),30):
        chunk=missing[offset:offset+30]
        extra.extend(openalex_list('doi:'+'|'.join('https://doi.org/'+x for x in chunk)))
        time.sleep(.2)
    synchronize(author_works,dblp,extra)
if __name__=='__main__':main()
