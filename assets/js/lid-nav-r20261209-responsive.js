(function(){
  var nav=document.getElementById('mainNav'),btn=document.getElementById('mobileToggle');
  if(!nav||!btn)return;
  var mq=window.matchMedia('(max-width:1200px)');
  function setOpen(open){
    nav.classList.toggle('nav-open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
    document.documentElement.classList.toggle('lid-nav-lock',open&&mq.matches);
    if(!open)nav.querySelectorAll('.nav-drop.is-open').forEach(function(d){d.classList.remove('is-open');var a=d.querySelector(':scope>a');if(a)a.setAttribute('aria-expanded','false');var c=d.querySelector('.nav-drop-toggle');if(c)c.setAttribute('aria-expanded','false');});
  }
  btn.addEventListener('click',function(){setOpen(!nav.classList.contains('nav-open'));});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var d=nav.querySelector('.nav-drop.is-open');
    if(d){d.classList.remove('is-open');var a=d.querySelector(':scope>a');if(a)a.setAttribute('aria-expanded','false');var c=d.querySelector('.nav-drop-toggle');if(c){c.setAttribute('aria-expanded','false');c.focus();}else if(a)a.focus();return;}
    if(nav.classList.contains('nav-open')){setOpen(false);btn.focus();}
  });
  mq.addEventListener('change',function(){if(!mq.matches)setOpen(false);});
  nav.querySelectorAll('.nav-drop').forEach(function(d){
    var a=d.querySelector(':scope>a');if(!a)return;
    var cb=document.createElement('button');cb.type='button';cb.className='nav-drop-toggle';
    cb.setAttribute('aria-label','Show '+a.textContent.replace('▾','').trim()+' menu');cb.setAttribute('aria-expanded','false');
    cb.innerHTML='<span aria-hidden="true">▾</span>';a.after(cb);
    cb.addEventListener('click',function(){var o=!d.classList.contains('is-open');d.classList.toggle('is-open',o);cb.setAttribute('aria-expanded',o?'true':'false');a.setAttribute('aria-expanded',o?'true':'false');});
    d.addEventListener('focusout',function(e){if(!mq.matches&&!d.contains(e.relatedTarget)){d.classList.remove('is-open');cb.setAttribute('aria-expanded','false');}});
  });
  nav.querySelectorAll('.nav-links a[href]').forEach(function(l){l.addEventListener('click',function(){if(mq.matches)setOpen(false);});});
})();

(function(){var mq=window.matchMedia('(max-width:640px)');function sync(){document.querySelectorAll('.footer details.footer-col').forEach(function(d){if(mq.matches)d.removeAttribute('open');else d.setAttribute('open','');});}sync();mq.addEventListener('change',sync);})();

(function(){
  var imgs=document.querySelectorAll('main img');
  imgs.forEach(function(img,i){
    var top=img.getBoundingClientRect().top;
    if(top<window.innerHeight*1.2&&i<2){img.setAttribute('fetchpriority','high');img.loading='eager';}
    else if(!img.hasAttribute('loading'))img.loading='lazy';
    img.decoding='async';
  });
})();

(function(){
  document.querySelectorAll('form').forEach(function(form){
    form.setAttribute('novalidate','');
    function msg(el){var id=(el.id||el.name)+'-err',m=document.getElementById(id);
      if(el.validity.valid){el.removeAttribute('aria-invalid');if(m)m.remove();return true;}
      el.setAttribute('aria-invalid','true');
      if(!m){m=document.createElement('p');m.id=id;m.className='lid-field-error';m.setAttribute('role','alert');
        var host=el.closest('fieldset')||el;host.insertAdjacentElement(host===el?'afterend':'beforeend',m);}
      el.setAttribute('aria-describedby',id);m.textContent=el.validationMessage;return false;}
    form.addEventListener('submit',function(e){var first=null;
      form.querySelectorAll('input,select,textarea').forEach(function(el){if(el.type==='hidden'||el.name==='bot-field')return;if(!msg(el)&&!first)first=el;});
      if(first){e.preventDefault();first.focus();}});
    form.addEventListener('change',function(e){if(e.target.hasAttribute('aria-invalid'))msg(e.target);});
  });
})();
