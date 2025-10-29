(function(){
  if ('IntersectionObserver' in window === false) {
    // Fallback: show all
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('show'); });
    return;
  }
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

  function init(){
    document.querySelectorAll('.reveal').forEach(function(el){ observer.observe(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();


