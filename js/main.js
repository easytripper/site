(() => {
  const data = window.EASYTRIPPER_DATA || {products:[]};
  const products = data.products;
  const grid = document.getElementById('product-grid');
  const filters = document.getElementById('filters');
  const search = document.getElementById('product-search');
  const count = document.getElementById('product-count');
  const dialog = document.getElementById('product-dialog');
  const dialogContent = document.getElementById('dialog-content');
  const categories = ['همه محصولات', ...new Set(products.map(p=>p.category))];
  let activeCategory = 'همه محصولات';
  let query = '';

  const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderFilters(){
    filters.innerHTML = categories.map(c=>`<button class="filter-btn ${c===activeCategory?'active':''}" type="button" data-category="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join('');
  }
  function visibleProducts(){
    return products.filter(p=>(activeCategory==='همه محصولات'||p.category===activeCategory) && (p.name+' '+p.category).toLocaleLowerCase('fa').includes(query.toLocaleLowerCase('fa')));
  }
  function renderProducts(){
    const shown=visibleProducts();
    count.textContent=`${shown.length} محصول`;
    if(!shown.length){grid.innerHTML='<div class="empty-state">محصولی با این مشخصات پیدا نشد. عبارت دیگری را جست‌وجو کن.</div>';return;}
    grid.innerHTML=shown.map((p,i)=>`<article class="product-card reveal" data-id="${p.id}" tabindex="0" role="button" aria-label="جزئیات ${escapeHTML(p.name)}">
      <div class="product-image"><span class="product-index">${String(i+1).padStart(2,'0')} / ${String(shown.length).padStart(2,'0')}</span><img src="${p.images[0]}" alt="${escapeHTML(p.name)}" loading="lazy"><span class="product-arrow">↙</span></div>
      <div class="product-meta"><span>${escapeHTML(p.category)}</span><span>${p.images.length} تصویر</span></div>
      <h3>${escapeHTML(p.name)}</h3><p class="product-desc">${escapeHTML(p.description)}</p>
      <div class="product-actions"><button type="button" data-detail="${p.id}">جزئیات محصول ↙</button><a href="tel:09129557569">استعلام قیمت ↗</a></div>
    </article>`).join('');
    observeReveals();
  }
  function renderCategories(){
    const cats=[...new Set(products.map(p=>p.category))];
    document.getElementById('category-list').innerHTML=cats.map((c,i)=>`<div class="category-row" data-category="${escapeHTML(c)}" role="button" tabindex="0"><strong>${escapeHTML(c)}</strong><span>${String(i+1).padStart(2,'0')} &nbsp; ↙</span></div>`).join('');
  }
  let activeGalleryProduct = null;
  let activeGalleryIndex = 0;

  function updateGalleryImage(index){
    if(!activeGalleryProduct) return;
    const images = activeGalleryProduct.images;
    activeGalleryIndex = (index + images.length) % images.length;
    const mainImage = dialog.querySelector('#dialog-main-image');
    if(!mainImage) return;
    mainImage.src = images[activeGalleryIndex];
    mainImage.alt = `${activeGalleryProduct.name} - تصویر ${activeGalleryIndex + 1}`;
    const counter = dialog.querySelector('.gallery-counter');
    if(counter) counter.textContent = `${activeGalleryIndex + 1} / ${images.length}`;
    dialog.querySelectorAll('.gallery-thumbs button').forEach((button, i)=>{
      const selected = i === activeGalleryIndex;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
      if(selected) button.scrollIntoView({block:'nearest',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    const prev = dialog.querySelector('[data-gallery-prev]');
    const next = dialog.querySelector('[data-gallery-next]');
    if(prev) prev.disabled = images.length < 2;
    if(next) next.disabled = images.length < 2;
  }

  function openProduct(id){
    const p = products.find(x=>x.id===id);
    if(!p || !Array.isArray(p.images) || !p.images.length) return;
    activeGalleryProduct = p;
    activeGalleryIndex = 0;
    const thumbnails = p.images.length > 1 ? `
      <div class="gallery-thumbs" aria-label="تصاویر دیگر محصول">
        ${p.images.map((src,i)=>`<button type="button" class="${i===0?'active':''}" data-gallery-index="${i}" aria-label="نمایش تصویر ${i+1}" aria-pressed="${i===0}"><img src="${src}" alt="" loading="lazy" decoding="async"></button>`).join('')}
      </div>` : '';
    const galleryNav = p.images.length > 1 ? `
      <button class="gallery-nav gallery-prev" type="button" data-gallery-prev aria-label="تصویر قبلی">‹</button>
      <button class="gallery-nav gallery-next" type="button" data-gallery-next aria-label="تصویر بعدی">›</button>` : '';
    dialogContent.innerHTML = `
      <div class="dialog-gallery">
        <div class="gallery-viewer">
          <img id="dialog-main-image" src="${p.images[0]}" alt="${escapeHTML(p.name)} - تصویر 1" decoding="async">
          ${galleryNav}
          <span class="gallery-counter">1 / ${p.images.length}</span>
        </div>
        ${thumbnails}
      </div>
      <div class="dialog-info">
        <small>${escapeHTML(p.category)} · EASYTRIPPER</small>
        <h2>${escapeHTML(p.name)}</h2>
        <p>${escapeHTML(p.description)}</p>
        <p>برای اطلاع از قیمت روز، موجودی و جزئیات بیشتر با ما تماس بگیرید.</p>
        <a class="button button-dark" href="tel:09129557569">تماس برای استعلام <span>↗</span></a>
        <a class="text-link" style="margin-top:18px" href="https://www.digikala.com/seller/EY3CJ/#products" target="_blank" rel="noopener">مشاهده فروشگاه دیجی‌کالا ↗</a>
      </div>`;
    if(typeof dialog.showModal === 'function'){
      if(!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open','');
    }
    updateGalleryImage(0);
  }

  filters.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;activeCategory=b.dataset.category;renderFilters();renderProducts();});
  filters.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const b=e.target.closest('[data-category]');if(b){e.preventDefault();b.click();}}});
  search.addEventListener('input',()=>{query=search.value.trim();renderProducts();});
  grid.addEventListener('click',e=>{const detail=e.target.closest('[data-detail]');const card=e.target.closest('.product-card');if(detail)openProduct(detail.dataset.detail);else if(card)openProduct(card.dataset.id);});
  grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('product-card')){e.preventDefault();openProduct(e.target.dataset.id);}});
  dialog.addEventListener('click',e=>{
    if(e.target === dialog || e.target.closest('.dialog-close')){
      if(typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      return;
    }
    const thumb = e.target.closest('[data-gallery-index]');
    if(thumb){ updateGalleryImage(Number(thumb.dataset.galleryIndex)); return; }
    if(e.target.closest('[data-gallery-prev]')){ updateGalleryImage(activeGalleryIndex - 1); return; }
    if(e.target.closest('[data-gallery-next]')){ updateGalleryImage(activeGalleryIndex + 1); }
  });

  // Touch-friendly swipe navigation for the product gallery.
  let galleryTouchStart = null;
  dialog.addEventListener('touchstart', e=>{
    const viewer = e.target.closest('.gallery-viewer');
    if(!viewer || !activeGalleryProduct || activeGalleryProduct.images.length < 2) return;
    const touch = e.changedTouches[0];
    galleryTouchStart = {x:touch.clientX,y:touch.clientY};
  }, {passive:true});
  dialog.addEventListener('touchend', e=>{
    if(!galleryTouchStart || !activeGalleryProduct) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - galleryTouchStart.x;
    const dy = touch.clientY - galleryTouchStart.y;
    galleryTouchStart = null;
    if(Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25){
      updateGalleryImage(activeGalleryIndex + (dx < 0 ? 1 : -1));
    }
  }, {passive:true});

  dialog.addEventListener('close',()=>{activeGalleryProduct=null;activeGalleryIndex=0;});
  document.querySelectorAll('#category-list').forEach(el=>el.addEventListener('click',e=>{const row=e.target.closest('[data-category]');if(!row)return;activeCategory=row.dataset.category;renderFilters();renderProducts();document.getElementById('products').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));
  const menuBtn=document.querySelector('.menu-toggle'), nav=document.querySelector('.main-nav');
  menuBtn.addEventListener('click',()=>{const open=menuBtn.getAttribute('aria-expanded')!=='true';menuBtn.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}));
  function observeReveals(){
    const els=document.querySelectorAll('.product-card:not(.observed),.section-heading:not(.observed),.feature-copy:not(.observed),.story-copy:not(.observed),.value-item:not(.observed)');
    if(!('IntersectionObserver' in window)){els.forEach(el=>el.classList.add('visible','observed'));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target);}}),{threshold:.08});
    els.forEach(el=>{el.classList.add('reveal','observed');io.observe(el);});
  }
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();}});
  renderFilters();renderProducts();renderCategories();observeReveals();
})();