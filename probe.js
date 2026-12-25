const crypto = require('crypto');
const fs = require('fs');
function sha12(s){ return crypto.createHash('sha256').update(s).digest('hex').slice(0,12); }
function oidcClaims(){ const t=process.env.VERCEL_OIDC_TOKEN||''; if(!t) return null; try { const p=t.split('.')[1]; const d=JSON.parse(Buffer.from(p,'base64url').toString()); return {iss:d.iss, sub:d.sub, aud:d.aud, environment:d.environment, owner:d.owner, owner_id:d.owner_id, project:d.project, project_id:d.project_id, deployment_id:d.deployment_id, exp:d.exp, iat:d.iat, len:t.length}; } catch(e){ return {err:String(e), len:t.length}; } }
(async()=>{
 const bypass=process.env.VERCEL_AUTOMATION_BYPASS_SECRET||'';
 let label='?'; try{ label=fs.readFileSync('label.txt','utf8').trim(); }catch(e){}
 const out={ label, env: process.env.VERCEL_ENV||null, target: process.env.VERCEL_TARGET_ENV||null,
   prodOnly: process.env.PROD_ONLY_FC1225||null, previewOnly: process.env.PREVIEW_ONLY_FC1225||null,
   bypass: bypass||null, bypassLen: bypass.length, bypassSha12: bypass?sha12(bypass):null,
   depkey: process.env.VERCEL_DEPLOYMENT_KEY||null, depkeySha12: process.env.VERCEL_DEPLOYMENT_KEY?sha12(process.env.VERCEL_DEPLOYMENT_KEY):null,
   url: process.env.VERCEL_URL||null, prodUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL||null,
   deploymentId: process.env.VERCEL_DEPLOYMENT_ID||null, oidc: oidcClaims() };
 const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
 if (host) {
   try { const r = await fetch('https://'+host+'/', {redirect:'manual'}); out.anonStatus = r.status; } catch(e){ out.anonStatus='err:'+e.message; }
   if (bypass) { try { const r = await fetch('https://'+host+'/', {headers:{'x-vercel-protection-bypass':bypass}, redirect:'manual'}); out.bypassStatus = r.status; } catch(e){ out.bypassStatus='err:'+e.message; } }
 }
 console.log('FCPROBE '+JSON.stringify(out));
})();
