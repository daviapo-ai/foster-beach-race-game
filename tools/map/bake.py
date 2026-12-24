import json,math
import shapely.geometry as sg
from shapely.ops import unary_union
KX=111320*math.cos(math.radians(41.95));KY=110950
R=json.load(open('route.json'));line=sg.LineString(R);n=line.length
raw=[]
for i in range(0,1031,5):
    m=i/1030*n;p=line.interpolate(max(0,m-170));q=line.interpolate(min(n,m+170));raw.append(-math.atan2(q.x-p.x,-(q.y-p.y)))
sm=[]
for i in range(len(raw)):
    w=[(math.exp(-((j-i)*5/26)**2/2),raw[j]) for j in range(len(raw))];sm.append(sum(a*b for a,b in w)/sum(a for a,_ in w))
o=sm[0];h=[(x-o)*.6 for x in sm];out=[h[0]]
for i,x in enumerate(h[1:],1):
    lim=5*(.0045 if i*5<890 else .0085);out.append(out[-1]+max(-lim,min(lim,x-out[-1])))
A=[round(v,3) for v in out[::4]]
box=sg.box(-1500,-3900,1500,3500);def_=[]
W=[]
for r in json.load(open('water.json')):
    g=sg.shape(r['geom'])
    if g.geom_type not in('Polygon','MultiPolygon'):continue
    for x in getattr(g,'geoms',[g]):
        y=sg.Polygon([((a-87.64)*0+(a+87.64)*KX,(b-41.95)*KY) for a,b in (c[:2] for c in x.exterior.coords)]).buffer(0).intersection(box)
        for z in getattr(y,'geoms',[y]):
            if z.geom_type=='Polygon' and z.area>6000:
                z=z.simplify(18)
                if z.geom_type=='Polygon':W.append([[round(a/10),round(-b/10)] for a,b in z.exterior.coords])
rt=[[round(a/10,1),round(-b/10,1)] for a,b in line.simplify(6).coords]
open('baked.js','w').write('// Real geometry, in tens of metres: (c) OpenStreetMap contributors, Overture Maps Foundation\nconst BEND='+json.dumps(A,separators=(',',':'))+',\n MAPW='+json.dumps(W,separators=(',',':'))+',\n ROUTE='+json.dumps(rt,separators=(',',':'))+';\n')
print(A,len(W),sum(map(len,W)),len(rt))
