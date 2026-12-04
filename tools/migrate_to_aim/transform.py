import re,sys,glob,os
src='/home/user/svm'; out=sys.argv[1]
os.makedirs(out+'/sql',exist_ok=True); os.makedirs(out+'/tests/sql',exist_ok=True)
def tx(t):
    t=re.sub(r'(?<![\w."])public\.', 'svm.', t)
    t=t.replace("schemaname = 'public'","schemaname = 'svm'")
    t=re.sub(r'set search_path = public\b','set search_path = svm, public',t)
    return t
for f in sorted(glob.glob(src+'/sql/*.sql'))+glob.glob(src+'/tests/sql/*.sql'):
    rel=os.path.relpath(f,src); t=open(f).read()
    if rel.startswith('sql/01_'):
        t='create schema if not exists svm;\n'+t
    t=tx(t)
    if rel.startswith('sql/01_'):
        t=t.replace("begin\n  insert into svm.profiles (id, email, name, phone, school, lang)",
          "begin\n  -- 같은 Supabase 프로젝트를 쓰는 다른 앱의 가입자는 건너뜀 (SVM 앱은 가입 때 app='svm' 을 보냄)\n  if coalesce(new.raw_user_meta_data->>'app','') <> 'svm' then return new; end if;\n  insert into svm.profiles (id, email, name, phone, school, lang)",1)
        assert "<> 'svm'" in t
    if rel.endswith('scenarios.sql'):
        t=t.replace("'{\"name\":","'{\"app\":\"svm\",\"name\":")
    open(os.path.join(out,rel),'w').write(t)
sh=open(src+'/tests/sql/run.sh').read().replace('schema public to anon','schema svm to anon').replace('in schema public to anon','in schema svm to anon')
open(out+'/tests/sql/run.sh','w').write(sh)
