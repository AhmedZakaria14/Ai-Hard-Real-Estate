self.addEventListener('push',event=>{
 const id=event.data?.json()?.id;
 if(!id)return;
 event.waitUntil(self.registration.showNotification('HARD • طلب جديد',{body:'افتح لوحة التحكم لمراجعة الطلب',icon:'/logo.svg',tag:'hard-'+id,data:{id}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const url=new URL('/admin?section=requests',self.location.origin);
 url.searchParams.set('request',event.notification.data.id);
 event.waitUntil(self.clients.openWindow(url.href));
});