const nav = document.querySelector('.nav-wrap');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const modal = document.querySelector('#bookingModal');
const closeModal = document.querySelector('.close-modal');

window.addEventListener('scroll', () => nav?.classList.toggle('scrolled', window.scrollY > 40));
menuToggle?.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => navLinks.classList.remove('open')));

function openBooking(roomName = '') {
  modal.classList.add('active');
  document.body.classList.add('modal-open');
  if (roomName) {
    const roomChoice = document.querySelector('#roomChoice');
    const bookingRoom = document.querySelector('#bookingRoom');
    if (roomChoice) roomChoice.value = roomName;
    if (bookingRoom) bookingRoom.value = roomName;
  }
  const checkin = document.querySelector('#checkin')?.value;
  const checkout = document.querySelector('#checkout')?.value;
  if (checkin) document.querySelector('#modalCheckin').value = checkin;
  if (checkout) document.querySelector('#modalCheckout').value = checkout;
}
function hideBooking() {
  modal.classList.remove('active');
  document.body.classList.remove('modal-open');
}
document.querySelectorAll('[data-book]').forEach(btn => btn.addEventListener('click', () => openBooking(btn.dataset.book)));
closeModal?.addEventListener('click', hideBooking);
modal?.addEventListener('click', event => { if (event.target === modal) hideBooking(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') hideBooking(); });

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const formatDate = date => date.toISOString().split('T')[0];
const checkinInput = document.querySelector('#checkin');
const checkoutInput = document.querySelector('#checkout');
const modalCheckin = document.querySelector('#modalCheckin');
const modalCheckout = document.querySelector('#modalCheckout');
if (checkinInput) { checkinInput.min = formatDate(today); checkinInput.value = formatDate(today); }
if (checkoutInput) { checkoutInput.min = formatDate(tomorrow); checkoutInput.value = formatDate(tomorrow); }
if (modalCheckin) modalCheckin.min = formatDate(today);
if (modalCheckout) modalCheckout.min = formatDate(tomorrow);

document.querySelector('#availabilityForm')?.addEventListener('submit', event => {
  event.preventState?.();
  event.preventDefault();
  openBooking(document.querySelector('#roomChoice')?.value || '');
});
document.querySelector('#bookingForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const reference = `HGN-DEMO-${Math.floor(100000 + Math.random() * 899999)}`;
  document.querySelector('#bookingForm').innerHTML = `
    <div class="success-box">
      <div class="success-icon">✓</div>
      <h2>Request received</h2>
      <p>Your enquiry reference is <strong>${reference}</strong>.</p>
      <p style="color:#69766f">Thank you for contacting Hotel Good News. This enquiry is not a confirmed reservation. Reception will contact you to confirm availability and next steps.</p>
      <button class="btn btn-dark" type="button" onclick="document.querySelector('.close-modal').click()">Close</button>
    </div>`;
});

document.querySelectorAll('.photo-filters button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.photo-filters button').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.photo-card').forEach(card => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

const lightbox = document.querySelector('#lightbox');
document.querySelectorAll('[data-full]').forEach(button => {
  button.addEventListener('click', () => {
    if (!lightbox) return;
    const image = lightbox.querySelector('img');
    image.src = button.dataset.full;
    image.alt = button.querySelector('img')?.alt || 'Hotel photo';
    lightbox.classList.add('active');
  });
});
lightbox?.querySelector('button')?.addEventListener('click', () => lightbox.classList.remove('active'));
lightbox?.addEventListener('click', event => { if (event.target === lightbox) lightbox.classList.remove('active'); });

document.querySelectorAll('[data-carousel]').forEach(carousel => {
  const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
  const dots = Array.from(carousel.querySelectorAll('.carousel-dot'));
  if (!slides.length) return;

  let current = 0;
  let timer = null;
  const interval = Number(carousel.dataset.interval || 5000);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const showSlide = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('active', slideIndex === current);
      slide.setAttribute('aria-hidden', slideIndex === current ? 'false' : 'true');
    });
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === current);
      dot.setAttribute('aria-current', dotIndex === current ? 'true' : 'false');
    });
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  const start = () => {
    stop();
    if (!reducedMotion) timer = window.setInterval(() => showSlide(current + 1), interval);
  };

  carousel.querySelector('[data-carousel-prev]')?.addEventListener('click', () => {
    showSlide(current - 1);
    start();
  });
  carousel.querySelector('[data-carousel-next]')?.addEventListener('click', () => {
    showSlide(current + 1);
    start();
  });
  dots.forEach((dot, index) => dot.addEventListener('click', () => {
    showSlide(index);
    start();
  }));

  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', event => {
    if (!carousel.contains(event.relatedTarget)) start();
  });
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      showSlide(current - 1);
      start();
    }
    if (event.key === 'ArrowRight') {
      showSlide(current + 1);
      start();
    }
  });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  showSlide(0);
  start();
});
