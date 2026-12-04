// 옛 프로젝트의 스토리지 파일을 aim 프로젝트로 그대로 복사합니다 (Node 18+).
//   export OLD_KEY='<옛 프로젝트 secret(service_role) 키>'   NEW_KEY='<aim secret(service_role) 키>'
//   node tools/migrate_to_aim/copy_storage.mjs
const OLD = 'https://uafdrygbaloqffhwcebc.supabase.co', NEW = 'https://lnrugwschlcesaaertgc.supabase.co';
const { OLD_KEY, NEW_KEY } = process.env;
if (!OLD_KEY || !NEW_KEY) { console.error('OLD_KEY, NEW_KEY 를 설정하세요'); process.exit(1); }
const H = (k) => ({ apikey: k, Authorization: 'Bearer ' + k });
async function list(bucket, prefix = '') {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const r = await fetch(`${OLD}/storage/v1/object/list/${bucket}`, { method: 'POST', headers: { ...H(OLD_KEY), 'content-type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } }) });
    const rows = await r.json(); if (!Array.isArray(rows)) throw new Error(JSON.stringify(rows));
    for (const o of rows) { if (o.id === null) out.push(...await list(bucket, prefix + o.name + '/')); else out.push(prefix + o.name); }
    if (rows.length < 100) break;
  }
  return out;
}
let ok = 0, bad = 0;
for (const bucket of ['country-photos', 'audio', 'testimony-photos', 'insurance-docs']) {
  const files = await list(bucket); console.log(bucket, files.length, '개');
  for (const f of files) {
    const path = f.split('/').map(encodeURIComponent).join('/');
    const g = await fetch(`${OLD}/storage/v1/object/${bucket}/${path}`, { headers: H(OLD_KEY) });
    if (!g.ok) { console.log('  받기 실패', f, g.status); bad++; continue; }
    const buf = Buffer.from(await g.arrayBuffer());
    const p = await fetch(`${NEW}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { ...H(NEW_KEY), 'content-type': g.headers.get('content-type') || 'application/octet-stream', 'x-upsert': 'true' }, body: buf });
    if (!p.ok) { console.log('  올리기 실패', f, p.status, await p.text()); bad++; } else ok++;
  }
}
console.log(`완료: 성공 ${ok}, 실패 ${bad}`); process.exit(bad ? 1 : 0);
