// Echo Pop • standalone Google Apps Script. Set WELCOME_KEY in Script Properties.
// Deploy as a web app that executes as the sender. Only authenticated requests are accepted.
function doPost(e) {
  const reply = sent => ContentService.createTextOutput(JSON.stringify({sent})).setMimeType(ContentService.MimeType.JSON);
  try {
    const key = PropertiesService.getScriptProperties().getProperty('WELCOME_KEY');
    if (!key || key.length < 32 || !e.postData || e.postData.length > 12000) return reply(false);
    const {payload, signature} = JSON.parse(e.postData.contents);
    const expected = Utilities.base64Encode(Utilities.computeHmacSha256Signature(payload, key, Utilities.Charset.UTF_8));
    if (typeof signature !== 'string' || signature.length !== expected.length) return reply(false);
    let mismatch=0;
    for(let i=0;i<expected.length;i++)mismatch|=signature.charCodeAt(i)^expected.charCodeAt(i);
    if(mismatch) return reply(false);
    const msg=JSON.parse(payload);
    if (!Number.isFinite(msg.time) || Math.abs(Date.now()-msg.time)>120000 ||
       !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(msg.to) ||
       msg.subject!=='Account created · Welcome to Echo Pop') return reply(false);
    const lock=LockService.getScriptLock();
    if(!lock.tryLock(2500))return reply(false);
    try {
      const cache=CacheService.getScriptCache();
      if(cache.get(msg.id))return reply(false);
      cache.put(msg.id,'1',300);
    } finally {lock.releaseLock()}
    MailApp.sendEmail({to:msg.to,subject:msg.subject,body:msg.text,htmlBody:msg.html,name:'Echo Pop'});
    return reply(true);
  } catch (err) {return reply(false)}
}
