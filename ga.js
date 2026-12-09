/* Google Analytics 4 – privacy-minimal setup for a children's study site.
   No Google Signals, no ad personalization, no user IDs, nothing typed by the child is sent. */
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-21EHFQPCTL', {
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});

(function(){
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html','') || 'index';
  function track(name, params){ try{ gtag('event', name, params || {}); }catch(e){} }
  window.track = track;

  // Games: wrap their global start/finish functions so each run is counted once.
  function wrap(fnName, eventName){
    var f = window[fnName];
    if (typeof f !== 'function' || f.__ga) return;
    var last = 0;
    var w = function(){
      var now = Date.now();
      if (now - last > 1500) { last = now; track(eventName, { game: page }); }
      return f.apply(this, arguments);
    };
    w.__ga = true;
    window[fnName] = w;
  }
  window.addEventListener('load', function(){
    wrap('start', 'game_start');
    wrap('finish', 'game_complete');
    wrap('summary', 'game_complete');
  });

  // Clicks on links/buttons that matter (cards, breadcrumbs, popups, restart).
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('a,button');
    if (!el) return;
    if (el.matches('a.card')) {
      track('open_game', { game: (el.getAttribute('href') || '').replace('.html',''), from: page });
    } else if (el.id === 'ttOpen') {
      track('open_timetable');
    } else if (el.id === 'exOpen') {
      track('open_exams');
    } else if (el.id === 'cdown') {
      track('open_exams', { via: 'countdown' });
    } else if (el.matches('a.crumb')) {
      track('breadcrumb_folder', { from: page });
    }
  }, true);

  // Hub folders (hash routing).
  if (page === 'index') {
    var sendFolder = function(){
      var h = location.hash.replace('#','');
      if (h) track('open_folder', { folder: h });
    };
    window.addEventListener('hashchange', sendFolder);
    if (location.hash) window.addEventListener('load', sendFolder);
  }
})();
