import json,math,heapq
from collections import Counter,defaultdict
import shapely.geometry as sg
from shapely.ops import transform,unary_union
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
KX=111320*math.cos(math.radians(41.95));KY=110950
P=lambda g:transform(lambda x,y,z=None:((x+87.64)*KX,(y-41.95)*KY),g)
L={t:[(r,P(sg.shape(r['geom']))) for r in json.load(open(t+'.json'))] for t in['segment','water','land_use','infrastructure']}
print('trail names',Counter((r['name'],r['class']) for r,g in L['segment'] if r['name'] and any(k in r['name'] for k in('Lakefront','Trail','Path'))).most_common(12))
print('water',[(r['name'],r['class'],[round(v) for v in g.bounds]) for r,g in L['water'] if r['name']][:30])
print('zoo/beach',[(r['name'],r['class'],[round(v) for v in g.bounds]) for r,g in L['land_use'] if r['name'] and any(k in r['name'] for k in('Zoo','Beach','Harbor','Golf','Garden','Sanctuary','Nature','Pond','Lincoln Park'))][:30])
adj=defaultdict(list);foot={'footway','path','cycleway','pedestrian','steps','track'}
for r,g in L['segment']:
    if r['class'] not in foot or g.geom_type!='LineString':continue
    lf=bool(r['name'] and 'Lakefront' in r['name']);c=list(g.coords)
    for a,b in zip(c,c[1:]):
        a=(round(a[0]),round(a[1]));b=(round(b[0]),round(b[1]));d=math.dist(a,b);w=d*(1 if lf else 1.7);adj[a].append((b,w,d,r['name']));adj[b].append((a,w,d,r['name']))
near=lambda lon,lat:min(adj,key=lambda n:math.dist(n,((lon+87.64)*KX,(lat-41.95)*KY)))
A=near(-87.6495,41.9785);B=near(-87.6330,41.9225)
D={A:0};pr={};q=[(0,A)]
while q:
    d,n=heapq.heappop(q)
    if n==B:break
    if d>D[n]:continue
    for m,w,l,nm in adj[n]:
        if d+w<D.get(m,1e18):D[m]=d+w;pr[m]=(n,l,nm);heapq.heappush(q,(d+w,m))
if B not in D:print('no route',len(D),A,B);raise SystemExit
R=[B];T=0;nm=Counter()
while R[-1]!=A:
    n,l,k=pr[R[-1]];T+=l;nm[k]+=l;R.append(n)
R=R[::-1];print('route m',round(T),nm.most_common(6));json.dump(R,open('route.json','w'))
lake=[g for r,g in L['water'] if r['name']=='Lake Michigan' or g.area>3e6]
line=sg.LineString(R);W=unary_union([g.buffer(0) for r,g in L['water'] if g.geom_type in('Polygon','MultiPolygon')])
cum=0
for i in range(0,int(line.length)+1,250):
    p=line.interpolate(i);q=line.interpolate(min(i+30,line.length));a=math.atan2(q.x-p.x,-(q.y-p.y));e=[]
    for sgn in(1,-1):
        v=(math.cos(a)*sgn,math.sin(a)*sgn);ray=sg.LineString([(p.x,p.y),(p.x+v[0]*900,p.y+v[1]*900)]).intersection(W);e.append(round(p.distance(ray)) if not ray.is_empty else None)
    pk=[r['name'] for r,g in L['land_use'] if r['name'] and g.geom_type!='LineString' and g.area<9e5 and g.distance(p)<60][:4]
    print(i,'heading',round(math.degrees(a)),'water east',e[0],'west',e[1],pk)
f,ax=plt.subplots(figsize=(8,15))
for r,g in L['water']:
    for x in getattr(g,'geoms',[g]):
        if x.geom_type=='Polygon':ax.fill(*x.exterior.xy,color='#8cd0e0')
for r,g in L['land_use']:
    if r['subtype'] in('park','recreation','golf','protected') or r['class'] in('beach','zoo'):
        for x in getattr(g,'geoms',[g]):
            if x.geom_type=='Polygon':ax.fill(*x.exterior.xy,color='#cfe8b0' if r['class']!='zoo' else '#ffb0b0',alpha=.6)
for r,g in L['segment']:
    if r['class'] in('motorway','trunk','primary'):ax.plot(*g.xy,color='#999',lw=1)
ax.plot(*zip(*R),color='red',lw=2.5);ax.set_aspect('equal');ax.set_xlim(-1700,1300);ax.set_ylim(-3700,3700);plt.tight_layout();plt.savefig('map.png',dpi=75)
