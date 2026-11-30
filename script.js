(function(){
var D=document,R=D.documentElement;R.classList.add("js");
var $=function(i){return D.getElementById(i)};
var size=20;function ss(n){size=Math.max(16,Math.min(30,n));R.style.fontSize=size+"px"}
$("mas").onclick=function(){ss(size+2)};$("menos").onclick=function(){ss(size-2)};
var st=0,railLinks=[].slice.call(D.querySelectorAll(".side-rail.left nav a"));
function updateRail(){
var h=R.scrollHeight-innerHeight,percent=h>0?Math.round(scrollY/h*100):0;
$("pg").style.width=percent+"%";
$("rail-progress").value=percent;$("rail-progress-label").textContent="Recorrido: "+percent+"%";
var current=null,currentTop=-Infinity;
railLinks.forEach(function(link){var target=$(link.getAttribute("href").slice(1)),top=target?target.getBoundingClientRect().top:Infinity;if(top<=innerHeight*.38&&top>currentTop){current=link;currentTop=top}});
railLinks.forEach(function(link){if(link===current)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current")})
}
addEventListener("scroll",updateRail,{passive:true});addEventListener("resize",updateRail);addEventListener("hashchange",updateRail);addEventListener("pageshow",updateRail);updateRail();
var railTips=["Si le meten apuro, haga una pausa. Usted puede cortar la llamada y verificar por su cuenta.","Nunca dicte sus claves ni códigos de verificación, ni siquiera a alguien que dice ser del banco.","Antes de transferir a un número nuevo, confirme la identidad llamando a un contacto que ya conoce.","Si perdió su celular, contacte a su operadora y a su entidad desde otro teléfono seguro.","No pague a desconocidos que prometen recuperar dinero perdido. Contacte primero a su entidad."],railTipIndex=0;
$("rail-tip-next").addEventListener("click",function(){railTipIndex=(railTipIndex+1)%railTips.length;$("rail-tip").textContent=railTips[railTipIndex]});
var quietToggles=[].slice.call(D.querySelectorAll(".quiet-toggle"));
quietToggles.forEach(function(button){button.addEventListener("click",function(){var enabled=R.classList.toggle("quiet-mode");quietToggles.forEach(function(toggle){toggle.setAttribute("aria-pressed",enabled?"true":"false");toggle.textContent=enabled?"Desactivar modo tranquilo":"Activar modo tranquilo"})})});
$("print-summary").addEventListener("click",function(){var clear=function(){D.body.classList.remove("print-summary")};addEventListener("afterprint",clear,{once:true});D.body.classList.add("print-summary");window.print()});
var money=function(value){return new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(value)};
$("budget-form").addEventListener("submit",function(e){
e.preventDefault();
if(!this.reportValidity())return;
var income=+$("budget-income").value,essential=+$("budget-essential").value,other=+$("budget-other").value,total=essential+other,balance=income-total,result=$("budget-result");
result.className="tool-output "+(balance<0?"caution":balance>0?"good":"");
result.textContent=balance>0?"Sus ingresos son "+money(income)+", sus gastos suman "+money(total)+" y la diferencia es "+money(balance)+". El resultado es orientativo.":balance<0?"Sus gastos superan sus ingresos por "+money(Math.abs(balance))+". Revise las cifras con calma; si lo desea, pida orientación a alguien de confianza.": "Los montos ingresados quedan iguales: ingresos y gastos suman "+money(income)+". El resultado es orientativo.";
result.hidden=false
});
$("budget-form").addEventListener("reset",function(){$("budget-result").hidden=true;$("budget-result").textContent=""});
$("goal-form").addEventListener("submit",function(e){
e.preventDefault();
if(!this.reportValidity())return;
var amount=+$("goal-amount").value,monthly=+$("goal-monthly").value,result=$("goal-result");
var months=Math.ceil(amount/monthly);
result.className="tool-output good";
result.textContent="Con una meta de "+money(amount)+" y separando "+money(monthly)+" al mes, tardaría aproximadamente "+months+" "+(months===1?"mes":"meses")+". Es una estimación simple y no incluye intereses.";
result.hidden=false
});
$("goal-form").addEventListener("reset",function(){$("goal-result").hidden=true;$("goal-result").textContent=""});
$("credit-form").addEventListener("submit",function(e){
e.preventDefault();
if(!this.reportValidity())return;
var amount=+$("credit-amount").value,fee=+$("credit-fee").value,months=Math.round(+$("credit-months").value),total=fee*months,cost=total-amount,result=$("credit-result"),unit=months===1?"mes":"meses";
var base="Recibe "+money(amount)+" y paga "+money(fee)+" durante "+months+" "+unit+": en total pagaría "+money(total)+". ";
if(cost<0){result.className="tool-output caution";result.textContent=base+"Eso es menos de lo que recibe. Revise las cifras: ¿escribió bien la cuota y los meses?"}
else if(cost===0){result.className="tool-output good";result.textContent=base+"No habría un costo adicional con estos montos."}
else{result.className="tool-output caution";result.textContent=base+"El crédito le costaría "+money(cost)+" más de lo que recibe: por cada S/ 100 que recibe, pagaría "+money(total/amount*100)+". Compare siempre el costo total, no solo la cuota. Es un cálculo orientativo."}
result.hidden=false
});
$("credit-form").addEventListener("reset",function(){$("credit-result").hidden=true;$("credit-result").textContent=""});
D.querySelectorAll(".credit-ex").forEach(function(b){b.addEventListener("click",function(){$("credit-amount").value=b.dataset.a;$("credit-fee").value=b.dataset.p;$("credit-months").value=b.dataset.m;$("credit-go").click()})});
 var speech=null,reading=false;
 var readToggles=[].slice.call(D.querySelectorAll(".read-toggle"));
 function setReading(active){reading=active;readToggles.forEach(function(button){button.textContent=active?"Detener lectura":"Leer en voz alta";button.setAttribute("aria-pressed",active?"true":"false")})}
 function toggleReading(){
 if(reading){speech=null;setReading(false);window.speechSynthesis.cancel();$("read-status").textContent="Lectura detenida.";return}
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){$("read-status").textContent="La lectura en voz alta no está disponible en este navegador. Puede usar la función de accesibilidad de su dispositivo.";return}
 var target=$( $("read-topic").value ),text=target?target.innerText:"";
 if(!text){$("read-status").textContent="No se encontró el texto seleccionado.";return}
 window.speechSynthesis.cancel();
 $("read-status").textContent="Preparando la lectura. Si no escucha nada, revise el volumen y las opciones de voz de su dispositivo.";
 var utterance=new SpeechSynthesisUtterance(text);speech=utterance;utterance.lang="es-PE";
 var voices=window.speechSynthesis.getVoices(),spanish=voices.find(function(v){return v.lang&&v.lang.toLowerCase().indexOf("es")===0});
 if(spanish)utterance.voice=spanish;
 utterance.onstart=function(){if(speech!==utterance)return;setReading(true);$("read-status").textContent="Leyendo la guía seleccionada. Puede detenerla cuando quiera."};
 utterance.onend=function(){if(speech!==utterance)return;speech=null;setReading(false);$("read-status").textContent="Terminó la lectura."};
 utterance.onerror=function(event){if(speech!==utterance||event.error==="canceled"||event.error==="interrupted")return;speech=null;setReading(false);$("read-status").textContent="No se pudo iniciar la lectura. Revise el volumen y las opciones de voz de su dispositivo."};
 setReading(true);window.speechSynthesis.speak(utterance)
 }
 readToggles.forEach(function(button){button.addEventListener("click",toggleReading)});
 addEventListener("pagehide",function(){if("speechSynthesis" in window){speech=null;window.speechSynthesis.cancel();setReading(false)}});
function boom(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var c=['#00c2e0','#d946ef','#ffd166','#7dffa8','#ff6b6b'];for(var n=0;n<70;n++){var p=D.createElement('i');p.className='cf';p.style.left=Math.random()*100+'vw';p.style.background=c[n%5];D.body.appendChild(p);p.animate([{transform:'translateY(0) rotate(0deg)',opacity:1},{transform:'translateY(105vh) translateX('+(Math.random()*160-80)+'px) rotate('+(Math.random()*900-450)+'deg)',opacity:.9}],{duration:1800+Math.random()*1800,delay:Math.random()*400,easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'}).onfinish=(function(e){return function(){e.remove()}})(p)}}
function star(){st++;if(st===10){boom();$('dip').hidden=false}var e=$("st");e.textContent="Estrellas: "+st+(st>=10?" · Experto en seguridad":"");e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop")}
/* revelar al bajar, contadores y barras */
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;var t=x.target;t.classList.add("in");
t.querySelectorAll(".c").forEach(function(c){var to=+c.dataset.to,d=+c.dataset.d,t0=null;function f(ts){t0=t0||ts;var p=Math.min((ts-t0)/1400,1);c.textContent=(to*p).toFixed(d).replace(".",",");if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)});
t.querySelectorAll("[data-w]").forEach(function(b){b.style.width=b.dataset.w+"%"});io.unobserve(t)})},{threshold:.15});
D.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
/* inclinación 3D de la tarjeta */
var tl=$("tilt"),tj=$("tj");
tl.addEventListener("mousemove",function(e){var r=tl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tj.style.animation="none";tj.style.transform="rotateY("+(x*22)+"deg) rotateX("+(-y*22)+"deg) translateY(-10px)"});
tl.addEventListener("mouseleave",function(){tj.style.transform="";tj.style.animation=""});
/* tarjetas que giran con toque */
D.querySelectorAll(".flip").forEach(function(f){f.addEventListener("click",function(){f.classList.toggle("on")})});
/* lista de revisión */
var lis=D.querySelectorAll("#lista li");
lis.forEach(function(l){l.addEventListener("click",function(){var n=l.classList.toggle("on"),all=D.querySelectorAll("#lista li.on").length;if(n)star();$("lf").textContent=all===lis.length?"¡Muy bien! Revisó todo antes de usar su billetera.":""})});
/* juego 1 */
var Q=[
{t:"BANCO SEGURO: Su cuenta será bloqueada hoy. Ingrese a https://segur0-banco.com/verificar y confirme su clave.",r:0,e:"Es falso. Mete apuro, trae una dirección web rara (fíjese en el cero en lugar de la o) y pide su clave."},
{t:"Usted realizó un pago de S/ 20 a Bodega Don Luis. Si no reconoce esta operación, comuníquese por los canales oficiales de su aplicación.",r:1,e:"Parece verdadero. No pide claves ni códigos, no trae enlaces y usted reconoce la operación. Aun así, revise sus movimientos en su aplicación."},
{t:"Llamada: «Soy del banco. Para cancelar un cargo, dígame el código que le llegó por mensaje.»",r:0,e:"Es falso (vishing). Los códigos son solo suyos."},
{t:"¡Ganó un premio! Para recibirlo envíe su código de verificación por WhatsApp en los próximos 10 minutos.",r:0,e:"Es falso. Promete un premio, mete apuro y pide un código."},
{t:"Mensaje de un número nuevo: «Abuela, cambié de celular. Envíame S/ 300 urgente a este número».",r:0,e:"Parece falso. Antes de enviar dinero, llame a su familiar al número que ya tiene guardado."},
{t:"Aviso dentro de su aplicación: «Ingresó desde un celular nuevo. Si no fue usted, cambie su clave desde la aplicación».",r:1,e:"Parece verdadero. Llega dentro de su aplicación, no trae enlaces y no le pide datos. Si no fue usted, actúe desde la aplicación."}
];
var i=0,ok=0,dn=false;
var K=[{k:'sms',n:'BANCO SEGURO'},{k:'app',n:'Mi billetera'},{k:'call',n:'Número desconocido'},{k:'wa',n:'Premios Perú'},{k:'wa',n:'Número nuevo'},{k:'app',n:'Mi billetera'}];
function draw(q){var m=K[i],b=$('m1'),h=$('hd1');b.textContent='';h.textContent='';var av=D.createElement('span');av.className='av';av.textContent=m.n.charAt(0);var w=D.createElement('div'),nm=D.createElement('b'),sm=D.createElement('small');nm.textContent=m.n;sm.textContent={sms:'Mensaje de texto',wa:'WhatsApp',call:'Llamada entrante',app:'Aviso de la aplicación'}[m.k];w.appendChild(nm);w.appendChild(sm);h.appendChild(av);h.appendChild(w);var u=D.createElement('div');u.className='bub '+m.k;u.textContent=q.t;b.appendChild(u);if(m.k==='call'){var c=D.createElement('div');c.className='cl';['Contestar','Colgar'].forEach(function(x,n){var s=D.createElement('span');s.className='cb'+(n?' r':'');s.textContent=x;c.appendChild(s)});b.appendChild(c)}}
function sh1(){dn=false;$("f1").textContent="";$("s1").hidden=true;$("o1").hidden=false;$("p1").textContent="Mensaje "+(i+1)+" de "+Q.length;draw(Q[i])}
$("o1").addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b||dn)return;dn=true;var a=+b.dataset.r===Q[i].r;if(a){ok++;star()}
$("f1").className="fb "+(a?"good":"nope");$("f1").textContent=(a?"¡Bien! ":"Casi. ")+Q[i].e;$("s1").hidden=false;$("s1").textContent=i===Q.length-1?"Ver resultado":"Siguiente"});
$("s1").onclick=function(){if(i>=Q.length){i=0;ok=0;sh1();return}i++;if(i>=Q.length){$("p1").textContent="Terminó";boom();$("o1").hidden=true;$("hd1").textContent="";$("m1").textContent="Acertó "+ok+" de "+Q.length+". Ante la duda, pause y llame usted a su entidad por un canal oficial.";$("f1").textContent="";$("s1").textContent="Jugar de nuevo"}else sh1()};
sh1();
/* juego 2 */
var M=["BANCO SEGURO: {URGENTE}. Su cuenta {será bloqueada en 10 minutos}. Ingrese a {https://segur0-banco.com/verificar} y {confirme su clave}.","¡Felicidades! {Ganó un premio}. Envíe su {código de verificación} por WhatsApp {ahora mismo} o lo perderá."];
var j=0,fd=0,tot=0;
function sh2(){var t=M[j],h="";fd=0;tot=0;$("m2").textContent="";var bb=D.createElement("div");bb.className="bub";$("m2").appendChild(bb);$("s2").hidden=true;$("f2").textContent="";$("p2").textContent="Mensaje "+(j+1)+" de "+M.length;
t.split(/(\{[^}]+\})/).forEach(function(p){var f=p.charAt(0)==="{",s=f?p.slice(1,-1):p;if(f)tot++;p.split(/(\s+)/).forEach(function(w){if(!w.trim()){bb.appendChild(D.createTextNode(w));return}var sp=D.createElement("span");sp.className="w";sp.textContent=w;sp.dataset.f=f?"1":"0";sp.dataset.g=f?s:"";bb.appendChild(sp)})})}
$("m2").addEventListener("click",function(e){var w=e.target;if(!w.classList.contains("w")||w.classList.contains("f"))return;
if(w.dataset.f==="1"){w.classList.add("f");star();var seen=$("m2").querySelectorAll(".w.f").length,need=$("m2").querySelectorAll('.w[data-f="1"]').length;$("f2").className="fb good";$("f2").textContent="¡Señal encontrada!";if(seen===need){boom();$("f2").textContent="¡Las atrapó todas! Apuro, amenaza, enlace y pedido de datos son señales de alerta.";$("s2").hidden=false;$("s2").textContent=j===M.length-1?"Jugar de nuevo":"Siguiente"}}
else{w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake");$("f2").className="fb nope";$("f2").textContent="Esa palabra no es una señal. Busque apuro, amenazas, enlaces o pedidos de datos."}});
$("s2").onclick=function(){j=(j+1)%M.length;sh2()};sh2();
/* juego 3 */
var P=[["Phishing","Correo o página falsa que imita a una entidad"],["Smishing","Mensaje de texto o WhatsApp con enlace falso"],["Vishing","Llamada que se hace pasar por el banco"],["Wangiri","Llamada muy corta para que usted devuelva la llamada"]];
var sel=null,hits=0;
function sh3(){var A=[],B=[];P.forEach(function(p,k){A.push({k:k,t:p[0]});B.push({k:k,t:p[1]})});B.sort(function(){return Math.random()-.5});var pr=$("pr");pr.textContent="";hits=0;sel=null;$("f3").textContent="";
A.concat(B).forEach(function(o,n){var b=D.createElement("button");b.className="btn";b.textContent=o.t;b.dataset.k=o.k;b.dataset.s=n<4?"a":"b";pr.appendChild(b)});
var bs=[].slice.call(pr.children),a=bs.slice(0,4),c=bs.slice(4);pr.textContent="";a.forEach(function(x,n){pr.appendChild(x);pr.appendChild(c[n])})}
$("pr").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
if(!sel){sel=b;b.classList.add("sel");return}
if(sel===b){b.classList.remove("sel");sel=null;return}
if(sel.dataset.s===b.dataset.s){sel.classList.remove("sel");sel=b;b.classList.add("sel");return}
if(sel.dataset.k===b.dataset.k){sel.classList.remove("sel");sel.classList.add("dn");b.classList.add("dn");sel=null;hits++;star();$("f3").className="fb good";if(hits===4)boom();$("f3").textContent=hits===4?"¡Perfecto! Unió las cuatro. Toque cualquier lugar para jugar de nuevo.":"¡Correcto!";if(hits===4)setTimeout(function(){$("f3").textContent="¡Perfecto! Unió las cuatro."},0)}
else{sel.classList.remove("sel");sel.classList.add("shake");b.classList.add("shake");var s2=sel;setTimeout(function(){s2.classList.remove("shake");b.classList.remove("shake")},400);sel=null;$("f3").className="fb nope";$("f3").textContent="Esa no es la pareja. Intente de nuevo."}});
sh3();
$('r3').onclick=function(){sh3()};$('r4').onclick=function(){sh4()};
/* juego 4 */
var S=["Pare: corte la llamada","Llame a su entidad por un canal oficial","Presente un reclamo si hubo un cobro","Pida ayuda a las autoridades si fue estafa"],nx=0;
function sh4(){nx=0;var od=$("od");od.textContent="";$("f4").textContent="";S.map(function(t,k){return{t:t,k:k}}).sort(function(){return Math.random()-.5}).forEach(function(o){var b=D.createElement("button");b.className="btn";b.textContent=o.t;b.dataset.k=o.k;od.appendChild(b)})}
$("od").addEventListener("click",function(e){var b=e.target.closest("button");if(!b||b.classList.contains("dn"))return;
if(+b.dataset.k===nx){b.classList.add("dn");b.textContent=(nx+1)+". "+b.textContent;nx++;star();if(nx===S.length)boom();$("f4").className="fb good";$("f4").textContent=nx===S.length?"¡Excelente! Ese es el orden correcto.":"¡Bien! Siga con el siguiente paso."}
else{b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");$("f4").className="fb nope";$("f4").textContent="Todavía no. Piense qué conviene hacer en ese momento."}});
sh4();
/* simulador de decisiones: casos ficticios, resultados educativos y sin datos personales */
var SC={
code:{title:"Una llamada inesperada",story:"Alguien que dice ser del banco asegura que hay un problema y le pide el código que acaba de llegar a su celular.",question:"¿Qué haría primero?",options:[
{text:"Le dicto el código para que bloquee la cuenta.",safe:false,feedback:"El código puede autorizar una operación o dar acceso a su cuenta. Una persona legítima no necesita que usted se lo dicte.",title:"La llamada podría terminar en una operación no autorizada."},
{text:"Cuelgo y contacto al banco usando el número oficial.",safe:true,feedback:"¡Buena decisión! Usted corta la presión y verifica por un canal que elige, no por el número o enlace de la llamada.",title:"Usted conserva el control."},
{text:"Le pido que me mande un enlace para revisar el problema.",safe:false,feedback:"Un enlace enviado durante una llamada puede llevar a una página falsa. No lo abra; busque usted el canal oficial.",title:"El enlace podría llevar a una página falsa."}
],steps:["Cuelgue sin compartir el código.","Abra la aplicación oficial o llame al número que figura en su tarjeta o estado de cuenta.","Si compartió el código, avise de inmediato a la entidad y siga sus instrucciones."]},
family:{title:"Un mensaje urgente de un familiar",story:"Recibe un mensaje desde un número nuevo: «Soy tu nieto, cambié de celular. Necesito dinero ahora; no me llames porque no puedo hablar».",question:"¿Cómo comprueba que realmente es su familiar?",options:[
{text:"Envío el dinero rápido para ayudarlo.",safe:false,feedback:"La urgencia y el cambio de número son señales para detenerse. Una transferencia puede ser difícil de recuperar.",title:"Podría enviar dinero a una persona desconocida."},
{text:"Llamo al número de siempre o confirmo con otro familiar.",safe:true,feedback:"¡Bien hecho! Usa un contacto conocido para comprobar la historia antes de hacer cualquier transferencia.",title:"Usted verifica antes de enviar dinero."},
{text:"Le pido por chat su nombre completo y su fecha de nacimiento.",safe:false,feedback:"Esos datos podrían conocerse o adivinarse y no prueban quién escribe. Use un número que ya tenga guardado.",title:"Los datos personales no confirman la identidad."}
],steps:["No transfiera mientras no confirme la identidad.","Llame al número que ya tenía guardado o consulte a otro familiar de confianza.","No comparta sus claves ni códigos, aunque la persona parezca conocida."]},
phone:{title:"Perdió el celular",story:"No encuentra su celular y tenía abierta una aplicación de billetera digital. No sabe quién podría encontrarlo.",question:"¿Qué acción conviene priorizar?",options:[
{text:"Espero a ver si alguien lo devuelve.",safe:false,feedback:"Mientras espera, otra persona podría intentar usar el equipo o la línea. Conviene actuar pronto desde otro teléfono seguro.",title:"Esperar puede dar tiempo a que usen el equipo."},
{text:"Desde otro teléfono, aviso a mi operadora y a la entidad financiera.",safe:true,feedback:"¡Correcto! Así puede pedir que bloqueen la línea y recibir orientación para proteger sus cuentas.",title:"Usted reduce el riesgo con ayuda oficial."},
{text:"Le doy mis claves a alguien para que busque el celular.",safe:false,feedback:"No comparta claves ni códigos con nadie. Use las opciones oficiales de bloqueo desde otro equipo seguro.",title:"Compartir claves aumenta el riesgo."}
],steps:["Pida a su operadora bloquear la línea y la tarjeta SIM.","Contacte a la entidad financiera por un canal oficial para proteger la billetera.","Use las herramientas oficiales para bloquear el equipo y cambie claves desde un dispositivo seguro."]},
transfer:{title:"Una transferencia sospechosa",story:"Después de abrir un enlace de un mensaje, hizo una transferencia y ahora sospecha que la página era falsa.",question:"¿Qué hace a continuación?",options:[
{text:"Contactar pronto a mi entidad por un canal oficial y reportar lo ocurrido.",safe:true,feedback:"Buena respuesta. Avisar pronto ayuda a que la entidad le indique qué medidas tomar. No se puede garantizar que el dinero se recupere, pero sí pedir orientación y registrar el caso.",title:"Usted activa los canales de ayuda."},
{text:"Responder al mensaje y pagar una tarifa para recuperar el dinero.",safe:false,feedback:"Podría ser una segunda estafa. No envíe más dinero ni use los datos de contacto del mensaje.",title:"Podría perder todavía más dinero."},
{text:"Borrar todos los mensajes y esperar unos días.",safe:false,feedback:"Los mensajes pueden servir como evidencia y demorar el aviso puede limitar opciones. Guárdelos y contacte pronto a su entidad.",title:"Esperar y borrar evidencia no ayuda."}
],steps:["Contacte a su entidad de inmediato por su aplicación, web o teléfono oficial.","Pida registrar el reclamo y siga las instrucciones para proteger sus cuentas.","Guarde mensajes y comprobantes; no pague a terceros que prometan recuperar el dinero."]}
};
var simVisited={},simAwarded={},simCurrent=null;
function simChoose(key){
var c=SC[key];if(!c)return;
simCurrent=key;
D.querySelectorAll(".sim-case").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.case===key?"true":"false")});
$("sim-tag").textContent="Situación: "+c.title;
$("sim-title").textContent=c.title;
$("sim-story").textContent=c.story;
$("sim-question").textContent=c.question;
$("sim-options").textContent="";
$("sim-result").hidden=true;
c.options.map(function(o,n){return{o:o,n:n}}).sort(function(){return Math.random()-.5}).forEach(function(w){var option=w.o,index=w.n;
var b=D.createElement("button");b.type="button";b.className="btn";b.textContent=option.text;
b.addEventListener("click",function(){simAnswer(key,index)});
$("sim-options").appendChild(b)
});
}
function simAnswer(key,index){
var c=SC[key],choice=c.options[index];if(!choice)return;
simVisited[key]=true;
if(choice.safe&&!simAwarded[key]){simAwarded[key]=true;star()}
$("sim-options").textContent="";
$("sim-outcome-title").textContent=choice.title;
$("sim-feedback").textContent=choice.feedback;
$("sim-result").className="sim-result "+(choice.safe?"":"unsafe");
$("sim-steps").textContent="";
c.steps.forEach(function(step){var li=D.createElement("li");li.textContent=step;$("sim-steps").appendChild(li)});
$("sim-result").hidden=false;
var count=Object.keys(simVisited).length;
$("sim-progress").value=count;
$("sim-progress-label").textContent="Situaciones exploradas: "+count+" de 4";
if(count===4){$("sim-print-card").hidden=false;boom()}
}
D.querySelectorAll(".sim-case").forEach(function(b){b.addEventListener("click",function(){simChoose(b.dataset.case)})});
$("sim-retry").addEventListener("click",function(){if(simCurrent)simChoose(simCurrent)});
$("sim-print").addEventListener("click",function(){var clear=function(){D.body.classList.remove("print-sim-card")};addEventListener("afterprint",clear,{once:true});D.body.classList.add("print-sim-card");window.print()});
$("more-toggle").addEventListener("click",function(){var n=$("more-nav"),open=n.hidden;n.hidden=!open;this.setAttribute("aria-expanded",open?"true":"false");this.textContent=open?"Menos secciones":"Más secciones"});
})();
