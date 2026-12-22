import webpush from 'npm:web-push@3.6.7';
import {createClient} from 'npm:@supabase/supabase-js@2';
const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
Deno.serve(async req=>{
 const auth=req.headers.get('x-hard-hook');
 const fail=(status=403)=>new Response(null,{status});
 if(!auth||req.method!=='POST')return fail();
 const {data:c}=await client.from('hard_push_config').select('*').eq('id',1).single();
 if(!c||auth!==c.hook)return fail();
 if(!c.keys){
 const {error}=await client.from('hard_push_config').update({keys:webpush.generateVAPIDKeys()}).eq('id',1).is('keys',null);
 if(error)return fail(500);
 c.keys=(await client.from('hard_push_config').select('keys').eq('id',1).single()).data?.keys;
 }
 const {id}=await req.json();
 if(!id){
 const demo=webpush.generateVAPIDKeys();
 const sample=webpush.generateRequestDetails({endpoint:'https://fcm.googleapis.com/fcm/send/test',keys:{p256dh:demo.publicKey,auth:'AAAAAAAAAAAAAAAAAAAAAA'}},'test',{vapidDetails:{subject:'mailto:info@hardgp.com',...c.keys}});
 return Response.json({ready:!!sample.body});
 }
 const {data:event}=await client.from('hard_operation_events').select('submission_id').eq('submission_id',id).maybeSingle();
 if(!event)return fail(404);
 const {data:devices,error}=await client.from('hard_push_devices').select('*');
 if(error)return fail(500);
 let sent=0,failed=0;
 await Promise.all(devices.map(async d=>{
 try{
 const url=new URL(d.endpoint);
 if(url.protocol!=='https:'||url.port||url.username||url.password||!(/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(url.hostname)))return;
 const {data:{user},error}=await client.auth.admin.getUserById(d.user_id);
 if(error||user?.app_metadata?.hard_role!=='superadmin'||Date.parse(user.banned_until||'')>Date.now())return;
 const r=webpush.generateRequestDetails({...d.subscription,endpoint:d.endpoint},JSON.stringify({id}),{TTL:900,vapidDetails:{subject:'mailto:info@hardgp.com',...c.keys}});
 const res=await fetch(d.endpoint,{method:'POST',headers:r.headers,body:r.body,redirect:'error',signal:AbortSignal.timeout(8000)});
 if(res.status===410||res.status===404)await client.from('hard_push_devices').delete().eq('endpoint',d.endpoint);
 if(res.ok)sent++;else failed++;
 }catch{failed++}
 }));
 return Response.json({sent,failed});
});