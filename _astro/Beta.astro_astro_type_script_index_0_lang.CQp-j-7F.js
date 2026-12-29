var e=document.querySelector(`.pass`),t=e.querySelector(`.send`),n=e.querySelector(`.copy`),r=e.querySelector(`.bars path`),i=[...e.querySelectorAll(`[data-line]`)],{to:a,subject:o,body:s}=e.dataset,c=n.textContent,l=``,u=()=>{let e=i.filter(e=>e.type===`radio`?e.checked:e.offsetParent!==null);l=`${s}

${e.map(e=>`${e.dataset.line}: ${e.value.trim()}`).join(`
`)}
`,t.href=`mailto:${a}?subject=${encodeURIComponent(o)}&body=${encodeURIComponent(l)}`;let n=`BLINK${e.map(e=>e.value).join(``)}`,c=0,u=``,d=7;for(;c<200;){d=(d*31+n.charCodeAt(c%n.length))%9973;let e=1+d%4,t=1+(d>>3)%3;u+=`M${c} 0h${Math.min(e,200-c)}v30h-${Math.min(e,200-c)}z`,c+=e+t}r.setAttribute(`d`,u)};e.addEventListener(`input`,()=>{n.textContent=c,u()}),e.addEventListener(`submit`,e=>{e.preventDefault(),t.click()}),e.addEventListener(`keydown`,e=>{e.key===`Enter`&&e.target instanceof HTMLInputElement&&(e.preventDefault(),t.click())}),n.addEventListener(`click`,async()=>{try{await navigator.clipboard.writeText(`${a}
${o}

${l}`),n.textContent=n.dataset.done}catch{location.href=t.href}}),u();