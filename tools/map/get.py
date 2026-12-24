import sys,os,json,urllib.parse,time
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, shapely.wkb as wkb, shapely.geometry as sg
th,ty=sys.argv[1:]
fs.initialize_s3(fs.S3LogLevel.Fatal)
p=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',**({'proxy_options':p} if p else {}))
d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=s3,format='parquet')
b=lambda k:pc.field('bbox',k)
f=(b('xmin')<-87.612)&(b('xmax')>-87.662)&(b('ymin')<41.985)&(b('ymax')>41.915)
cols=[c for c in['names','class','subtype','geometry','height'] if c in d.schema.names]
t0=time.time();t=d.to_table(filter=f,columns=cols).to_pylist();out=[]
for r in t:
    g=wkb.loads(r.pop('geometry'));n=(r.pop('names') or {}).get('primary');out.append(dict(name=n,**r,geom=sg.mapping(g)))
json.dump(out,open(ty+'.json','w'));print(ty,len(out),round(time.time()-t0),'s')
