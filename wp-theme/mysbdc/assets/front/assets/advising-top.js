/* Advising opening: the last word of "Advice for ..." changes every few seconds. The words not on
   show sit ghosted beside the headline. Stays still for visitors who ask for reduced motion. */
(function(){
  var word=document.querySelector('[data-ao-word]'),ghost=document.querySelector('[data-ao-ghost]');
  if(!word||!ghost||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var words=[word.textContent].concat([].map.call(ghost.children,function(s){return s.textContent})),i=0;
  setInterval(function(){
    if(document.hidden)return;
    word.classList.add('is-out');ghost.classList.add('is-out');
    setTimeout(function(){
      i=(i+1)%words.length;word.textContent=words[i];
      for(var n=0;n<ghost.children.length;n++)ghost.children[n].textContent=words[(i+1+n)%words.length];
      word.classList.remove('is-out');ghost.classList.remove('is-out');
    },260);
  },2800);
})();
