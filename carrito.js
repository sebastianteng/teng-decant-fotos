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
