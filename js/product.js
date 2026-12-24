// Drafty Labs — product page: fills in the template named in ?t=
(() => {
  const products = {
    'glitch-fx':    { name: 'Glitch Photoshop Effect', price: '$9',  free: false },
    'vhs-text':     { name: 'VHS Text Photoshop Effect', price: 'Free', free: true },
    'grunge-type':  { name: 'Grungy Text Photoshop Effect', price: 'Free', free: true },
    'fluted-glass': { name: 'Fluted Glass Photoshop Effect', price: '$12', free: false },
    'blaze':        { name: 'Motion Blur + Gradient Effect Text Effect', price: '$9',  free: false },
    'xerox-print':  { name: 'Xerox Print Photoshop Effect', price: '$9',  free: false },
    'motion-blur':  { name: 'Motion Blur Photoshop Effect', price: '$9',  free: false },
  };

  const slug = new URLSearchParams(location.search).get('t');
  const p = products[slug];
  if (!p) { location.replace('index.html#library'); return; }

  document.title = `${p.name} — Drafty Labs`;
  const banner = document.getElementById('banner');
  banner.src = `assets/banners/${slug}.png`;
  banner.alt = `${p.name} preview`;
  document.getElementById('name').textContent = p.name;
  const price = document.getElementById('price');
  price.textContent = p.price;
  price.classList.toggle('price--free', p.free);
  document.getElementById('cta').textContent = p.free ? 'Download free' : `Buy for ${p.price}`;
})();
