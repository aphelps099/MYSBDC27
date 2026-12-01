/* Stories client quotes: a small manual carousel. Dots choose the slide; Left and Right arrow keys move between dots;
   a horizontal swipe on the band moves one slide. No autoplay. Without this script the quotes stack. */
(function(){
  var root=document.querySelector('[data-quotes]');
  if(!root)return;
  var slides=[].slice.call(root.querySelectorAll('.sq-slide'));
  var dots=[].slice.call(root.querySelectorAll('.sq-dot'));
  if(slides.length<2)return;
  var current=0;
  function show(i,focus){
    current=(i+slides.length)%slides.length;
    slides.forEach(function(s,n){
      var on=n===current;
      s.classList.toggle('is-active',on);
      if(on)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');
    });
    dots.forEach(function(d,n){d.setAttribute('aria-pressed',n===current?'true':'false');});
    if(focus)dots[current].focus();
  }
  dots.forEach(function(d,n){
    d.addEventListener('click',function(){show(n);});
    d.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){e.preventDefault();show(current+1,true);}
      else if(e.key==='ArrowLeft'){e.preventDefault();show(current-1,true);}
    });
  });
  var startX=null;
  root.addEventListener('touchstart',function(e){startX=e.touches[0].clientX;},{passive:true});
  root.addEventListener('touchend',function(e){
    if(startX===null)return;
    var dx=e.changedTouches[0].clientX-startX;startX=null;
    if(Math.abs(dx)>48)show(current+(dx<0?1:-1));
  },{passive:true});
  root.classList.add('is-ready');
  show(0);
})();
