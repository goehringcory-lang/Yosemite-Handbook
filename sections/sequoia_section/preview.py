import json,base64,html,re,subprocess,pathlib,sys,random,math
here=pathlib.Path(__file__).resolve().parent
base=pathlib.Path('/mnt/project-files/learning_tool/working_files_v3')
src=(here/'sequoia.js').read_text()
(pathlib.Path('/tmp')/'_seq.mjs').write_text(src)
D=json.loads(subprocess.check_output(['node','-e',"import('/tmp/_seq.mjs').then(m=>console.log(JSON.stringify([m.SEQUOIA,m.SEQUOIA_SOURCES])))"]))
S,NEW=D
srcs=dict(NEW)
js=(base/'app/src/facts/sources.js').read_text()
(pathlib.Path('/tmp')/'_src.mjs').write_text(js)
old=json.loads(subprocess.check_output(['node','-e',"import('/tmp/_src.mjs').then(m=>console.log(JSON.stringify(Object.values(m).find(v=>typeof v==='object'&&v.seqres))))"]))
srcs={**old,**srcs}
meta=json.loads((here/'photos.json').read_text()); meta.pop('cone_green_close',None)
pics=json.loads((base/'data/d_pics.json').read_text())['hero']; hist=json.loads((base/'data/d_hist.json').read_text())
esc=html.escape
def fig(uri,cap,cred):
    return f'<figure><img loading="lazy" src="{uri}" alt="{esc(cap)}"><figcaption>{esc(cap)} <span>{cred}</span></figcaption></figure>'
def new(k,cap):
    m=meta[k]; u='data:image/jpeg;base64,'+base64.b64encode((here/'photos'/f'{k}.jpg').read_bytes()).decode()
    where='' if m['in_yosemite'] else ' (Photographed outside the park.)'
    return fig(u,cap+where,f'<a href="{m["page"]}">{esc(m["by"])}, {m["license"].replace("-"," ")}</a>')
def hero(k,cap): v=pics[k]; return fig(v['u'],cap,f'<a href="https://www.inaturalist.org/photos/{v["id"]}">{esc(v["by"])}, {v["lic"].replace("-"," ")}</a>')
def old_(k): v=hist[k]; return fig(v['u'],v['t']+'.',f'<a href="{v["l"]}">{esc(v["a"])}, {esc(v["d"])}. {esc(v["s"])}</a>')
FIG={
 'top':[hero('sequoia','A giant sequoia with an old fire scar.')],
 'seq_clark':[old_('r_clark'),new('clark_tree','The Galen Clark Tree, in burned forest.')],
 'seq_emblem':[],
 'seq_cone':[new('cones_hand','Two cones in one hand: the whole cone is egg sized.'),new('cones_green','Green cones, still shut.'),new('cone_palm','A dry cone. Its scales have pulled apart.'),new('cone_open','An open cone on the forest floor.'),new('cone_seeds_hand','Dry cones, open after losing their water.'),new('cone_cache','A pile of cones, as a squirrel might store them.'),hero('cone','A dry, open cone.')],
 'seq_fire':[new('seedlings_fire','Young sequoias coming up thick after a fire.'),new('seedling','A young sequoia in bare soil.')],
 'seq_life':[new('grizzly','The Grizzly Giant.'),new('root_wad','The root mass of a fallen tree: wide and shallow.'),new('fallen_log','A fallen sequoia cut to let the trail through.'),hero('sequp','Looking up a trunk that barely narrows.')],
 'seq_groves':[new('tunnel_tree','The California Tunnel Tree.'),old_('r_monarch'),old_('r_wawona'),old_('r_merced'),old_('r_grove')],
 'seq_future':[]}
random.seed(3)
def seeds():
    o=[]
    for i in range(200):
        x=18+(i%20)*30+random.uniform(-4,4); y=18+(i//20)*26+random.uniform(-4,4); a=random.uniform(0,180)
        o.append(f'<g transform="translate({x:.0f} {y:.0f}) rotate({a:.0f})"><ellipse rx="10" ry="5.5" fill="#d9b36c"/><ellipse rx="6" ry="1.8" fill="#8a5a2b"/></g>')
    return '<figure class="wide"><svg viewBox="0 0 606 270" role="img" aria-label="200 seeds">'+''.join(o)+'</svg><figcaption>One cone’s worth: 200 seeds. <span>A drawing, not to scale.</span></figcaption></figure>'
def facts(fs):
    r='<ul class="facts">'
    for a,b,k in fs:
        links='; '.join(f'<a href="{esc(srcs[x][1])}">{esc(srcs[x][0])}</a>' if x in srcs and len(srcs[x])>1 else esc(srcs.get(x,[x])[0]) for x in k.split())
        r+=f'<li><b>{esc(a)}</b> {esc(b)} <small>{links}</small></li>'
    return r+'</ul>'
P=lambda ps:''.join(f'<p>{esc(p)}</p>' for p in ps)
nav=''.join(f'<a href="#{p["id"]}">{esc(p["nav"])}</a>' for p in S['pages'])+'<a href="#teach">For programs</a>'
body=f'<h1>Giant sequoias</h1>{FIG["top"][0]}{P(S["intro"])}<div class="glance">'+''.join(f'<div><b>{esc(a)}</b><span>{esc(b)}</span></div>' for a,b in S['glance'])+'</div>'
for p in S['pages']:
    body+=f'<section id="{p["id"]}"><h2>{esc(p["title"])}</h2>{P(p["intro"])}'
    if p['id']=='seq_cone': body+=seeds()
    if FIG[p['id']]: body+='<div class="grid">'+''.join(FIG[p['id']])+'</div>'
    body+=facts(p['facts'])+'</section>'
t=S['tips']
body+=f'<section id="teach"><h2>For programs and classes</h2><p><b>Open with this.</b> {esc(t["story"])}</p><p><b>Try this.</b> {esc(t["act"])}</p><p><b>Ask.</b> {esc(" ".join(t["ask"]))}</p><p><b>Take care.</b> {esc(t["care"])}</p><h3>Questions visitors ask</h3>'+''.join(f'<p><b>{esc(q)}</b> {esc(a)}</p>' for q,a in S['questions'])+'<h3>Lines that need care</h3>'+''.join(f'<p><b>{esc(q)}</b> {esc(a)}</p>' for q,a in S['myths'])+'</section>'
css='body{margin:0;font:18px/1.6 Georgia,serif;background:#f7f2e8;color:#2b221a}nav{position:sticky;top:0;background:#4a2a1a;padding:8px;display:flex;flex-wrap:wrap;gap:4px 18px;justify-content:center;font-family:system-ui}nav a{color:#fff;text-decoration:none}main{max-width:820px;margin:auto;padding:16px}a{color:#8a3b12}h2{margin-top:2.2em;scroll-margin-top:90px}section{scroll-margin-top:60px}figure{margin:0 0 16px}img,svg{width:100%;border-radius:8px;display:block}figcaption{font:15px/1.4 system-ui}figcaption span{opacity:.7}.grid{columns:2;column-gap:14px}.grid figure{break-inside:avoid}.glance{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.glance div{background:#fff;border-radius:8px;padding:10px}.glance b{display:block;font-size:26px;color:#8a3b12}ul.facts{padding:0;list-style:none}ul.facts li{border-top:1px solid #d8ccb8;padding:10px 0}small{display:block;font:15px system-ui;opacity:.75}@media(max-width:600px){.grid{columns:1}}'
out=f'<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Giant sequoias</title><style>{css}</style><nav>{nav}</nav><main>{body}</main>'
(here/'Giant_sequoias_preview.html').write_text(out)
words=len(re.sub('<[^>]+>',' ',re.sub(r'<style>.*?</style>|<svg.*?</svg>','',out,flags=re.S)).split())
print(len(out)//1024,'KB',words,'words',sum(len(p['facts']) for p in S['pages']),'facts')
