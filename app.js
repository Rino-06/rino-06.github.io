(function(){
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('sidebarOverlay');
  var toggleBtn = document.getElementById('sidebarToggle');
  var mobileBtn = document.getElementById('mobileMenuBtn');
  var themeToggle = document.getElementById('themeToggle');

  /* ---- theme (light/dark) ---- */
  function currentTheme(){
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
  function updateThemeLabel(){
    if(!themeToggle) return;
    var label = currentTheme() === 'light' ? 'Koyu moda geç' : 'Açık moda geç';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.title = label;
  }
  updateThemeLabel();
  if(themeToggle){
    themeToggle.addEventListener('click', function(){
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('rino-theme', next);
      updateThemeLabel();
      if(typeof window.__rinoUpdateAccent === 'function') window.__rinoUpdateAccent();
    });
  }

  /* ---- desktop collapse ---- */
  if(sidebar && localStorage.getItem('rino-sidebar-collapsed') === '1'){
    sidebar.classList.add('collapsed');
  }
  if(toggleBtn && sidebar){
    toggleBtn.addEventListener('click', function(){
      sidebar.classList.toggle('collapsed');
      localStorage.setItem('rino-sidebar-collapsed', sidebar.classList.contains('collapsed') ? '1' : '0');
    });
  }

  /* ---- mobile open/close ---- */
  function closeMobile(){
    if(sidebar) sidebar.classList.remove('mobile-open');
    if(overlay) overlay.classList.remove('show');
  }
  if(mobileBtn && sidebar){
    mobileBtn.addEventListener('click', function(){
      sidebar.classList.toggle('mobile-open');
      if(overlay) overlay.classList.toggle('show');
    });
  }
  if(overlay){ overlay.addEventListener('click', closeMobile); }

  /* ---- active nav link ---- */
  var page = document.body.getAttribute('data-page');
  var navLinks = document.querySelectorAll('.nav-link[data-nav]');
  for(var i = 0; i < navLinks.length; i++){
    if(navLinks[i].getAttribute('data-nav') === page) navLinks[i].classList.add('active');
  }

  /* ---- app search ---- */
  var input = document.getElementById('appSearch');
  var grid = document.getElementById('moduleGrid');
  if(input && grid){
    var empty = document.getElementById('emptyState');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.module'));

    function filterCards(){
      var q = input.value.trim().toLowerCase();
      var visibleCount = 0;
      cards.forEach(function(card){
        var name = card.getAttribute('data-name') || '';
        var title = card.querySelector('h3').textContent.toLowerCase();
        var match = name.indexOf(q) !== -1 || title.indexOf(q) !== -1;
        card.style.display = match ? '' : 'none';
        if(match) visibleCount++;
      });
      if(empty) empty.style.display = visibleCount === 0 ? 'block' : 'none';
    }
    input.addEventListener('input', filterCards);

    window.addEventListener('keydown', function(e){
      if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){
        e.preventDefault();
        input.focus();
      }
    });
  }

  /* ---- contact form ---- */
  var form = document.getElementById('contactForm');
  var contactGrid = document.getElementById('contactGrid');
  var contactResult = document.getElementById('contactResult');
  var resultTitle = document.getElementById('resultTitle');
  var resultText = document.getElementById('resultText');
  var resultHome = document.getElementById('resultHome');
  var resultRetry = document.getElementById('resultRetry');

  function showContactResult(success){
    if(!contactResult) return;
    if(contactGrid) contactGrid.hidden = true;
    contactResult.hidden = false;
    contactResult.classList.remove('success', 'error');
    contactResult.classList.add(success ? 'success' : 'error');
    if(resultTitle) resultTitle.textContent = success ? 'Mesajınız iletildi' : 'Mesajınız gönderilemedi';
    if(resultText){
      resultText.textContent = success
        ? 'Teşekkürler! En kısa sürede size dönüş yapacağız.'
        : 'Bir sorun oluştu. Lütfen tekrar deneyin.';
    }
    if(resultHome) resultHome.hidden = !success;
    if(resultRetry) resultRetry.hidden = success;
  }

  if(window.location.search.indexOf('sent=1') !== -1){
    showContactResult(true);
  }

  if(form){
    var submitBtn = form.querySelector('.submit-btn');
    var defaultBtnText = submitBtn ? submitBtn.textContent : '';

    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(submitBtn){ submitBtn.disabled = true; submitBtn.textContent = 'Gönderiliyor…'; }

      fetch('https://formsubmit.co/ajax/hasdemirfatih@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          email: document.getElementById('email').value,
          message: document.getElementById('message').value,
          _subject: 'rino.tr iletişim formu'
        })
      })
        .then(function(res){ if(!res.ok) throw new Error('request failed'); return res.json(); })
        .then(function(){ form.reset(); showContactResult(true); })
        .catch(function(){ showContactResult(false); })
        .finally(function(){
          if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = defaultBtnText; }
        });
    });
  }

  /* ---- animated network background ---- */
  (function(){
    var canvas = document.getElementById('netbg');
    if(!canvas) return;
    var ctx = canvas.getContext('2d');
    var w, h, points;
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var accentRGB = '95,212,236';

    function updateAccent(){
      var v = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
      if(v) accentRGB = v;
    }
    updateAccent();
    window.__rinoUpdateAccent = updateAccent;

    function resize(){
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      var count = Math.max(24, Math.floor((w * h) / 42000));
      points = new Array(count).fill(0).map(function(){
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18
        };
      });
    }

    function step(){
      ctx.clearRect(0, 0, w, h);
      for(var i = 0; i < points.length; i++){
        var p = points[i];
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > w) p.vx *= -1;
        if(p.y < 0 || p.y > h) p.vy *= -1;
      }
      var maxDist = Math.min(160, w / 6);
      for(var i = 0; i < points.length; i++){
        for(var j = i + 1; j < points.length; j++){
          var dx = points[i].x - points[j].x;
          var dy = points[i].y - points[j].y;
          var dist = Math.sqrt(dx*dx + dy*dy);
          if(dist < maxDist){
            var alpha = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle = 'rgba(' + accentRGB + ',' + alpha + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      for(var i = 0; i < points.length; i++){
        ctx.fillStyle = 'rgba(' + accentRGB + ',0.5)';
        ctx.beginPath();
        ctx.arc(points[i].x, points[i].y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if(!prefersReduced) requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    resize();
    step();
  })();
})();
