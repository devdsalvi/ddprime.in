(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var WA = '917597616454';

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  var toggle = $('#toggle');
  var nav = $('#nav');
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

    var links = $$('a', nav);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-42% 0px -52% 0px' });
      ['top', 'services', 'about', 'portfolio', 'process', 'contact'].forEach(function (id) {
        var section = document.getElementById(id);
        if (section) io.observe(section);
      });
    }
  }

  var serviceSelect = $('#service');
  $$('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (serviceSelect) serviceSelect.value = link.getAttribute('data-service');
    });
  });

  var form = $('#form');
  var note = $('#note');
  if (!form || !serviceSelect) return;

  function setError(id, message) {
    var field = document.getElementById(id);
    var error = $('#e-' + id);
    if (!field || !error) return !message;
    error.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) field.setAttribute('aria-describedby', 'e-' + id);
    else field.removeAttribute('aria-describedby');
    return !message;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = $('#name').value.trim();
    var phone = $('#phone').value.replace(/[\s-]/g, '');
    var service = serviceSelect.value;
    var message = $('#message').value.trim();

    var valid = [
      setError('name', name ? '' : 'Please enter your name.'),
      setError('phone', /^(\+?91)?[6-9]\d{9}$/.test(phone) ? '' : 'Enter a valid 10-digit Indian mobile number.'),
      setError('service', service ? '' : 'Please select a service.')
    ].every(Boolean);

    if (!valid) {
      var firstInvalid = $('[aria-invalid=true]', form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var enquiry = 'Hi DD PRIME, I would like to enquire about ' + service +
      '.\nName: ' + name + '\nWhatsApp: ' + phone +
      (message ? '\nMessage: ' + message : '');
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(enquiry);
    var opened = window.open(url, '_blank', 'noopener');
    if (note) {
      note.textContent = opened
        ? 'WhatsApp opened. Press Send there to deliver your enquiry.'
        : 'Your enquiry is ready. Please allow pop-ups and try again.';
    }
  });
}());