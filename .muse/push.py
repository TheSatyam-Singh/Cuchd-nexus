import os, json, subprocess
root=os.path.expanduser('~/workspace/projects/cuchd-nexus')
skip={'node_modules','.next','.git','.Muse'}; skipf={'package-lock.json','.env.local'}
files=[]
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d not in skip]
    for f in sorted(fn):
        if f in skipf: continue
        p=os.path.join(dp,f); rel=os.path.relpath(p,root)
        try: c=open(p,encoding='utf-8').read()
        except: continue
        files.append({'path':rel,'content':c})
print('files',len(files),'bytes',sum(len(f['content']) for f in files),flush=True)
batches=[]; cur=[]; size=0
for f in files:
    s=len(f['content'])+len(f['path'])+50
    if cur and size+s>55000: batches.append(cur); cur=[]; size=0
    cur.append(f); size+=s
if cur: batches.append(cur)
print('batches',len(batches),flush=True)
for i,b in enumerate(batches):
    args={'owner':'TheSatyam-Singh','repo':'cuchd-nexus','branch':'main','message':f'CU Nexus shadcn Vercel UI rebuild ({i+1}/{len(batches)})','files':b}
    try:
        r=subprocess.run(['/opt/hatch/bin/github','call-tool','--name','push_files','--arguments-json',json.dumps(args)],capture_output=True,text=True,timeout=240)
        print(i+1,r.returncode,(r.stdout+r.stderr)[:160].replace('\n',' '),flush=True)
        if r.returncode!=0: break
    except subprocess.TimeoutExpired:
        print(i+1,'timeout - may have landed, continuing',flush=True)
