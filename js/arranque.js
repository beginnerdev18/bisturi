// si con mala señal no llegó algún archivo: un reintento solo y, si vuelve a fallar, un aviso en vez de la pantalla en blanco
addEventListener('load',()=>setTimeout(()=>{let v=0;const ok=window.B&&B.current&&B.current();try{v=+sessionStorage.getItem('reint')||0;sessionStorage.setItem('reint',ok?0:v+1)}catch(e){v=1}
 if(ok)return;if(!v)return location.reload();
 document.getElementById('app').innerHTML='<h1 class="pagehead">No terminó de cargar</h1><p>Faltó una parte de la app, casi siempre por mala señal. Tu avance sigue guardado.</p><p><button class="btn" id="reint">Volver a intentar</button></p>';document.getElementById('reint').onclick=()=>location.reload()},1200));
