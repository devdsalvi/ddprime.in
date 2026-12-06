(function () {
  'use strict';
  var one = function (selector, root) { return (root || document).querySelector(selector); };
  var all = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var whatsappNumber = '917597616454';

  var year = one('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  var menuButton = one('#menu-toggle');
  var nav = one('#primary-nav');
  function closeMenu() {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  }
  if (menuButton && nav) {
    menuButton.addEventListener('click', function () {
      var expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!expanded));
      menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !expanded);
    });
    all('a', nav).forEach(function (link) { link.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.matchMedia('(min-width: 761px)').matches) closeMenu();
    });
  }

  var serviceSelect = one('#service');
  all('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (serviceSelect) serviceSelect.value = link.getAttribute('data-service');
    });
  });

  var form = one('#enquiry-form');
  if (!form) return;
  var status = one('#form-status');
  function validateField(id, errorId, message, valid) {
    var field = one('#' + id);
    var error = one('#' + errorId);
    if (!field || !error) return true;
    error.textContent = valid ? '' : message;
    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    if (valid) field.removeAttribute('aria-describedby');
    else field.setAttribute('aria-describedby', errorId);
    return valid;
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = one('#full-name').value.trim();
    var rawPhone = one('#mobile').value.trim();
    var phone = rawPhone.replace(/[\s()-]/g, '');
    var service = serviceSelect.value;
    var details = one('#details').value.trim();
    var phoneDigits = phone.replace(/^\+91/, '').replace(/^91(?=\d{10}$)/, '');
    var validName = validateField('full-name', 'name-error', 'Please enter your name.', name.length >= 2);
    var validPhone = validateField('mobile', 'phone-error', 'Enter a valid 10-digit Indian mobile number.', /^[6-9]\d{9}$/.test(phoneDigits));
    var validService = validateField('service', 'service-error', 'Please select a service.', Boolean(service));
    if (!validName || !validPhone || !validService) {
      var firstInvalid = one('[aria-invalid="true"]', form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    var message = 'Hi DD PRIME, I would like to enquire about: ' + service +
      '\nName: ' + name + '\nWhatsApp: ' + phoneDigits +
      (details ? '\nRequirement: ' + details : '');
    var url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
    var opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (status) status.textContent = opened
      ? 'WhatsApp opened in a new tab. Review your message and press Send.'
      : 'Your browser blocked the new tab. Please allow pop-ups or use the WhatsApp link on this page.';
  });
}());