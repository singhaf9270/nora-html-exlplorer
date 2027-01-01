'use strict';

const { shortHash } = require('../utils/hash');

function buildReaderScript({ readerStrings, footnotes, bookUid, noteUid, meta, dark, initPalette, initCover, size, initWidth, initReadingMode, content, splitMarkedChaptersOnly, hasCustomCss, customCssText, options, fallbackPalette }) {
  return `(()=>{
  const S=${JSON.stringify(readerStrings)};
  const FN_LIST=${JSON.stringify(footnotes)};
  const FN_MAP=new Map(FN_LIST.map(f=>[String(f.num),f]));
  const HL_HEX={yellow:'#ffe066',green:'#8ce99a',blue:'#74c0fc',pink:'#faa2c1',purple:'#d0bfff'};
  const bookId=${JSON.stringify(bookUid)};
  const noteId=${JSON.stringify(noteUid)};
  // Copies state saved by older exports (keyed by content) to the stable key.
  function adoptKey(key,oldKey){try{if(localStorage.getItem(key)===null){const v=localStorage.getItem(oldKey);if(v!==null) localStorage.setItem(key,v)}}catch(e){}}
  const docLabel=${JSON.stringify(meta.docType)};
  const defaultPrefs={
    night:${dark ? 'true' : 'false'},
    palette:${JSON.stringify(initPalette)},
    cover:${JSON.stringify(initCover)},
    font:'default',
    size:${size},
    lh:'2.05',
    width:${JSON.stringify(initWidth)},
    readingMode:${JSON.stringify(initReadingMode)},
    hlColor:'yellow'
  };
  const sourceEl=document.querySelector('#chapters');
  const coverEl=document.querySelector('#coverSection');
  const raw=${JSON.stringify(content)};
  const splitMarkedChaptersOnly=${JSON.stringify(splitMarkedChaptersOnly)};
  const nf=n=>Number(n||0).toLocaleString(S.locale);
  const isRtl=getComputedStyle(document.documentElement).direction!=='ltr';
  const prev=document.querySelector('#prev'), next=document.querySelector('#next');
  const startBtn=document.querySelector('#startReadingBtn');
  startBtn.textContent=isRtl?(S.startReading+' ←'):(S.startReading+' →');

  /* ===== پنجره‌ها و پیام‌های خوانشگر (جایگزین alert و confirm و prompt) ===== */
  const toastEl=document.createElement('div');
  toastEl.className='nora-toast';
  toastEl.setAttribute('role','status');
  toastEl.setAttribute('aria-live','polite');
  document.body.append(toastEl);
  let toastTimer=null;
  function toast(text){
    toastEl.textContent=text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600);
  }
  let openDialog=null;
  function closeDialog(result){
    if(!openDialog) return;
    const d=openDialog;openDialog=null;
    d.el.remove();
    if(d.focus&&d.focus.focus) d.focus.focus({preventScroll:true});
    d.resolve(result);
  }
  // Resolves to null (cancelled), true, or the typed text when opts.input is set.
  function askDialog(opts){
    closeDialog(null);
    return new Promise(resolve=>{
      const el=document.createElement('div');el.className='nora-dialog';
      const box=document.createElement('div');box.className='nora-dialog-box';
      box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',opts.title);
      const title=document.createElement('div');title.className='nora-dialog-title';title.textContent=opts.title;box.append(title);
      if(opts.message){const p=document.createElement('p');p.className='nora-dialog-message';p.dir='auto';p.textContent=opts.message;box.append(p)}
      let input=null;
      if(opts.input){input=document.createElement('textarea');input.className='nora-dialog-input';input.rows=4;box.append(input)}
      const row=document.createElement('div');row.className='nora-dialog-actions';
      const add=(label,cls,ok)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',()=>closeDialog(ok?(input?input.value.trim():true):null));row.append(b);return b};
      add(opts.cancel||S.dialogCancel,'',false);
      const okBtn=add(opts.ok,'primary'+(opts.danger?' danger':''),true);
      box.append(row);el.append(box);
      el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el) closeDialog(null)});
      el.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();okBtn.click()}});
      openDialog={el,resolve,focus:document.activeElement};
      document.body.append(el);
      (input||okBtn).focus({preventScroll:true});
    });
  }

  const temp=document.createElement('div');
  temp.innerHTML=raw;
  const tocSource=temp.querySelector('.toc');
  const tocItems=document.querySelector('#tocItems');
  const coverTocLink=document.createElement('a');
  coverTocLink.href='#cover';
  coverTocLink.className='toc-cover-link';
  coverTocLink.textContent='📖 '+docLabel+' '+S.tocCoverSuffix;
  tocItems.append(coverTocLink);
  if(tocSource){
    [...tocSource.children].forEach(child=>{
      if(child.classList&&child.classList.contains('toc-title')) return;
      tocItems.append(child.cloneNode(true));
    });
    tocSource.remove();
  }
  let pages=[],chunk=null;
  for(const node of [...temp.childNodes]){
    if(node.nodeType===1&&(splitMarkedChaptersOnly ? node.hasAttribute('data-nora-chapter') : /^H[12]$/.test(node.tagName))){
      if(chunk&&chunk.childNodes.length) pages.push(chunk);
      chunk=document.createElement('div');
      chunk.className='article';
    }
    if(!chunk){chunk=document.createElement('div');chunk.className='article'}
    chunk.append(node);
  }
  if(chunk&&chunk.childNodes.length) pages.push(chunk);
  if(!pages.length){const d=document.createElement('div');d.className='article';d.innerHTML=raw;pages=[d]}
  pages.forEach((p,i)=>{
    const fnNums=[];
    const fnSeen=new Set();
    p.querySelectorAll('a.fn-link[data-fn-num]').forEach(a=>{
      const n=String(a.dataset.fnNum);
      if(!fnSeen.has(n)&&FN_MAP.has(n)){fnSeen.add(n);fnNums.push(n)}
    });
    if(fnNums.length){
      const fnAside=document.createElement('aside');
      fnAside.className='chapter-footnotes';
      fnAside.innerHTML='<div class="chapter-footnotes-title">✦ '+S.footnotesHeading+'</div><ol>'+
        fnNums.map(n=>{
          const item=FN_MAP.get(n);
          return '<li id="fn-'+item.num+'"><span class="fn-num">'+item.label+'</span><div class="fn-body">'+item.html+' <a class="fn-back" href="#'+item.firstRefId+'" title="'+S.footnoteBack+'">↩</a></div></li>';
        }).join('')+
      '</ol>';
      p.append(fnAside);
    }
    const section=document.createElement('section');
    section.className='chapter-page';
    section.dataset.index=i;
    const viewport=document.createElement('div');
    viewport.className='book-viewport';
    viewport.append(p);
    section.append(viewport);
    const foot=document.createElement('div');
    foot.className='chapter-footer';
    foot.innerHTML='<span>'+S.footerBrand+'</span><span>'+S.sectionWord+' '+nf(i+1)+' '+S.ofWord+' '+nf(pages.length)+'</span>';
    section.append(foot);
    sourceEl.append(section);
  });

  /* ===== پاپ‌آور تعاملی پاورقی‌ها ===== */
  const fnPop=document.querySelector('#fnPopover');
  const fnPopBadge=document.querySelector('#fnPopBadge');
  const fnPopBody=document.querySelector('#fnPopBody');
  const fnPopJump=document.querySelector('#fnPopJump');
  let activeFnLink=null, activeFnNum=null;
  const closeFnPop=()=>{
    fnPop.classList.remove('open');
    fnPop.setAttribute('aria-hidden','true');
    if(activeFnLink){activeFnLink.classList.remove('is-open');activeFnLink=null}
    activeFnNum=null;
  };
  document.querySelector('#fnPopClose').onclick=closeFnPop;
  fnPopJump.onclick=()=>{
    const num=activeFnNum;
    closeFnPop();
    if(!num) return;
    const el=all[current]&&all[current].querySelector('#fn-'+CSS.escape(String(num)));
    if(el){
      el.scrollIntoView({behavior:'smooth',block:'center'});
      el.classList.add('fn-flash');
      setTimeout(()=>el.classList.remove('fn-flash'),1600);
    }
  };
  sourceEl.addEventListener('click',e=>{
    const back=e.target.closest('a.fn-back');
    if(back){
      e.preventDefault();
      const targetId=(back.getAttribute('href')||'').slice(1);
      const refEl=targetId&&all[current]&&all[current].querySelector('#'+CSS.escape(targetId));
      if(refEl) refEl.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    const link=e.target.closest('a.fn-link[data-fn-num]');
    if(!link) return;
    e.preventDefault();
    e.stopPropagation();
    const num=String(link.dataset.fnNum);
    if(activeFnLink===link&&fnPop.classList.contains('open')){closeFnPop();return}
    const item=FN_MAP.get(num);
    if(!item) return;
    if(activeFnLink) activeFnLink.classList.remove('is-open');
    activeFnLink=link;activeFnNum=num;
    link.classList.add('is-open');
    fnPopBadge.textContent='✦ '+S.footnoteLabel+' '+item.label;
    fnPopBody.innerHTML=item.html;
    fnPop.classList.add('open');
    fnPop.setAttribute('aria-hidden','false');
    if(window.innerWidth>600){
      const rect=link.getBoundingClientRect();
      const pw=fnPop.offsetWidth||340, ph=fnPop.offsetHeight||150;
      let left=rect.left+(rect.width/2)-(pw/2);
      left=Math.max(12,Math.min(window.innerWidth-pw-12,left));
      let top=rect.bottom+10;
      if(top+ph>window.innerHeight-12) top=Math.max(12,rect.top-ph-10);
      fnPop.style.left=left+'px';
      fnPop.style.top=top+'px';
    }
  });
  document.addEventListener('click',e=>{
    if(fnPop.classList.contains('open')&&!fnPop.contains(e.target)&&!e.target.closest('a.fn-link')) closeFnPop();
  });

  sourceEl.querySelectorAll('img[data-fallback-name]').forEach(img=>{
    img.onerror=function(){
      const span=document.createElement('span');
      span.className='md-img-missing';
      const remote=this.dataset.remoteUrl||'';
      if(remote){
        span.textContent=S.imgRemoteFail;
        const a=document.createElement('a');
        a.href=remote;a.target='_blank';a.rel='noopener noreferrer';
        a.textContent=S.imgRemoteOpen;
        span.append(a);
      }else{
        span.textContent=S.imgLocalFailPre+(this.dataset.fallbackName||'')+S.imgLocalFailPost;
      }
      this.replaceWith(span);
    };
  });

  function dataUrlToBlobUrl(dataUrl){
    try{
      const parts=dataUrl.split(','), mime=(parts[0].match(/:(.*?);/)||[])[1]||'application/pdf';
      const bin=atob(parts[1]), bytes=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes],{type:mime}));
    }catch(e){return dataUrl}
  }
  sourceEl.querySelectorAll('details.md-pdf-details').forEach(det=>{
    det.addEventListener('toggle',()=>{
      if(!det.open) return;
      const frame=det.querySelector('iframe[data-pdf-src]');
      if(frame&&!frame.src){
        const rawSrc=frame.dataset.pdfSrc||'';
        frame.src=rawSrc.startsWith('data:')?dataUrlToBlobUrl(rawSrc):rawSrc;
      }
    });
  });

  const lightbox=document.querySelector('#lightbox'), lbImg=document.querySelector('#lightboxImg'), lbOpen=document.querySelector('#lightboxOpen');
  const closeLb=()=>{lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true')};
  lightbox.onclick=e=>{if(e.target===lbOpen)return;closeLb()};
  document.querySelector('#lightboxClose').onclick=closeLb;
  sourceEl.addEventListener('click',e=>{
    const img=e.target.closest('img.md-zoomable');
    if(!img) return;
    const full=img.dataset.fullSrc||img.src;
    lbImg.src=full;lbImg.alt=img.alt||'';
    if(full.startsWith('http://')||full.startsWith('https://')){lbOpen.href=full;lbOpen.style.display='inline-block'}
    else{lbOpen.style.display='none'}
    lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');
  });

  /* ===== لایت‌باکس زوم برداری واقعی برای Mermaid و فرمول‌های LaTeX ===== */
  const mmdLb=document.querySelector('#mmdLightbox');
  const mmdStage=document.querySelector('#mmdLbStage');
  const mmdCanvas=document.querySelector('#mmdLbCanvas');
  const mmdPct=document.querySelector('#mmdZoomPct');
  let mmdScale=1, mmdTx=0, mmdTy=0, mmdDrag=false, mmdMoved=false, mmdStartX=0, mmdStartY=0;
  let mmdMode='svg', mmdBaseW=600, mmdBaseH=400, mmdBaseFont=26;
  const applyMmdTransform=()=>{
    mmdCanvas.style.transform='translate('+Math.round(mmdTx)+'px,'+Math.round(mmdTy)+'px)';
    if(mmdMode==='svg'){
      const svg=mmdCanvas.querySelector('svg');
      if(svg){
        svg.style.width=Math.round(mmdBaseW*mmdScale)+'px';
        svg.style.height=Math.round(mmdBaseH*mmdScale)+'px';
        svg.style.maxWidth='none';
        svg.style.maxHeight='none';
      }
    }else if(mmdMode==='math'){
      mmdCanvas.style.fontSize=(mmdBaseFont*mmdScale).toFixed(1)+'px';
    }
    mmdPct.textContent=Math.round(mmdScale*100)+'%';
  };
  const resetMmdView=()=>{mmdScale=1;mmdTx=0;mmdTy=0;applyMmdTransform()};
  const closeMmdLb=()=>{
    mmdLb.classList.remove('open');
    mmdLb.setAttribute('aria-hidden','true');
    mmdCanvas.innerHTML='';
    mmdCanvas.style.fontSize='';
  };
  const setMmdScale=next=>{mmdScale=Math.max(0.4,Math.min(5,next));applyMmdTransform()};
  document.querySelector('#mmdZoomIn').onclick=()=>setMmdScale(mmdScale+0.25);
  document.querySelector('#mmdZoomOut').onclick=()=>setMmdScale(mmdScale-0.25);
  document.querySelector('#mmdZoomReset').onclick=resetMmdView;
  document.querySelector('#mmdLbClose').onclick=closeMmdLb;
  mmdStage.addEventListener('wheel',e=>{
    e.preventDefault();
    setMmdScale(mmdScale+(e.deltaY<0?0.18:-0.18));
  },{passive:false});
  mmdStage.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    mmdDrag=true;mmdMoved=false;mmdStartX=e.clientX-mmdTx;mmdStartY=e.clientY-mmdTy;
    mmdStage.classList.add('dragging');
    try{mmdStage.setPointerCapture(e.pointerId)}catch(err){}
  });
  mmdStage.addEventListener('pointermove',e=>{
    if(!mmdDrag) return;
    const nx=e.clientX-mmdStartX, ny=e.clientY-mmdStartY;
    if(Math.abs(nx-mmdTx)>3||Math.abs(ny-mmdTy)>3) mmdMoved=true;
    mmdTx=nx;mmdTy=ny;applyMmdTransform();
  });
  const endMmdDrag=e=>{
    if(!mmdDrag) return;
    mmdDrag=false;mmdStage.classList.remove('dragging');
    try{mmdStage.releasePointerCapture(e.pointerId)}catch(err){}
  };
  mmdStage.addEventListener('pointerup',endMmdDrag);
  mmdStage.addEventListener('pointercancel',endMmdDrag);
  mmdStage.addEventListener('click',e=>{
    if(e.target===mmdStage&&!mmdMoved) closeMmdLb();
  });
  function openVectorLightbox(node){
    mmdCanvas.innerHTML='';
    mmdCanvas.style.fontSize='';
    const clone=node.cloneNode(true);
    if(clone.tagName&&clone.tagName.toLowerCase()==='svg'){
      mmdMode='svg';
      clone.removeAttribute('style');
      mmdCanvas.append(clone);
      mmdLb.classList.add('open');
      mmdLb.setAttribute('aria-hidden','false');
      const vb=(clone.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
      let natW=vb.length===4&&vb[2]>0?vb[2]:(parseFloat(clone.getAttribute('width'))||node.getBoundingClientRect().width||600);
      let natH=vb.length===4&&vb[3]>0?vb[3]:(parseFloat(clone.getAttribute('height'))||node.getBoundingClientRect().height||400);
      const maxW=window.innerWidth*0.84, maxH=window.innerHeight*0.74;
      const fit=Math.min(1, maxW/natW, maxH/natH);
      mmdBaseW=Math.max(120, natW*fit);
      mmdBaseH=Math.max(60, natH*fit);
    }else{
      mmdMode='math';
      mmdBaseFont=28;
      mmdCanvas.append(clone);
      mmdLb.classList.add('open');
      mmdLb.setAttribute('aria-hidden','false');
    }
    resetMmdView();
  }
  sourceEl.addEventListener('click',e=>{
    const copyBtn=e.target.closest('.nora-code-copy');
    if(copyBtn){
      e.preventDefault();
      const block=copyBtn.closest('.nora-code-block');
      const codeEl=block&&block.querySelector('pre code');
      const text=codeEl?codeEl.textContent:'';
      if(!text) return;
      const done=()=>{
        copyBtn.textContent=S.copiedCode;
        copyBtn.classList.add('copied');
        clearTimeout(copyBtn._t);
        copyBtn._t=setTimeout(()=>{copyBtn.textContent=S.copyCode;copyBtn.classList.remove('copied')},1800);
      };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done).catch(()=>{
          const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
          document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(err){}ta.remove();
        });
      }else{
        const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
        document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(err){}ta.remove();
      }
      return;
    }
    const svgBox=e.target.closest('.nora-svg-wrap');
    if(svgBox){
      const target=svgBox.querySelector('svg');
      if(target) openVectorLightbox(target);
      return;
    }
    const mathBox=e.target.closest('.nora-math-block');
    if(mathBox){
      const target=mathBox.querySelector('svg')||mathBox.querySelector('math');
      if(target) openVectorLightbox(target);
      return;
    }
    const wrap=e.target.closest('.nora-mermaid-wrap');
    if(!wrap) return;
    const isNight=document.body.classList.contains('night');
    const svg=wrap.querySelector(isNight?'.nora-mermaid-dark svg':'.nora-mermaid-light svg')||wrap.querySelector('svg');
    if(!svg) return;
    openVectorLightbox(svg);
  });

  const all=[...sourceEl.querySelectorAll('.chapter-page')];
  const indicator=document.querySelector('#pageIndicator');
  const progress=document.querySelector('.progress span');
  const markBtn=document.querySelector('#markBtn');
  const posKey='nora-pos-v2-'+bookId;
  const prefsKey='nora-prefs-v3-'+bookId+${JSON.stringify(hasCustomCss ? '-' + shortHash(customCssText) : '')};
  const tasksKey='nora-tasks-'+noteId;
  adoptKey(tasksKey,'nora-tasks-'+bookId);
  let current=-1, subPage=0, totalSubPages=1, bookStep=0;
  const BOOK_GAP=32;
  const marksKey='nora-marks-'+noteId;
  adoptKey(marksKey,'nora-marks-'+bookId);
  let marks=[];
  try{marks=JSON.parse(localStorage.getItem(marksKey)||'[]')}catch(e){}

  /* ===== چک‌باکس‌های تعاملی با ذخیره وضعیت ===== */
  let savedTasks={};
  try{savedTasks=JSON.parse(localStorage.getItem(tasksKey)||'{}')||{}}catch(e){}
  // Keyed by the task's text, so editing the note cannot move states to other tasks.
  function initTaskCheckboxes(){
    const seen=new Map(), legacy=Object.keys(savedTasks).every(k=>/^\\d+$/.test(k)), converted={};
    sourceEl.querySelectorAll('input.nora-task-cb').forEach((cb,idx)=>{
      const text=(cb.closest('label')||cb.parentElement).textContent.trim().slice(0,120);
      const n=seen.get(text)||0;seen.set(text,n+1);
      const key=text+'#'+n, original=cb.defaultChecked, saved=savedTasks[key];
      cb.dataset.taskKey=key;
      if(legacy&&savedTasks[idx]!==undefined){cb.checked=!!savedTasks[idx];converted[key]=[cb.checked,original]}
      else if(Array.isArray(saved)&&saved[1]===original) cb.checked=!!saved[0];
      const li=cb.closest('li.nora-task-item');
      if(li) li.classList.toggle('is-checked',cb.checked);
    });
    if(legacy&&Object.keys(converted).length){savedTasks=converted;try{localStorage.setItem(tasksKey,JSON.stringify(savedTasks))}catch(e){}}
  }
  initTaskCheckboxes();
  sourceEl.addEventListener('change',e=>{
    const cb=e.target.closest('input.nora-task-cb');
    if(!cb) return;
    const li=cb.closest('li.nora-task-item');
    if(li) li.classList.toggle('is-checked',cb.checked);
    if(cb.dataset.taskKey){
      savedTasks[cb.dataset.taskKey]=[cb.checked,cb.defaultChecked];
      try{localStorage.setItem(tasksKey,JSON.stringify(savedTasks))}catch(err){}
    }
  });

  function updateMarkBtn(){
    const isBookmarked=current>=0&&marks.some(m=>m.page===current);
    markBtn.classList.toggle('is-active',isBookmarked);
    const label=isBookmarked?S.markRemoveBtn:S.markBtn;
    const labelEl=document.querySelector('#markBtnLabel');
    if(labelEl) labelEl.textContent=label.replace(/^🔖\s*/, '');
    markBtn.title=label;
    markBtn.setAttribute('aria-label',label);
  }
  function isBookMode(){return document.body.classList.contains('book-mode')}
  function isFocusMode(){return document.body.classList.contains('focus-mode')}
  function updateBookNavUi(){
    if(current===-1){
      indicator.textContent=docLabel+' '+S.tocCoverSuffix;
      prev.disabled=true;prev.textContent=isRtl?('→ '+S.coverPage):('← '+S.coverPage);
      next.disabled=all.length===0;next.textContent=isRtl?(S.startReading+' ←'):(S.startReading+' →');
      return;
    }
    const secStr=S.sectionWord+' '+nf(current+1)+' '+S.ofWord+' '+nf(all.length);
    if(isBookMode()){
      const pgStr=S.pageWord+' '+nf(subPage+1)+' '+S.ofWord+' '+nf(totalSubPages);
      indicator.textContent=all.length>1?(secStr+' · '+pgStr):pgStr;
      prev.disabled=false;
      const isFirst=current===0&&subPage===0;
      prev.textContent=isFirst?(isRtl?('→ '+S.coverPage):('← '+S.coverPage)):(isRtl?('→ '+S.pageWord+' '+S.prevSection.split(' ')[1]||S.prevSection):('← '+S.prevSection));
      if(!isFirst) prev.textContent=isRtl?('→ '+S.pageWord+' '+nf(Math.max(1,subPage))):('← '+S.pageWord+' '+nf(Math.max(1,subPage)));
      if(!isFirst&&subPage===0) prev.textContent=isRtl?('→ '+S.prevSection):('← '+S.prevSection);
      next.disabled=current===all.length-1&&subPage>=totalSubPages-1;
      if(subPage<totalSubPages-1) next.textContent=isRtl?(S.pageWord+' '+nf(subPage+2)+' ←'):(S.pageWord+' '+nf(subPage+2)+' →');
      else next.textContent=isRtl?(S.nextSection+' ←'):(S.nextSection+' →');
      const footRight=all[current]&&all[current].querySelector('.chapter-footer span:last-child');
      if(footRight) footRight.textContent=all.length>1?(secStr+' · '+pgStr):pgStr;
    }else{
      indicator.textContent=secStr;
      prev.disabled=false;
      prev.textContent=current===0?(isRtl?('→ '+S.coverPage):('← '+S.coverPage)):(isRtl?('→ '+S.prevSection):('← '+S.prevSection));
      next.disabled=current===all.length-1;
      next.textContent=isRtl?(S.nextSection+' ←'):(S.nextSection+' →');
      const footRight=all[current]&&all[current].querySelector('.chapter-footer span:last-child');
      if(footRight) footRight.textContent=secStr;
    }
  }
  function layoutBookPage(targetSub){
    if(!isBookMode()||current<0||!all[current]){
      all.forEach(p=>{const a=p.querySelector('.article');if(a){a.style.transform='';a.style.removeProperty('--book-col-w')}});
      totalSubPages=1;subPage=0;
      updateBookNavUi();setProgress();
      return;
    }
    const sec=all[current];
    const vp=sec.querySelector('.book-viewport');
    const art=sec.querySelector('.article');
    if(!vp||!art) return;
    const colW=Math.max(180,vp.clientWidth);
    bookStep=colW+BOOK_GAP;
    art.style.transition='none';
    art.style.transform='translateX(0px)';
    art.style.setProperty('--book-col-w',colW+'px');
    art.style.setProperty('--book-col-gap',BOOK_GAP+'px');
    void art.offsetWidth;
    const sw=art.scrollWidth;
    totalSubPages=Math.max(1,Math.round((sw+BOOK_GAP)/bookStep));
    if(targetSub==='last') subPage=totalSubPages-1;
    else if(typeof targetSub==='number') subPage=Math.max(0,Math.min(totalSubPages-1,targetSub));
    else subPage=Math.max(0,Math.min(totalSubPages-1,subPage));
    const offset=subPage*bookStep;
    art.style.transform='translateX('+(isRtl?offset:-offset)+'px)';
    requestAnimationFrame(()=>{art.style.transition=''});
    updateBookNavUi();
    setProgress();
  }
  function setSubPage(nextSub){
    if(!isBookMode()||current<0||!all[current]) return;
    const art=all[current].querySelector('.article');
    if(!art) return;
    subPage=Math.max(0,Math.min(totalSubPages-1,nextSub));
    const offset=subPage*bookStep;
    art.style.transform='translateX('+(isRtl?offset:-offset)+'px)';
    updateBookNavUi();
    setProgress();
  }
  function goNextPage(){
    if(current===-1){show(0,true,0);return}
    if(isBookMode()){
      if(subPage<totalSubPages-1){setSubPage(subPage+1);return}
      if(current<all.length-1){show(current+1,false,0);return}
      return;
    }
    if(current<all.length-1) show(current+1,true);
  }
  function goPrevPage(){
    if(current===-1) return;
    if(isBookMode()){
      if(subPage>0){setSubPage(subPage-1);return}
      if(current>0){show(current-1,false,'last');return}
      show(-1,true,0);
      return;
    }
    show(current-1,true);
  }
  function jumpToElementInBook(el){
    if(!isBookMode()||!el||current<0||!all[current]) return;
    const vp=all[current].querySelector('.book-viewport');
    if(!vp||!bookStep) return;
    const vpRect=vp.getBoundingClientRect();
    const elRect=el.getBoundingClientRect();
    const currentOffset=subPage*bookStep;
    const dist=isRtl?(vpRect.right-elRect.right+currentOffset):(elRect.left-vpRect.left+currentOffset);
    const targetPage=Math.max(0,Math.min(totalSubPages-1,Math.floor((dist+8)/bookStep)));
    setSubPage(targetPage);
  }
  function setProgress(){
    if(document.body.classList.contains('scroll-mode')||isFocusMode()){
      const docH=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      progress.style.width=Math.max(0,Math.min(100,(window.scrollY/docH)*100))+'%';
      return;
    }
    if(current<0){progress.style.width='0%';return}
    if(isBookMode()){
      const within=(subPage+1)/Math.max(1,totalSubPages);
      progress.style.width=Math.max(0,Math.min(100,((current+within)/all.length)*100))+'%';
      return;
    }
    const page=all[current];
    if(!page) return;
    const top=page.offsetTop,height=page.offsetHeight||1;
    const within=Math.max(0,Math.min(1,(window.scrollY+window.innerHeight-top)/(height+window.innerHeight)));
    progress.style.width=((current+within)/all.length*100)+'%';
  }
  function syncActiveToc(){
    const links=[...tocItems.querySelectorAll('a[href^="#"]')];
    let targetHref='#cover';
    if(current>=0&&all[current]){
      const anchor=all[current].querySelector('[data-nora-chapter][id], h1[id], h2[id], h3[id]');
      if(anchor) targetHref='#'+anchor.id;
    }
    links.forEach(a=>a.classList.toggle('current',a.getAttribute('href')===targetHref));
    tocItems.querySelectorAll('.toc-group').forEach(g=>{
      g.classList.toggle('is-active-group',Boolean(g.querySelector('a.current')));
    });
  }
  function show(n, shouldScroll=true, targetSub=0){
    closeFnPop();
    current=Math.max(-1,Math.min(all.length-1,n));
    coverEl.classList.toggle('active',current===-1);
    all.forEach((p,i)=>p.classList.toggle('active',i===current));
    updateMarkBtn();
    syncActiveToc();
    try{localStorage.setItem(posKey,String(current))}catch(e){}
    if(isBookMode()){
      layoutBookPage(targetSub);
      if(shouldScroll) window.scrollTo({top:0,behavior:'auto'});
      return;
    }
    updateBookNavUi();
    if(shouldScroll){
      if(document.body.classList.contains('scroll-mode')){
        const targetEl=current===-1?coverEl:all[current];
        if(targetEl) targetEl.scrollIntoView({behavior:'smooth',block:'start'});
      }else{
        window.scrollTo({top:0,behavior:'smooth'});
      }
    }
    setProgress();
  }
  window.addEventListener('scroll',setProgress,{passive:true});
  let bookResizeTimer=null;
  window.addEventListener('resize',()=>{
    if(!isBookMode()) return;
    clearTimeout(bookResizeTimer);
    bookResizeTimer=setTimeout(()=>layoutBookPage(subPage),120);
  });

  /* ===== سوایپ لمسی چپ و راست در گوشی ===== */
  const bookContainer=document.querySelector('.book');
  let touchSx=0, touchSy=0, touchTime=0, touchIgnore=false;
  bookContainer.addEventListener('touchstart',e=>{
    if(e.touches.length!==1) return;
    if(document.body.classList.contains('scroll-mode')) return;
    touchIgnore=Boolean(e.target.closest('pre,table,.nora-mermaid-wrap,.nora-math-block,.nora-svg-wrap,input,button,a,audio,video'));
    touchSx=e.touches[0].clientX;
    touchSy=e.touches[0].clientY;
    touchTime=Date.now();
  },{passive:true});
  bookContainer.addEventListener('touchend',e=>{
    if(touchIgnore||!touchTime||document.body.classList.contains('scroll-mode')) return;
    const sel=window.getSelection();
    if(sel&&!sel.isCollapsed) return;
    const dt=Date.now()-touchTime;
    touchTime=0;
    if(dt>700||!e.changedTouches||!e.changedTouches.length) return;
    const dx=e.changedTouches[0].clientX-touchSx;
    const dy=e.changedTouches[0].clientY-touchSy;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){
      if(isRtl){ if(dx>0) goNextPage(); else goPrevPage(); }
      else{ if(dx<0) goNextPage(); else goPrevPage(); }
    }
  },{passive:true});

  let savedPos=-1;
  try{const rawPos=localStorage.getItem(posKey);if(rawPos!==null){const parsed=parseInt(rawPos,10);if(!Number.isNaN(parsed)) savedPos=parsed}}catch(e){}
  show(savedPos,false,0);
  startBtn.onclick=()=>show(0,true,0);
  document.querySelector('#coverJumpBtn').onclick=()=>show(-1,true,0);
  prev.onclick=()=>goPrevPage();
  next.onclick=()=>goNextPage();

  /* ===== کشوی فهرست و کشوی تنظیمات ===== */
  const tocDrawer=document.querySelector('#tocDrawer'), tocShade=document.querySelector('#tocShade');
  const setDrawer=document.querySelector('#settingsDrawer'), setShade=document.querySelector('#settingsShade');
  const toggleToc=open=>{
    if(open) toggleSettings(false);
    tocDrawer.classList.toggle('open',open);
    tocShade.classList.toggle('open',open);
  };
  const toggleSettings=open=>{
    if(open) toggleToc(false);
    setDrawer.classList.toggle('open',open);
    setShade.classList.toggle('open',open);
  };
  document.querySelector('#tocBtn').onclick=()=>toggleToc(!tocDrawer.classList.contains('open'));
  document.querySelector('#tocClose').onclick=()=>toggleToc(false);
  tocShade.onclick=()=>toggleToc(false);
  document.querySelector('#settingsBtn').onclick=()=>toggleSettings(!setDrawer.classList.contains('open'));
  document.querySelector('#settingsClose').onclick=()=>toggleSettings(false);
  setShade.onclick=()=>toggleSettings(false);

  const focusControls=document.querySelector('#focusControls');
  let focusControlsTimer=null;
  const hideFocusControls=()=>{
    if(!focusControls) return;
    focusControls.classList.remove('visible');
    clearTimeout(focusControlsTimer);
  };
  const showFocusControls=()=>{
    if(!focusControls||!isFocusMode()) return;
    focusControls.classList.add('visible');
    clearTimeout(focusControlsTimer);
    focusControlsTimer=setTimeout(()=>{
      if(!setDrawer.classList.contains('open')&&!tocDrawer.classList.contains('open')) hideFocusControls();
    },3600);
  };
  document.querySelector('#focusSettingsBtn').onclick=()=>{showFocusControls();toggleSettings(true)};
  document.querySelector('#focusTocBtn').onclick=()=>{showFocusControls();toggleToc(true)};
  document.querySelector('#focusExitBtn').onclick=()=>{
    prefs.readingMode=prefs.previousReadingMode&&prefs.previousReadingMode!=='focus'?prefs.previousReadingMode:'scroll';
    applyPrefs();
    hideFocusControls();
  };
  document.addEventListener('click',e=>{
    if(!isFocusMode()||e.target.closest('.focus-controls,.settings-drawer,.toc-drawer,.settings-shade,.toc-shade,.nora-dialog,.nora-toast,mark,a,button,input,textarea,select,video,audio,pre,table')) return;
    if(focusControls.classList.contains('visible')) hideFocusControls();
    else showFocusControls();
  });
  document.querySelector('#settingsClose').addEventListener('click',()=>{if(isFocusMode())showFocusControls()});
  document.querySelector('#tocClose').addEventListener('click',()=>{if(isFocusMode())showFocusControls()});

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(openDialog){closeDialog(null);return}
      if(mmdLb.classList.contains('open')){closeMmdLb();return}
      if(lightbox.classList.contains('open')){closeLb();return}
      if(fnPop.classList.contains('open')){closeFnPop();return}
      if(setDrawer.classList.contains('open')){toggleSettings(false);return}
      if(tocDrawer.classList.contains('open')){toggleToc(false);return}
      if(isFocusMode()){prefs.readingMode=prefs.previousReadingMode||'scroll';applyPrefs()}
      return;
    }
    if(openDialog||e.target.matches('input,textarea,select')) return;
    if(e.key==='ArrowLeft'){ if(isRtl) goNextPage(); else goPrevPage(); }
    if(e.key==='ArrowRight'){ if(isRtl) goPrevPage(); else goNextPage(); }
  });

  /* ===== مدیریت تنظیمات مدرن خوانشگر ===== */
  const isPreview=${options.forExport === false ? 'true' : 'false'};
  let prefs={...defaultPrefs};
  if(!isPreview){
    try{const savedPrefs=JSON.parse(localStorage.getItem(prefsKey)||'null');if(savedPrefs&&typeof savedPrefs==='object') prefs={...prefs,...savedPrefs}}catch(e){}
  }

  const customStyleEl=document.querySelector('#nora-custom-style');
  const fallbackPalette=${JSON.stringify(fallbackPalette)};
  const fontSel=document.querySelector('#readerFont');
  const fontSizeVal=document.querySelector('#fontSizeVal');
  const fontSizeReadout=document.querySelector('#fontSizeReadout');
  const hlIndicator=document.querySelector('#hlIndicator');
  const themeBtn=document.querySelector('#themeBtn');

  function applyPrefs(){
    document.body.classList.toggle('night',!!prefs.night);
    const useCustom=Boolean(customStyleEl)&&(prefs.palette==='custom');
    if(customStyleEl) customStyleEl.disabled=!useCustom;
    if(!customStyleEl&&prefs.palette==='custom') prefs.palette=fallbackPalette;
    document.body.dataset.palette=useCustom?'custom':(prefs.palette||'default');
    coverEl.dataset.cover=prefs.cover||'aurora';
    const fz=prefs.size||16;
    document.documentElement.style.setProperty('--reader-font',fz+'px');
    document.documentElement.style.setProperty('--reader-lh',prefs.lh||'2.05');
    const wVal=prefs.width||'850';
    document.documentElement.style.setProperty('--reader-maxw',wVal==='100%'?'100%':wVal+'px');
    if(!prefs.font||prefs.font==='default') document.documentElement.style.removeProperty('--reader-family');
    else document.documentElement.style.setProperty('--reader-family',prefs.font+',Tahoma,sans-serif');

    fontSel.value=prefs.font||'default';
    fontSizeVal.textContent=fz+'px';
    fontSizeReadout.textContent=fz+'px';
    themeBtn.textContent=prefs.night?'☀️':'🌙';
    hlIndicator.style.background=HL_HEX[prefs.hlColor||'yellow']||'#ffe066';

    document.querySelectorAll('[data-theme-val]').forEach(b=>b.classList.toggle('active',(b.dataset.themeVal==='dark')===!!prefs.night));
    document.querySelectorAll('[data-lh-val]').forEach(b=>b.classList.toggle('active',b.dataset.lhVal===String(prefs.lh||'2.05')));
    document.querySelectorAll('[data-width-val]').forEach(b=>b.classList.toggle('active',b.dataset.widthVal===String(wVal)));
    const rmVal=['scroll','focus','book'].includes(prefs.readingMode)?prefs.readingMode:'paginated';
    document.body.classList.toggle('scroll-mode',rmVal==='scroll'||rmVal==='focus');
    document.body.classList.toggle('book-mode',rmVal==='book');
    document.body.classList.toggle('focus-mode',rmVal==='focus');
    document.querySelectorAll('[data-rm-val]').forEach(b=>b.classList.toggle('active',b.dataset.rmVal===rmVal));
    requestAnimationFrame(()=>layoutBookPage(subPage));
    document.querySelectorAll('[data-palette-val]').forEach(b=>b.classList.toggle('active',b.dataset.paletteVal===(prefs.palette||'default')));
    document.querySelectorAll('[data-cover-val]').forEach(b=>b.classList.toggle('active',b.dataset.coverVal===(prefs.cover||'aurora')));
    document.querySelectorAll('[data-hl-val]').forEach(b=>b.classList.toggle('active',b.dataset.hlVal===(prefs.hlColor||'yellow')));

    if(!isPreview){try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch(e){}}
  }
  applyPrefs();
  if(isFocusMode()) showFocusControls();

  document.querySelector('#smaller').onclick=()=>{prefs.size=Math.max(12,(prefs.size||16)-1);applyPrefs()};
  document.querySelector('#bigger').onclick=()=>{prefs.size=Math.min(28,(prefs.size||16)+1);applyPrefs()};
  themeBtn.onclick=()=>{prefs.night=!prefs.night;applyPrefs()};
  fontSel.onchange=e=>{prefs.font=e.target.value;applyPrefs()};
  document.querySelectorAll('[data-theme-val]').forEach(b=>b.onclick=()=>{prefs.night=b.dataset.themeVal==='dark';applyPrefs()});
  document.querySelectorAll('[data-lh-val]').forEach(b=>b.onclick=()=>{prefs.lh=b.dataset.lhVal;applyPrefs()});
  document.querySelectorAll('[data-width-val]').forEach(b=>b.onclick=()=>{prefs.width=b.dataset.widthVal;applyPrefs()});
  document.querySelectorAll('[data-rm-val]').forEach(b=>b.onclick=()=>{
    const nextMode=b.dataset.rmVal;
    if(nextMode==='focus'&&prefs.readingMode!=='focus') prefs.previousReadingMode=prefs.readingMode||'scroll';
    prefs.readingMode=nextMode;applyPrefs();
  });
  document.querySelectorAll('[data-palette-val]').forEach(b=>b.onclick=()=>{prefs.palette=b.dataset.paletteVal;applyPrefs()});
  document.querySelectorAll('[data-cover-val]').forEach(b=>b.onclick=()=>{prefs.cover=b.dataset.coverVal;if(prefs.palette==='custom')prefs.palette=fallbackPalette;applyPrefs()});
  document.querySelectorAll('[data-hl-val]').forEach(b=>b.onclick=()=>{prefs.hlColor=b.dataset.hlVal;applyPrefs()});
  document.querySelector('#resetSettingsBtn').onclick=()=>{prefs={...defaultPrefs};applyPrefs()};
  document.querySelector('#printBtn').onclick=()=>{toggleSettings(false);setTimeout(()=>window.print(),180)};
  let nightBeforePrint=false;
  window.addEventListener('beforeprint',()=>{nightBeforePrint=document.body.classList.contains('night');document.body.classList.remove('night')});
  window.addEventListener('afterprint',()=>{if(nightBeforePrint) document.body.classList.add('night')});

  tocItems.onclick=e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a) return;
    e.preventDefault();
    const href=a.getAttribute('href');
    tocItems.querySelectorAll('a').forEach(x=>x.classList.toggle('current',x===a));
    if(href==='#cover'){show(-1,true);toggleToc(false);return}
    const id=href.slice(1);
    const target=all.map((p,i)=>({p,i,el:p.querySelector('#'+CSS.escape(id))})).find(x=>x.el);
    if(target){
      show(target.i,false,0);
      setTimeout(()=>{
        if(isBookMode()) jumpToElementInBook(target.el);
        else target.el.scrollIntoView({behavior:'smooth',block:'start'});
      },60);
      toggleToc(false);
    }
  };

  const marksBox=document.querySelector('#marks');
  function saveMarks(){try{localStorage.setItem(marksKey,JSON.stringify(marks))}catch(e){}}
  function renderMarks(){
    marksBox.textContent='';
    if(!marks.length){marksBox.textContent=S.noBookmarks;updateMarkBtn();return}
    const titleSpan=document.createElement('span');titleSpan.textContent=S.bookmarksLabel;marksBox.append(titleSpan);
    marks.forEach((m,i)=>{
      const chip=document.createElement('span');chip.className='bm-chip';
      const a=document.createElement('a');a.href='#';a.dataset.page=String(m.page);a.dataset.idx=String(i);a.textContent=nf(i+1)+'. '+m.label;
      const del=document.createElement('button');del.type='button';del.className='bm-del';del.dataset.delIndex=String(i);del.title=S.delMarkTitle;del.textContent='×';
      chip.append(a,del);marksBox.append(chip);
    });
    if(marks.length>1){const clearBtn=document.createElement('button');clearBtn.type='button';clearBtn.className='bm-clear';clearBtn.id='clearAllMarks';clearBtn.textContent=S.clearAllMarks;marksBox.append(clearBtn)}
    updateMarkBtn();
  }
  renderMarks();
  marksBox.onclick=e=>{
    const del=e.target.closest('button[data-del-index]');
    if(del){e.preventDefault();e.stopPropagation();const idx=+del.dataset.delIndex;if(idx>=0&&idx<marks.length){marks.splice(idx,1);saveMarks();renderMarks()}return}
    if(e.target.id==='clearAllMarks'){askDialog({title:S.clearAllConfirm,ok:S.dialogDelete,danger:true}).then(ok=>{if(ok){marks=[];saveMarks();renderMarks()}});return}
    const a=e.target.closest('a[data-page]');
    if(a){
      e.preventDefault();
      // Follow the heading if chapters moved since the bookmark was made.
      const mark=marks[+a.dataset.idx];
      const found=mark?all.findIndex(p=>pageLabel(p)===mark.label):-1;
      show(found>=0?found:+a.dataset.page,true);
    }
  };
  function pageLabel(p){
    const h=p.querySelector('h1,h2,h3')||p.querySelector('p');
    return (h?h.textContent:'').trim().slice(0,40);
  }
  markBtn.onclick=()=>{
    if(current<0){toast(S.alertBookmarkSection);return}
    const existingIdx=marks.findIndex(m=>m.page===current);
    if(existingIdx>=0){marks.splice(existingIdx,1);saveMarks();renderMarks();return}
    const label=pageLabel(all[current])||(S.sectionWord+' '+nf(current+1));
    marks.push({page:current,label});saveMarks();renderMarks();
  };

  const annotationKey='nora-annotations-v2-'+noteId;
  const legacyAnnotationKey='nora-annotations-'+bookId;
  let annotations=[];
  const articleOf=i=>all[i]&&all[i].querySelector('.article');
  function textOffset(root,node,offset){
    const r=root.ownerDocument.createRange();r.selectNodeContents(root);r.setEnd(node,offset);
    return r.toString().length;
  }
  function textSlices(root,start,end){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const slices=[];let n,pos=0;
    while(pos<end&&(n=walker.nextNode())){
      const len=n.nodeValue.length, from=Math.max(0,start-pos), to=Math.min(len,end-pos);
      pos+=len;
      if(to<=from||(n.parentElement&&n.parentElement.closest('mark,svg,math'))||!n.nodeValue.slice(from,to).trim()) continue;
      slices.push({node:n,start:from,end:to});
    }
    return slices;
  }
  function wrapSlices(slices,rec){
    for(const {node,start,end} of slices){
      if(end<node.nodeValue.length) node.splitText(end);
      const target=start>0?node.splitText(start):node;
      const mark=document.createElement('mark');
      mark.dataset.hid=rec.hid;
      if(typeof rec.note==='string'){mark.className='note';mark.dataset.comment=rec.note;mark.title=S.titleNoteMark}
      else{mark.className='hl-'+rec.color;mark.dataset.highlight=rec.color;mark.title=S.titleHlMark}
      target.parentNode.insertBefore(mark,target);mark.appendChild(target);
    }
  }
  // Finds where a saved passage is now, even if the note was edited since.
  function locate(rec){
    const nearest=(full,needle,shift)=>{
      let best=-1;
      for(let at=full.indexOf(needle);at>=0;at=full.indexOf(needle,at+1)){
        if(best<0||Math.abs(at+shift-rec.start)<Math.abs(best-rec.start)) best=at+shift;
      }
      return best;
    };
    const order=[rec.page].concat(all.map((_,i)=>i).filter(i=>i!==rec.page));
    for(const i of order){
      const art=articleOf(i);if(!art) continue;
      const at=nearest(art.textContent,rec.prefix+rec.text,rec.prefix.length);
      if(at>=0) return {art,start:at};
    }
    const art=articleOf(rec.page);
    const at=art&&rec.text.length>3?nearest(art.textContent,rec.text,0):-1;
    return at>=0?{art,start:at}:null;
  }
  function applyAnnotation(rec){
    const hit=rec&&rec.text?locate(rec):null;
    if(hit) wrapSlices(textSlices(hit.art,hit.start,hit.start+rec.text.length),rec);
  }
  function saveAnnotations(){
    try{localStorage.setItem(annotationKey,JSON.stringify(annotations));return true}catch(e){return false}
  }
  // Older exports saved whole chapters as HTML (which could bring back old text). Convert once.
  function migrateAnnotations(saved){
    const out=[];
    saved.forEach((html,page)=>{
      if(typeof html!=='string') return;
      const box=new DOMParser().parseFromString(html,'text/html').body;
      const found=new Map();
      box.querySelectorAll('mark[data-hid]').forEach(m=>{
        const start=textOffset(box,m,0), end=start+m.textContent.length, rec=found.get(m.dataset.hid);
        if(rec){rec.start=Math.min(rec.start,start);rec.end=Math.max(rec.end,end)}
        else found.set(m.dataset.hid,{hid:m.dataset.hid,page,start,end,color:m.dataset.highlight||'yellow',note:m.classList.contains('note')?(m.dataset.comment||''):null});
      });
      found.forEach(rec=>{rec.text=box.textContent.slice(rec.start,rec.end);rec.prefix=box.textContent.slice(Math.max(0,rec.start-32),rec.start);out.push(rec)});
    });
    return out;
  }
  try{
    const stored=JSON.parse(localStorage.getItem(annotationKey)||'null');
    if(Array.isArray(stored)) annotations=stored;
    else{
      const legacy=JSON.parse(localStorage.getItem(legacyAnnotationKey)||'null');
      if(Array.isArray(legacy)){
        annotations=migrateAnnotations(legacy);
        if(saveAnnotations()) localStorage.removeItem(legacyAnnotationKey);
      }
    }
    annotations.forEach(applyAnnotation);
  }catch(e){}

  // On phones, tapping a toolbar button can clear the selection just before the click.
  let lastRange=null, clearedAt=0;
  document.addEventListener('selectionchange',()=>{
    const s=window.getSelection();
    if(s&&!s.isCollapsed&&s.rangeCount&&sourceEl.contains(s.getRangeAt(0).commonAncestorContainer)){lastRange=s.getRangeAt(0).cloneRange();clearedAt=0}
    else if(lastRange&&!clearedAt) clearedAt=Date.now();
  });
  function selectionRange(){
    const s=window.getSelection();
    if(s&&!s.isCollapsed&&s.rangeCount) return s.getRangeAt(0);
    return lastRange&&Date.now()-clearedAt<1500?lastRange:null;
  }
  async function annotate(withNote){
    if(current<0){toast(S.alertAnnotateSection);return}
    const range=selectionRange();
    if(!range){toast(S.alertSelectText);return}
    const page=current, article=articleOf(page);
    if(!article.contains(range.commonAncestorContainer)){toast(S.alertSameSection);return}
    const start=textOffset(article,range.startContainer,range.startOffset);
    const end=textOffset(article,range.endContainer,range.endOffset);
    if(!textSlices(article,start,end).length){toast(S.alertInvalidSelection);return}
    let note=null;
    if(withNote){
      note=await askDialog({title:S.promptNote,input:true,ok:S.dialogSave});
      if(note===null) return;
    }
    const full=article.textContent;
    const rec={hid:'h-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),page,start,end,text:full.slice(start,end),prefix:full.slice(Math.max(0,start-32),start),color:prefs.hlColor||'yellow',note};
    annotations.push(rec);
    wrapSlices(textSlices(article,start,end),rec);
    const sel=window.getSelection();if(sel) sel.removeAllRanges();
    lastRange=null;
    saveAnnotations();
  }
  function removeAnnotation(mark){
    const hid=mark.dataset.hid, parents=new Set();
    sourceEl.querySelectorAll('mark[data-hid="'+CSS.escape(hid)+'"]').forEach(m=>{
      const parent=m.parentNode;parents.add(parent);
      while(m.firstChild) parent.insertBefore(m.firstChild,m);
      parent.removeChild(m);
    });
    parents.forEach(p=>p.normalize());
    annotations=annotations.filter(a=>a.hid!==hid);
    saveAnnotations();
  }
  for(const [id,withNote] of [['#highlightBtn',false],['#commentBtn',true]]){
    const btn=document.querySelector(id);
    btn.addEventListener('mousedown',e=>e.preventDefault());
    btn.onclick=()=>annotate(withNote);
  }
  sourceEl.addEventListener('click',async e=>{
    const m=e.target.closest('mark[data-hid]');
    if(!m||!sourceEl.contains(m)) return;
    if(m.classList.contains('note')){
      if(await askDialog({title:S.noteDialogTitle,message:m.dataset.comment||'',ok:S.dialogDelete,cancel:S.dialogClose,danger:true})) removeAnnotation(m);
    }else if(await askDialog({title:S.confirmDeleteHl,ok:S.dialogDelete,danger:true})) removeAnnotation(m);
  });

  /* ===== پیوندهای داخلی (#عنوان) ===== */
  const slug=v=>String(v||'').normalize('NFKC').toLocaleLowerCase().replace(/[\\u064B-\\u065F\\u0670]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\\u200c\\u200f\\u202a-\\u202e]/g,'').replace(/[^\\p{L}\\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
  function scrollToHit(target){
    if(isBookMode()) jumpToElementInBook(target);
    else window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-window.innerHeight/4,behavior:'smooth'});
  }
  sourceEl.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||a.classList.contains('fn-link')||a.classList.contains('fn-back')) return;
    let fragment=a.getAttribute('href').slice(1);
    try{fragment=decodeURIComponent(fragment)}catch(err){}
    const wanted=slug(fragment);
    if(!wanted) return;
    for(let i=0;i<all.length;i++){
      const el=[...all[i].querySelectorAll('h1,h2,h3,h4,h5,h6,.nora-chapter-banner')].find(h=>h.id===fragment||slug(h.textContent)===wanted);
      if(el){e.preventDefault();show(i,false,0);setTimeout(()=>scrollToHit(el),60);return}
    }
  });
  const search=document.querySelector('#find'),status=document.querySelector('#searchStatus');
  let lastQuery='',matchPages=[],matchCursor=-1;
  search.onkeydown=e=>{
    if(e.key!=='Enter') return;
    const q=search.value.trim().toLocaleLowerCase();
    if(!q){status.textContent='';return}
    if(q!==lastQuery){lastQuery=q;matchPages=all.map((p,i)=>articleOf(i).textContent.toLocaleLowerCase().includes(q)?i:-1).filter(i=>i>=0);matchCursor=-1}
    if(matchPages.length){matchCursor=(matchCursor+1)%matchPages.length;const targetPage=matchPages[matchCursor];show(targetPage,true);revealMatch(articleOf(targetPage),q);status.textContent=(S.searchMatchWord+' '+nf(matchCursor+1)+' '+S.ofWord+' '+nf(matchPages.length)+' '+S.searchFoundIn+' '+nf(targetPage+1)+' '+S.searchFoundEnd).trim()}
    else{status.textContent=S.searchNotFound}
  };
  function revealMatch(article,q){
    const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT);
    let n;
    while((n=walker.nextNode())){
      const at=n.nodeValue.toLocaleLowerCase().indexOf(q);
      if(at<0) continue;
      const range=document.createRange();range.setStart(n,at);range.setEnd(n,Math.min(n.nodeValue.length,at+q.length));
      if(window.CSS&&CSS.highlights&&window.Highlight) CSS.highlights.set('nora-search',new Highlight(range));
      const el=n.parentElement;
      el.classList.add('nora-search-flash');setTimeout(()=>el.classList.remove('nora-search-flash'),1800);
      setTimeout(()=>scrollToHit(range),80);
      return;
    }
  }
})();
`;
}

module.exports = { buildReaderScript };
