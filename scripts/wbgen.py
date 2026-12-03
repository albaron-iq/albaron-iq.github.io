import json, os, re, csv, io, time, hashlib, base64, requests
REPO='/repos/albaron-iq/albaron-iq.github.io'
def getf(p):
    r,e=proxy_execute('GET',f'{REPO}/contents/{p}','github',query_params={'ref':'main'}); return base64.b64decode(r['content']).decode()
def commit(files,msg):
    ref,_=proxy_execute('GET',f'{REPO}/git/ref/heads/main','github'); head=ref['object']['sha']
    cm,_=proxy_execute('GET',f'{REPO}/git/commits/{head}','github'); tree=[]
    for p,t in files.items():
        bl,_=proxy_execute('POST',f'{REPO}/git/blobs','github',body={'content':base64.b64encode(t.encode()).decode(),'encoding':'base64'}); tree.append({'path':p,'mode':'100644','type':'blob','sha':bl['sha']})
    tr,_=proxy_execute('POST',f'{REPO}/git/trees','github',body={'base_tree':cm['tree']['sha'],'tree':tree})
    c,_=proxy_execute('POST',f'{REPO}/git/commits','github',body={'message':msg,'tree':tr['sha'],'parents':[head]})
    u,e=proxy_execute('PATCH',f'{REPO}/git/refs/heads/main','github',body={'sha':c['sha']}); return e
def pending_keys():
    r,e=proxy_execute('GET',f'{REPO}/contents/voice/urls','github',query_params={'ref':'main'})
    ks=set()
    if isinstance(r,list):
        for f in r: ks|={it['k'] for it in json.loads(getf(f['path']))}
    return ks
def gen(lim=105):
    todo=json.loads(getf('voice/todo.json'))
    try: man=json.loads(getf('data/voice.json'))
    except Exception: man={}
    skip=pending_keys(); out=[]; t0=time.time()
    for k,t in todo.items():
        h=hashlib.sha1(t.encode()).hexdigest()[:8]
        if man.get(k)==h or k in skip: continue
        if time.time()-t0>lim: break
        r,e=run_composio_tool('ELEVENLABS_TEXT_TO_SPEECH',{'voice_id':'EXAVITQu4vr4xnSDxMaL','text':t,'voice_settings':{'stability':0.6,'similarity_boost':0.75}})
        if not e:
            f=r['data']['file']; out.append({'k':k,'h':h,'u':f.get('s3url') or f.get('url')})
    if out: commit({f'voice/urls/{int(time.time())}.json':json.dumps(out)},'روابط أصوات')
    left=sum(1 for k,t in todo.items() if man.get(k)!=hashlib.sha1(t.encode()).hexdigest()[:8])-len(skip)-len(out)
    print('made',len(out),'left~',left)
