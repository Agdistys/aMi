
(() => {
  const legend = document.querySelector('#t8-plans .t8-spectrum');
  const arrow = legend?.querySelector('.c7-fl');
  const threshold = legend?.querySelector('.t8-lg-se');
  const breach = legend?.querySelector('.t8-lg-br');
  if (!arrow || !threshold || !breach) return;
  let pending = false;
  let lastHeight = 0;
  let lastCenter = -1;
  function update() {
    pending = false;
    const box = arrow.getBoundingClientRect();
    if (!box.height) return;
    const center = Math.max(0, Math.min(box.height,
      (threshold.getBoundingClientRect().bottom + breach.getBoundingClientRect().top) / 2 - box.top));
    if (Math.abs(box.height - lastHeight) < .5 && Math.abs(center - lastCenter) < .5) return;
    lastHeight = box.height;
    lastCenter = center;
    arrow.style.setProperty('--axis-center', center + 'px');
    arrow.style.setProperty('--axis-green', (center * .65) + 'px');
    arrow.style.setProperty('--axis-white-a', Math.max(0, center - 2) + 'px');
    arrow.style.setProperty('--axis-white-b', Math.min(box.height, center + 2) + 'px');
    arrow.style.setProperty('--axis-red', (center + (box.height - center) * .35) + 'px');
    const stops=[[0,'#ffc545'],[center*.65/box.height,'#5dc877'],[Math.max(0,center-2)/box.height,'#fff'],[Math.min(box.height,center+2)/box.height,'#fff'],[(center+(box.height-center)*.35)/box.height,'#e23838'],[1,'#030305']];
    const image='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="'+box.height+'" viewBox="0 0 16 '+box.height+'"><defs><linearGradient id="axis" x1="0" y1="0" x2="0" y2="1">'+stops.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')+'</linearGradient></defs><rect width="16" height="'+box.height+'" fill="url(#axis)"/></svg>';
    arrow.style.setProperty('background-image','url("data:image/svg+xml,'+encodeURIComponent(image)+'")','important');
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  new ResizeObserver(schedule).observe(legend);
  document.addEventListener('toggle', schedule, true);
  addEventListener('resize', schedule, {passive:true});
  document.fonts?.ready.then(schedule);
  schedule();
})();
