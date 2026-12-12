/* MSK - Editor fotografico locale, senza librerie esterne. */
function openPhotoEditor(i,file){
  const product=products[i], url=URL.createObjectURL(file), image=new Image();
  image.onerror=()=>{URL.revokeObjectURL(url);alert('Foto non leggibile.');};
  image.onload=()=>{
    URL.revokeObjectURL(url);
    if(!product||products[i]!==product)return;
    const modal=document.createElement('div');modal.className='photo-editor';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Modifica foto');
    modal.innerHTML=`<div class="photo-editor-inner"><h2>Modifica foto</h2><div class="photo-editor-layout"><div><canvas width="480" height="360" aria-label="Anteprima ritaglio rettangolare 4:3"></canvas><p>Trascina la foto per centrarla.</p></div><div class="photo-editor-controls"><label>Zoom <input data-zoom type="range" min="1" max="4" step="0.05" value="1"></label><label>Luminosità <input data-light type="range" min="60" max="160" step="5" value="100"></label><div class="photo-editor-buttons"><button data-left>↶ 90°</button><button data-right>↷ 90°</button></div><button class="secondary" data-reset>Ripristina regolazioni</button><button class="advance" data-save>Salva foto</button><button class="secondary" data-cancel>Annulla</button></div></div></div>`;
    document.body.appendChild(modal);
    const canvas=modal.querySelector('canvas'),ctx=canvas.getContext('2d'),zoom=modal.querySelector('[data-zoom]'),light=modal.querySelector('[data-light]');
    let angle=0,x=0,y=0,drag=null;const W=480,H=360;
    function draw(){const swap=angle%180!==0,w=swap?image.height:image.width,h=swap?image.width:image.height,k=Math.max(W/w,H/h)*Number(zoom.value);const mx=Math.max(0,(w*k-W)/2),my=Math.max(0,(h*k-H)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));ctx.save();ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.translate(W/2+x,H/2+y);ctx.rotate(angle*Math.PI/180);ctx.drawImage(image,-image.width*k/2,-image.height*k/2,image.width*k,image.height*k);ctx.restore();const b=Number(light.value)/100;if(b!==1){const data=ctx.getImageData(0,0,W,H);for(let j=0;j<data.data.length;j+=4){data.data[j]*=b;data.data[j+1]*=b;data.data[j+2]*=b;}ctx.putImageData(data,0,0);}}
    function start(e){if(e.button!==undefined&&e.button!==0)return;drag={x:e.clientX,y:e.clientY};if(canvas.setPointerCapture&&e.pointerId!==undefined)canvas.setPointerCapture(e.pointerId);if(e.preventDefault)e.preventDefault();}
    function move(e){if(!drag)return;const r=canvas.getBoundingClientRect();x+=(e.clientX-drag.x)*W/r.width;y+=(e.clientY-drag.y)*H/r.height;drag={x:e.clientX,y:e.clientY};draw();if(e.preventDefault)e.preventDefault();}
    function stop(){drag=null;}
    if(window.PointerEvent){canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);}else{canvas.addEventListener('touchstart',e=>{start(e.touches[0]);if(e.preventDefault)e.preventDefault();},{passive:false});canvas.addEventListener('touchmove',e=>{const t=e.touches[0];if(drag){const r=canvas.getBoundingClientRect();x+=(t.clientX-drag.x)*W/r.width;y+=(t.clientY-drag.y)*H/r.height;drag={x:t.clientX,y:t.clientY};draw();}if(e.preventDefault)e.preventDefault();},{passive:false});canvas.addEventListener('touchend',stop);canvas.addEventListener('touchcancel',stop);canvas.addEventListener('mousedown',start);canvas.addEventListener('mousemove',move);canvas.addEventListener('mouseup',stop);canvas.addEventListener('mouseleave',stop);}
    zoom.oninput=light.oninput=draw;
    modal.querySelector('[data-left]').onclick=()=>{angle=(angle+270)%360;x=y=0;draw();};modal.querySelector('[data-right]').onclick=()=>{angle=(angle+90)%360;x=y=0;draw();};
    modal.querySelector('[data-reset]').onclick=()=>{angle=x=y=0;zoom.value=1;light.value=100;draw();};
    modal.querySelector('[data-cancel]').onclick=()=>modal.remove();
    modal.querySelector('[data-save]').onclick=()=>{if(products[i]!==product){modal.remove();return;}const old=product.photo;try{product.photo=canvas.toDataURL('image/jpeg',.82);if(!saveProducts()){product.photo=old;return;}modal.remove();render();}catch(e){product.photo=old;alert('Impossibile salvare la foto.');}};
    draw();
  };image.src=url;
}
