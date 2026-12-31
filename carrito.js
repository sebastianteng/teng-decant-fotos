/* Teng Decant: el 15% se aplica solo con 3 o mas en toda la tienda, y el carrito lo avisa */
(function(w,d){
var CUPON='TENG3DECANT',MIN=3,probado=false,fallo=false,tenia=false,sacado=false,ultimo=null;
function $(s){return d.querySelector('#cart-sidenav '+s)}
function cuantos(){var n=0;[].forEach.call(d.querySelectorAll('#cart-sidenav .cart-sidenav__product-qty'),function(e){n+=parseInt(e.textContent,10)||0});return n}
function tiene(c){return !!(c&&c.cupon&&c.cupon.id)}
function pintar(n,con){
var t=$('.cart-sidenav__title'),a=d.getElementById('tdcar'),f=MIN-n;
if(!t)return;
if(!a){a=d.createElement('div');a.id='tdcar';a.setAttribute('aria-live','polite');t.parentNode.insertBefore(a,t.nextSibling)}
d.documentElement.classList.toggle('tdcar',!fallo);
a.hidden=!n||fallo||sacado;
a.className=con?'ok':'';
a.textContent=con?'15% OFF aplicado':f>1?'15% OFF llevando 3 o más':f>0?'Con 1 más, 15% OFF':'Aplicando 15% OFF…'}
function fallar(){fallo=true;pintar(cuantos(),false)}
function aplicar(){
if(tiene(ultimo)||cuantos()<MIN)return;
var k=w.csrf_token||(d.querySelector('meta[name="csrf-token"]')||{}).content||'';
w.fetch('/v4/cart/add-discount',{method:'POST',credentials:'same-origin',body:'discount_code='+CUPON,headers:{'X-CSRF-TOKEN':k,'X-Requested-With':'XMLHttpRequest','Accept':'application/json','Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'}})
.then(function(r){return r.json()}).then(function(j){if(j&&tiene(j.data))w.build_cart(j.data,false,[]);else fallar()}).catch(fallar)}
function revisar(c){
var n=cuantos(),con=tiene(c),m=$('.cart-sidenav__msg');
ultimo=c;
if(n<MIN){
/* bajo de 3: la tienda muestra un cartel rojo confuso; la linea ya lo explica */
if(tenia&&!con&&m&&/aplicables al descuento/.test(m.textContent))m.textContent='';
probado=fallo=sacado=false}
else if(tenia&&!con)sacado=true;
if(con)fallo=sacado=false;
tenia=con;
pintar(n,con);
if(con||sacado||fallo||n<MIN||probado)return;
probado=true;
/* en la portada el combo tambien aplica el cupon: darle tiempo primero */
setTimeout(aplicar,d.getElementById('tdt')?1500:0)}
function enganchar(){
var o=w.build_cart;
if(typeof o!=='function')return false;
if(o.__car)return true;
w.build_cart=function(c){var r=o.apply(this,arguments);try{revisar(c)}catch(x){}return r};
for(var k in o)w.build_cart[k]=o[k];
w.build_cart.__car=true;
/* si el carrito ya estaba dibujado, leerlo de la pantalla */
if(cuantos())try{revisar({cupon:{id:d.getElementById('add_coupon-form')?0:1}})}catch(x){}
return true}
var v=0,t=setInterval(function(){if(enganchar()||++v>200)clearInterval(t)},50);
var e=d.createElement('style');
e.textContent='#tdcar{margin:2px 0 18px;font-size:14px;line-height:1.35;color:#6b4a2e}#tdcar.ok{font-weight:600}'
+'html.tdcar #add_coupon-form::before{display:none}'
+'#cart-sidenav .cart-sidenav__title{font-family:"Cormorant Garamond",Georgia,serif;font-size:32px;font-weight:500}'
+'#cart-sidenav .cart-sidenav__offcanvas-bar{background:#f6f3ee}'
+'#cart-sidenav .cart-sidenav__divider{background:#e6e1d9;border-color:#e6e1d9}'
+'#cart-sidenav .cart-sidenav__product-qty-button{background:#e6e1d9}'
+'#cart-sidenav #start_checkout-btn{border-radius:2px!important;background:#1a1714!important}';
d.head.appendChild(e);
})(window,document);
/* Teng Decant: "Vistos hace poco" al final de cada producto. Se guarda solo en el navegador del cliente. */
(function(w,d){
var K='tdvistos';
function leer(){try{var l=JSON.parse(localStorage.getItem(K));return Array.isArray(l)?l.filter(function(x){return x&&/^\//.test(x.u)&&/^https:/.test(x.i)&&x.n}):[]}catch(x){return[]}}
function armar(){
var s=d.querySelector('section.product-vip'),t=d.querySelector('h1.product-vip__title'),m=d.querySelector('meta[property="og:image"]');
if(!s||!t||!m||d.getElementById('tdvis'))return;
var u=location.pathname.replace(/\/$/,''),l=leer().filter(function(x){return x.u!==u});
if(l.length){
var c=d.createElement('div'),h=d.createElement('h2'),f=d.createElement('div');
c.id='tdvis';h.textContent='Vistos hace poco';c.appendChild(h);c.appendChild(f);
l.slice(0,4).forEach(function(x){
var a=d.createElement('a'),i=d.createElement('img'),p=d.createElement('span');
a.href=x.u;i.src=x.i;i.alt='';i.loading='lazy';p.textContent=x.n;
i.onerror=function(){a.remove();if(!f.children.length)c.remove()};
a.appendChild(i);a.appendChild(p);f.appendChild(a)});
s.appendChild(c)}
l.unshift({u:u,n:t.textContent.trim().replace(/\s*5\s*ml$/i,''),i:m.content});
try{localStorage.setItem(K,JSON.stringify(l.slice(0,5)))}catch(x){}}
var e=d.createElement('style');
e.textContent='#tdvis{margin-top:48px;padding-top:28px;border-top:1px solid #e6e1d9}'
+'#tdvis h2{margin:0 0 18px;font-family:"Cormorant Garamond",Georgia,serif;font-size:28px;font-weight:500;line-height:1.1;color:#1a1714}'
+'#tdvis div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}'
+'#tdvis a{color:#1a1714;text-decoration:none;font-size:15px;line-height:1.35}'
+'#tdvis a:hover span,#tdvis a:focus-visible span{text-decoration:underline;text-underline-offset:3px}'
+'#tdvis img{display:block;width:100%;aspect-ratio:1;object-fit:cover;margin-bottom:10px}'
+'@media(min-width:960px){#tdvis{margin-left:5%;margin-right:5%}}'
+'@media(max-width:639px){#tdvis{margin-top:32px}#tdvis div{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}}';
d.head.appendChild(e);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',armar);else armar();
})(window,document);
/* Teng Decant: pagina de cada perfume. Para que sirve, datos de compra y descripcion plegada. Sale solo en los perfumes nuevos. */
(function(w,d){
var API='/v4/product/category?filter_page=0&filter_order=4&filter_categories%5B%5D=';
var BASE='https://sebastianteng.github.io/teng-decant-fotos/';
/* letra: categoria de la tienda. Mayuscula = clima, minuscula = ocasion */
var CAT={C:4536299,T:4536300,F:4536298,t:4536291,o:4536292,g:4536293,n:4536294,c:4536295};
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function frase(s){
function h(l){return s.indexOf(l)>=0}
var k=[],o=[];
if(h('C')&&h('T')&&h('F'))k.push('Todo el año');
else{if(h('C'))k.push('Calor');if(h('T'))k.push(k.length?'templado':'Templado');if(h('F'))k.push(k.length?'frío':'Frío')}
if(h('t'))o.push('Uso diario');else{if(h('o'))o.push('Oficina');if(h('g'))o.push('gym')}
if(h('n'))o.push('noche');if(h('c'))o.push('citas');
o=o.slice(0,2);if(o[0])o[0]=o[0].charAt(0).toUpperCase()+o[0].slice(1);
return[k.join(' y '),o.join(' y ')].filter(Boolean).join(' · ')}
/* perfume que no esta en la lista: preguntarle a la tienda (trae primero lo mas nuevo). Queda recordado mientras dura la visita */
function preguntar(id){
var K='tdusos'+id,g;try{g=sessionStorage.getItem(K)}catch(x){}
if(g)return Promise.resolve(g);
var r='',mal=false,p=Promise.resolve();
Object.keys(CAT).forEach(function(l){p=p.then(function(){return w.fetch(API+CAT[l],{credentials:'same-origin'}).then(function(z){return z.json()}).then(function(j){
var a=Array.isArray(j)?j:Array.isArray(j.data)?j.data:(j.data&&j.data.data)||[];
if(a.some(function(z){return String(z.idProductos)===id}))r+=l}).catch(function(){mal=true})})});
return p.then(function(){if(r&&!mal)try{sessionStorage.setItem(K,r)}catch(x){}return r})}
function producto(){
var f=d.getElementById('add_to_cart-form'),i=f&&f.querySelector('input[name="product"]'),pr=d.querySelector('.product-vip__right-container .product-vip__price');
if(!f||!i||!pr||d.getElementById('tdpr'))return;
var id=i.value;
/* "Inspirado en": lo que diga la descripcion. Si el perfume esta en notas.css manda ese (va en body, este en html) */
var ds=[].filter.call(d.querySelectorAll('.product-vip__description'),function(c){return c.textContent.trim()})[0];
if(ds){var cp=ds.cloneNode(true);[].forEach.call(cp.querySelectorAll('p,div,li,br'),function(z){z.parentNode.insertBefore(d.createTextNode('\n'),z);z.parentNode.insertBefore(d.createTextNode('\n'),z.nextSibling)});
var mi=cp.textContent.match(/(?:^|\n|\.)\s*(?:dupe(?:\s+de)?|inspirad[oa]\s+en)\s*:?\s*([^.;|\n]{2,80})/i);
if(mi&&!/^[a-zà-ÿ]/.test(mi[1]))d.documentElement.style.setProperty('--ins',JSON.stringify('Inspirado en '+mi[1].replace(/\s+/g,' ').trim()))}
d.documentElement.classList.add('tdpr');
var u=el('p');u.id='tdpr';pr.parentNode.insertBefore(u,pr.nextSibling);
w.fetch(BASE+'usos.json').then(function(r){return r.json()}).catch(function(){return{}}).then(function(j){return j[id]||preguntar(id)}).then(function(s){u.textContent=frase(s||'')});
var l=el('ul','tdpr-d');['15% OFF con 3 o más','100% original','Envío gratis a sucursal desde $45.000','Pago por transferencia'].forEach(function(t){l.appendChild(el('li','',t))});f.appendChild(l);
var li=l.firstChild,ca=d.getElementById('cart-sidenav');llevar(li);
if(ca)new MutationObserver(function(){llevar(li)}).observe(ca,{childList:true,subtree:true,characterData:true});
[].forEach.call(d.querySelectorAll('.product-vip__description'),function(c){
if(!c.textContent.trim())return;
var x=el('details','tdpr-t');x.appendChild(el('summary','','Descripción'));
var b=el('div');while(c.firstChild)b.appendChild(c.firstChild);x.appendChild(b);c.appendChild(x);
/* sin ficha de notas todavia: la descripcion queda abierta */
function ver(){if(!/url\(/.test(w.getComputedStyle(c,'::before').backgroundImage))x.open=true}
if(d.readyState==='complete')ver();else w.addEventListener('load',ver)})}
/* primer renglon: cuanto falta para el 15%, segun lo que hay en el carrito (el descuento lo aplica carrito.js) */
function llevar(li){
var n=0;[].forEach.call(d.querySelectorAll('#cart-sidenav .cart-sidenav__product-qty'),function(e){n+=parseInt(e.textContent,10)||0});
var t=n===1?'Con 2 más, 15% OFF':n===2?'Con 1 más, 15% OFF':'15% OFF con 3 o más';
if(li.textContent!==t)li.textContent=t}
var I=function(p){return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\' fill=\'none\' stroke=\'%236b4a2e\' stroke-width=\'1.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E'+p+'%3C/svg%3E")'};
var e=d.createElement('style');
e.textContent='html.tdpr .product-vip__breadcrumb{display:none}'
+'#tdpr{margin:12px 0 0;font-size:15px;line-height:1.45;color:#1a1714;min-height:22px}'
+'html.tdpr .product-vip__fields{margin-top:22px}'
+'html.tdpr .product-vip__right-container #add_to_cart-form::before,html.tdpr .product-vip__right-container #add_to_cart-form::after{display:none!important}'
+'.tdpr-d{list-style:none;margin:20px 0 0;padding:16px 0;border:solid #e6e1d9;border-width:1px 0;font-size:14px;line-height:22px;color:#1a1714}'
+'.tdpr-d li{padding-left:34px;background:0 0/22px no-repeat}.tdpr-d li+li{margin-top:12px}'
+'.tdpr-d li:nth-child(1){font-weight:500;background-image:'+I('%3Cpath d=\'M4 16V5h11l13 13-11 11z\'/%3E%3Ccircle cx=\'10\' cy=\'11\' r=\'2\'/%3E')+'}'
+'.tdpr-d li:nth-child(2){background-image:'+I('%3Cpath d=\'M16 3l10 4v8c0 7-4.5 11.5-10 14C10.5 26.5 6 22 6 15V7z\'/%3E%3Cpath d=\'M11.5 16l3 3 6-6.5\'/%3E')+'}'
+'.tdpr-d li:nth-child(3){background-image:'+I('%3Cpath d=\'M3 8h16v14H3zM19 13h6l4 5v4H19z\'/%3E%3Ccircle cx=\'9\' cy=\'24\' r=\'2.5\'/%3E%3Ccircle cx=\'23.5\' cy=\'24\' r=\'2.5\'/%3E')+'}'
+'.tdpr-d li:nth-child(4){background-image:'+I('%3Cpath d=\'M4 13L16 5l12 8zM7 13v11M13 13v11M19 13v11M25 13v11M4 27h24\'/%3E')+'}'
+'.tdpr-t summary{cursor:pointer;padding:12px 0;font-size:15px;font-weight:500;color:#1a1714}.tdpr-t>div{padding-bottom:12px}'
/* orden: acordes, notas, descripcion */
+'@media(min-width:960px){html.tdpr .product-vip__container>div>.product-vip__description{direction:rtl;grid-template-rows:auto auto}'
+'html.tdpr .product-vip__container>div>.product-vip__description>*{direction:ltr;grid-column:1/-1;grid-row:2}'
+'html.tdpr .product-vip__description::before{grid-row:1;margin:0 0 16px}html.tdpr .product-vip__description::after{grid-row:1}}'
+'@media(max-width:959px){html.tdpr .product-vip__description{display:flex;flex-direction:column;height:auto}'
+'html.tdpr .product-vip__description.uk-visible\\@m{display:none!important}'
+'html.tdpr .product-vip__description::after{order:-2;margin:0 0 16px}html.tdpr .product-vip__description::before{order:-1;margin:0 0 12px}'
+'html.tdpr section.product-vip{padding-top:16px;margin-top:0}'
+'html.tdpr .product-vip__left-container>.uk-grid{display:flex;flex-wrap:nowrap;gap:10px;margin:0}'
+'html.tdpr .product-vip__left-container>.uk-grid>div{padding:0!important;margin:0!important}'
+'html.tdpr .product-vip__left-container>.uk-grid>div:has(.product__vip-images-grid-wrapper){width:auto;flex:1;min-width:0}'
+'html.tdpr .product-vip__left-container>.uk-grid>div:has(.product-vip__images-grid-horizontal){width:58px;flex:none}'
+'html.tdpr .product-vip__images-scroll-container-horizontal,html.tdpr .product-vip__images-grid-horizontal{height:auto;padding:0;margin:0;overflow:visible}'
+'html.tdpr .product-vip__images-grid-horizontal .product-vip__images-grid-list{flex-direction:column;gap:8px;margin:0;padding:0}'
+'html.tdpr .product-vip__images-grid-horizontal .product-vip__images-grid-list-item{width:58px;height:58px;min-width:0;margin:0;padding:0}'
+'html.tdpr .product-vip__images-grid-horizontal img{width:58px;height:58px}'
+'html.tdpr .product-vip__container>.product-vip__right-container{margin-top:18px!important}'
+'html.tdpr h1.product-vip__title{font-size:36px!important;margin:0}html.tdpr h1.product-vip__title::after{margin-top:6px}'
+'html.tdpr .product-vip__price{margin:10px 0 0}}';
d.head.appendChild(e);
var ya=producto;
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ya);else ya();
})(window,document);
/* Teng Decant: la lupa busca en el combo (nombre, marca e "Inspirado en"), el telefono del pie abre WhatsApp y los generos dicen "Ver perfumes" */
(function(w,d){
function limpio(t){return (t||'').replace(/\s+/g,' ').trim()}
/* el combo carga sus perfumes solo: esperar a que esten y abrirlo con lo buscado */
function buscar(t){
var n=0,k=setInterval(function(){
var q=d.getElementById('tdt-q'),b=d.getElementById('tdt-abrir');
if(++n>300)return clearInterval(k);
if(!q||!b||!d.querySelector('#tdt .p'))return;
clearInterval(k);
q.value=t;
if(!d.querySelector('#tdt.full'))b.click();
q.dispatchEvent(new Event('input',{bubbles:true}))},100)}
function ir(t){location.href='/?q='+encodeURIComponent(t)}
/* con "atras" se vuelve a la portada: no reabrir lo ya cerrado */
function llegada(){
var t=limpio(new URLSearchParams(location.search).get('q'));
if(location.pathname!=='/'||!t||!d.getElementById('tdt'))return;
if(history.state&&history.state.tdq)return;
history.replaceState({tdq:1},'');
buscar(t)}
function armar(){
var f=d.querySelector('.header-search__form'),i=f&&f.querySelector('input[name="q"]');
if(i){
f.addEventListener('submit',function(e){var t=limpio(i.value);if(!t)return;e.preventDefault();e.stopImmediatePropagation();ir(t)},true);
/* sin resultados en la lista que se despliega: ofrecer la busqueda completa */
new MutationObserver(function(){
[].forEach.call(d.querySelectorAll('.autocomplete-no-suggestion'),function(c){
var t=limpio(i.value),a=c.querySelector('a.tdlu');
if(!t||a&&a.dataset.t===t)return;
a=d.createElement('a');a.className='tdlu';a.dataset.t=t;a.href='/?q='+encodeURIComponent(t);a.textContent='Ver parecidos a “'+t+'”';
a.addEventListener('mousedown',function(e){e.preventDefault()});
c.textContent='';c.appendChild(a)})}).observe(d.body,{childList:true,subtree:true})}
[].forEach.call(d.querySelectorAll('a[href^="sms:"]'),function(a){a.href='https://wa.me/549'+a.getAttribute('href').replace(/\D/g,'');a.rel='noopener'});
llegada()}
var e=d.createElement('style');
e.textContent='.autocomplete-no-suggestion{padding:0!important}.tdlu,.tdlu:hover{display:block;padding:14px 12px;color:#1a1714;font-size:15px;line-height:1.35;text-decoration:underline;text-underline-offset:3px}'
/* tapa el "VER DECANT" que viene dibujado en la foto */
+'.block-composed-images__item-link[href*="/por-genero/"] .block-composed-images__item-overlay{container-type:inline-size}'
+'.block-composed-images__item-link[href*="/por-genero/"] .block-composed-images__item-overlay::after{content:"VER PERFUMES";position:absolute;left:50%;top:67.2%;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:32%;height:10.4%;min-height:20px;padding:0 3cqw;background:#3d2a22;color:#fff;font:400 max(9px,3.9cqw)/1 "Work Sans",sans-serif;letter-spacing:.02em;white-space:nowrap}';
d.head.appendChild(e);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',armar);else armar();
})(window,document);
/* Teng Decant: "También te puede gustar" (comparten notas) al final de cada producto. Los datos salen de herramientas/generar_parecidos.js */
(function(w,d){
var J='https://sebastianteng.github.io/teng-decant-fotos/parecidos.json';
function armar(){
var s=d.querySelector('section.product-vip'),i=d.querySelector('#add_to_cart-form input[name="product"]');
if(!s||!i||d.getElementById('tdsim'))return;
w.fetch(J).then(function(r){return r.json()}).then(function(j){
var v=d.getElementById('tdvis'),ya=v?[].map.call(v.querySelectorAll('a'),function(a){return a.pathname}):[];
var l=(j.s[i.value]||[]).filter(function(x){return j.p[x[0]]&&ya.indexOf(j.p[x[0]][1])<0}).slice(0,4);
if(l.length<2||d.getElementById('tdsim'))return;
var c=d.createElement('div'),h=d.createElement('h2'),f=d.createElement('div');
c.id='tdsim';h.textContent='También te puede gustar';c.appendChild(h);c.appendChild(f);
l.forEach(function(x){
var p=j.p[x[0]],a=d.createElement('a'),g=d.createElement('img'),n=d.createElement('span');
a.href=p[1];g.src=j.img+p[2];g.alt='';g.loading='lazy';n.textContent=p[0];
g.onerror=function(){a.remove();if(!f.children.length)c.remove()};
a.appendChild(g);a.appendChild(n);f.appendChild(a)});
s.insertBefore(c,v)}).catch(function(){})}
var e=d.createElement('style');
e.textContent='#tdsim{margin-top:48px;padding-top:28px;border-top:1px solid #e6e1d9}'
+'#tdsim h2{margin:0 0 18px;font-family:"Cormorant Garamond",Georgia,serif;font-size:28px;font-weight:500;line-height:1.1;color:#1a1714}'
+'#tdsim div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}'
+'#tdsim a{color:#1a1714;text-decoration:none;font-size:15px;line-height:1.35}'
+'#tdsim a:hover span,#tdsim a:focus-visible span{text-decoration:underline;text-underline-offset:3px}'
+'#tdsim img{display:block;width:100%;aspect-ratio:1;object-fit:cover;margin-bottom:10px}'
+'@media(min-width:960px){#tdsim{margin-left:5%;margin-right:5%}}'
+'@media(max-width:639px){#tdsim{margin-top:32px}#tdsim div{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}}';
d.head.appendChild(e);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',armar);else armar();
})(window,document);
