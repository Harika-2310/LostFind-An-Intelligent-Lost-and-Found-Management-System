const content=document.querySelector("#connectionContent");
const id=Number(new URLSearchParams(location.search).get("id"));
const items=JSON.parse(localStorage.getItem("lostfind-items")||"[]");
const verified=new Set(JSON.parse(sessionStorage.getItem("lostfind-verified")||"[]"));
const item=items.find(entry=>entry.id===id);

function escapeHtml(text=""){const node=document.createElement("div");node.textContent=text;return node.innerHTML}
function safeHref(value=""){return encodeURIComponent(value)}
function showToast(message){const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),3000)}

if(!item||!verified.has(id)||!item.ownerContact){
  content.innerHTML=`<section class="access-card"><div class="access-icon">🔒</div><span class="kicker">Private connection</span><h1>Verification required</h1><p>This connection page is available only after the ownership questions are answered and the owner provides contact details.</p><a class="btn btn-dark" href="index.html">Return to item search</a></section>`;
}else{
  renderConnection();
}

function renderConnection(){
  const returned=item.status==="returned";
  content.innerHTML=`
    <section class="connection-heading">
      <div class="verified-seal">✓</div><span class="kicker">Ownership verified</span>
      <h1>You’re connected.</h1>
      <p>The answers matched. Contact each other below and arrange a safe, public handover for <strong>${escapeHtml(item.title)}</strong>.</p>
    </section>
    <section class="people-grid">
      ${personCard("Finder / reporter",item.finderContact,"F")}
      <div class="connection-line"><span>↔</span><small>Verified connection</small></div>
      ${personCard("Verified owner",item.ownerContact,"O")}
    </section>
    ${proofSection()}
    <section class="meeting-card">
      <div><span class="kicker">Safe handover</span><h2>Meet smart. Return safely.</h2></div>
      <ul><li>Choose a busy public location during daylight.</li><li>Do not send money or share banking passwords.</li><li>Inspect the item before confirming the return.</li></ul>
      ${returned?`<div class="returned-banner">✓ Handover complete — this item is marked returned.</div>`:`<button class="btn btn-coral" id="completeButton">Confirm item was handed over</button>`}
    </section>`;
  const completeButton=document.querySelector("#completeButton");
  if(completeButton) completeButton.onclick=completeHandover;
  document.querySelectorAll("[data-copy]").forEach(button=>button.onclick=()=>{navigator.clipboard?.writeText(button.dataset.copy);showToast("Contact detail copied.")});
}
function proofSection(){
  const proofs=item.ownerProofs||[];
  if(!proofs.length&&!item.proofNote)return `<section class="proof-section empty-proof"><span class="kicker">Ownership evidence</span><h2>No additional proof uploaded</h2><p>The owner completed the private verification questions without attaching a file.</p></section>`;
  return `<section class="proof-section"><span class="kicker">Private ownership evidence</span><h2>Proof supplied by the owner</h2>${item.proofNote?`<p>${escapeHtml(item.proofNote)}</p>`:""}<div class="proof-grid">${proofs.map((proof,index)=>`<a class="proof-card" href="${proof.data}" target="_blank" rel="noopener" ${proof.type==='pdf'?`download="${escapeHtml(proof.name)}"`:''}>${proof.type==='image'?`<img src="${proof.data}" alt="Ownership proof ${index+1}">`:`<div class="pdf-icon">PDF</div>`}<span>${escapeHtml(proof.name)}</span><small>Open proof ↗</small></a>`).join("")}</div><div class="proof-warning">🔒 Keep receipts and documents private. Do not share banking information, passwords, or full identity numbers.</div></section>`;
}
function personCard(role,person,initial){
  const name=person.name||role;
  return `<article class="person-card"><div class="person-top"><div class="avatar">${initial}</div><div><span>${role}</span><h2>${escapeHtml(name)}</h2></div></div><div class="contact-row"><div><small>Email</small><a href="mailto:${safeHref(person.email)}">${escapeHtml(person.email)}</a></div><button data-copy="${escapeHtml(person.email)}" aria-label="Copy email">Copy</button></div><div class="contact-row"><div><small>Contact number</small><a href="tel:${safeHref(person.phone)}">${escapeHtml(person.phone)}</a></div><button data-copy="${escapeHtml(person.phone)}" aria-label="Copy contact number">Copy</button></div></article>`;
}
function completeHandover(){
  if(!confirm("Confirm the owner has received the item safely?"))return;
  const stored=JSON.parse(localStorage.getItem("lostfind-items")||"[]");const storedItem=stored.find(entry=>entry.id===id);
  if(storedItem){storedItem.status="returned";localStorage.setItem("lostfind-items",JSON.stringify(stored));item.status="returned";renderConnection();showToast("The item is now marked returned.")}
}
