#!/usr/bin/env python3
"""Import an owner-supplied Google Scholar CSV or BibTeX export.
A BibTeX export identifies publications but typically does not include citation counts.
CSV supports title,authors,year,venue,doi,paper,project,code,google_scholar_citations.
"""
from pathlib import Path
from datetime import date
import argparse,csv,re,hashlib,json
from build_publications import DATA,load,norm,doi_of,write_json,main as build
def bib_records(s):
    # Parse standard exported @type{key, field={...}, ...} or quoted fields,
    # including nested braces. Do not execute anything from the file.
    out=[];match=re.compile(r'@([A-Za-z]+)\s*\{\s*([^,]+),',re.M)
    pos=0
    while True:
        m=match.search(s,pos)
        if not m:break
        i=m.end();depth=1;in_quote=False;start=i
        while i<len(s) and depth:
            c=s[i];escaped=i>0 and s[i-1]=='\\'
            if c=='"' and not escaped:in_quote=not in_quote
            if not in_quote and not escaped:
                if c=='{':depth+=1
                elif c=='}':depth-=1
            i+=1
        body=s[start:i-1];fields={};j=0
        while j<len(body):
            f=re.search(r'([A-Za-z][\w-]*)\s*=\s*',body[j:])
            if not f:break
            key=f.group(1).lower();j+=f.end()
            if j>=len(body):break
            if body[j] in '{"':
                op=body[j];closing='}' if op=='{' else '"';j+=1;k=j;depth=1
                while j<len(body) and depth:
                    c=body[j];esc=j>0 and body[j-1]=='\\'
                    if not esc:
                        if op=='{' and c=='{':depth+=1
                        if c==closing:depth-=1
                    j+=1
                v=body[k:j-1]
            else:
                k=j
                while j<len(body) and body[j]!=',':j+=1
                v=body[k:j].strip()
            fields[key]=v.replace('{','').replace('}','').strip()
            while j<len(body) and (body[j].isspace() or body[j]==','):j+=1
        if fields.get('title'):
            fields['authors']=fields.get('author','').replace(' and ', ', ')
            fields['venue']=fields.get('journal') or fields.get('booktitle') or fields.get('publisher') or ''
            fields['paper']=fields.get('url','')
            out.append(fields)
        pos=i
    return out
def main():
    ap=argparse.ArgumentParser();ap.add_argument('file',type=Path)
    ap.add_argument('--as-of',default=date.today().isoformat())
    ap.add_argument('--complete',action='store_true',help='Declare this file contains all records from your Scholar profile.')
    a=ap.parse_args()
    date.fromisoformat(a.as_of)
    if a.file.suffix.lower()=='.bib':rows=bib_records(a.file.read_text(encoding='utf-8-sig'))
    else:
        with a.file.open(encoding='utf-8-sig',newline='') as f:rows=[{str(k).strip().lower():v for k,v in r.items() if k} for r in csv.DictReader(f)]
    if not rows:raise RuntimeError('No valid entries found; nothing saved.')
    cur=load('publications-curated.json',[]);autos=load('publications-auto.json',[]);counts=load('citations-scholar.json',{})
    allp=cur+autos;dmap={doi_of(p):p for p in allp if doi_of(p)};tmap={norm(p.get('title')):p for p in allp}
    matched=added=with_counts=0
    for r in rows:
        title=str(r.get('title') or '').strip();doi=doi_of(r)
        if not title:continue
        p=dmap.get(doi) if doi else None
        p=p or tmap.get(norm(title))
        if not p:
            year=str(r.get('year') or '')
            y=int(year[:4]) if re.match(r'^\d{4}',year) else 0
            p={'id':'scholar-'+hashlib.sha256((doi or norm(title)).encode()).hexdigest()[:16],'title':title,
               'authors':r.get('authors') or r.get('author') or '', 'year':y,'venue':r.get('venue') or '',
               'doi':doi,'paper':('https://doi.org/'+doi if doi else r.get('paper') or ''),
               'project':r.get('project') or '', 'code':r.get('code') or '', 'topic':'other','status':'user_imported',
               'biblio':year,'metadataSource':'User-provided Google Scholar export'}
            cur.append(p);added+=1
            if doi:dmap[doi]=p
            tmap[norm(title)]=p
        else: matched+=1
        # Do not overwrite verified metadata, pictures, links, or other database counts.
        val=str(r.get('google_scholar_citations') or r.get('cited by') or r.get('cited_by') or '').strip().replace(',','')
        if val.isdigit():
            counts[p['id']]={'count':int(val),'source':'Google Scholar (owner-supplied export)','asOf':a.as_of,
                             'url':'https://scholar.google.com/citations?user=BDfZbbEAAAAJ'}
            with_counts+=1
    write_json(DATA/'publications-curated.json',cur);write_json(DATA/'citations-scholar.json',counts)
    meta=load('sync-status.json',{});meta.update({'scholarExact':bool(a.complete or meta.get('scholarExact')),'scholarImportDate':a.as_of,
         'scholarImportedRecords':matched+added,'scholarImportSource':'Owner-supplied export'})
    write_json(DATA/'sync-status.json',meta);build()
    print(f'Matched {matched}, added {added}, imported {with_counts} Scholar citation counts.')
if __name__=='__main__': main()
