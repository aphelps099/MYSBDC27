/* Manual carousel. No autoplay; without JS all quotes remain visible. */
(function(){
var root=document.querySelector('[data-quotes]');if(!root)return;
var slides=Array.from(root.querySelectorAll('.sq-slide'));
var prev=Array.from(root.querySelectorAll('[data-quote-prev]')),next=Array.from(root.querySelectorAll('[data-quote-next]'));
var count=Array.from(root.querySelectorAll('.sq-count')),current=0,start=null;
if(slides.length<2||!prev.length||!next.length)return;
function show(index){current=(index+slides.length)%slides.length;slides.forEach(function(slide,n){var active=n===current;slide.classList.toggle('is-active',active);slide.setAttribute('aria-hidden',String(!active));slide.inert=!active;});count.forEach(function(c){c.textContent=(current+1)+' / '+slides.length;c.setAttribute('aria-label',slides[current].getAttribute('aria-label'));});}
prev.forEach(function(b){b.addEventListener('click',function(){show(current-1);prev[current].focus({preventScroll:true})})});
next.forEach(function(b){b.addEventListener('click',function(){show(current+1);next[current].focus({preventScroll:true})})});
root.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));(e.key==='ArrowRight'?next:prev)[current].focus({preventScroll:true})}});
root.addEventListener('touchstart',function(e){start={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
root.addEventListener('touchcancel',function(){start=null},{passive:true});
root.addEventListener('touchend',function(e){if(!start)return;var dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;start=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));},{passive:true});
root.classList.add('is-ready');show(0);
})();
