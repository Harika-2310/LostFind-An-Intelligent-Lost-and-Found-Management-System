const categories = ["All", "Electronics", "Bags", "Keys", "Documents", "Pets", "Jewelry", "Clothing", "Other"];
const icons = { Electronics:"⌚", Bags:"▰", Keys:"⚿", Documents:"▤", Pets:"♧", Jewelry:"◇", Clothing:"♜", Other:"?" };
const colors = ["#dceee8", "#f5dfcd", "#e1e5f5", "#f5e5ab", "#e8d9ee", "#dceaf1"];
const starterItems = [
  {id:1,title:"Brown leather wallet",category:"Bags",location:"City Park, west gate",date:"2026-06-19",description:"A wallet found beside a park bench.",privateDetails:"A small star is written in blue ink inside. It contains a library card.",questions:[{question:"What symbol is written inside?",answer:"star"},{question:"What type of card is inside?",answer:"library card"}],color:colors[1],status:"open"},
  {id:2,title:"Wireless earbuds case",category:"Electronics",location:"Central metro station",date:"2026-06-18",description:"A charging case found near platform two.",privateDetails:"There is a tiny crack near the charging port and one green sticker underneath.",questions:[{question:"Where is the small crack?",answer:"near the charging port"},{question:"What color is the sticker?",answer:"green"}],color:colors[0],status:"open"},
  {id:3,title:"Set of house keys",category:"Keys",location:"Lakeview Market",date:"2026-06-18",description:"A small key set found near the market.",privateDetails:"The key ring has a red number 7 tag and three keys.",questions:[{question:"What number is on the tag?",answer:"7"},{question:"How many keys are attached?",answer:"3"}],color:colors[3],status:"open"},
  {id:4,title:"Student ID card",category:"Documents",location:"University Road",date:"2026-06-17",description:"An identification card kept safely by the finder.",privateDetails:"The card belongs to the science department and expires in 2027.",questions:[{question:"Which department is on the card?",answer:"science"},{question:"What year does it expire?",answer:"2027"}],color:colors[2],status:"open"},
  {id:5,title:"Black canvas backpack",category:"Bags",location:"Riverside bus stop",date:"2026-06-16",description:"A backpack left near the bus shelter.",privateDetails:"The front pocket contains a yellow notebook and a blue pen.",questions:[{question:"What color is the notebook?",answer:"yellow"},{question:"What other item is in the front pocket?",answer:"blue pen"}],color:colors[4],status:"open"},
  {id:6,title:"Gold-colored bracelet",category:"Jewelry",location:"Greenfield Mall",date:"2026-06-15",description:"A bracelet found outside a clothing store.",privateDetails:"The clasp has the initials AM and a small moon charm.",questions:[{question:"What initials are on the clasp?",answer:"am"},{question:"What shape is the charm?",answer:"moon"}],color:colors[5],status:"open"}
];

let items = loadItems();
let activeCategory = "All";
const verifiedIds = new Set(JSON.parse(sessionStorage.getItem("lostfind-verified") || "[]"));
const grid = document.querySelector("#itemGrid");
const empty = document.querySelector("#emptyState");
const queryInput = document.querySelector("#listSearch");
const categoryFilter = document.querySelector("#categoryFilter");
const sortFilter = document.querySelector("#sortFilter");
const reportDialog = document.querySelector("#reportDialog");
const detailDialog = document.querySelector("#detailDialog");

function loadItems(){
  const stored = JSON.parse(localStorage.getItem("lostfind-items") || "null");
  const source=stored||starterItems;
  return source.map((item,index)=>{
    const existing=item.questions?.length>=2?[...item.questions]:[...starterItems[index%starterItems.length].questions];
    if(existing.length<3) existing.push({question:"Where exactly did you lose the item?",answer:item.location});
    if(existing.length<4) existing.push({question:"When did you lose the item? Give the approximate date, time, or how many days ago.",answer:item.date});
    const questions=existing;
    return {...item,status:item.status||"open",privateDetails:item.privateDetails||"Private details were not added to this older report.",questions,finderContact:item.finderContact||{email:"finder@lostfind.demo",phone:"+91 90000 00000"}};
  });
}
function saveItems(){localStorage.setItem("lostfind-items",JSON.stringify(items))}
function escapeHtml(text=""){const node=document.createElement("div");node.textContent=text;return node.innerHTML}
function formatDate(date){return new Intl.DateTimeFormat("en",{day:"numeric",month:"short",year:"numeric"}).format(new Date(date+"T00:00:00"))}
function normalizeAnswer(text){return text.toLowerCase().trim().replace(/[^a-z0-9]/g,"")}
function isVerified(item){return verifiedIds.has(item.id)}
function imageMarkup(item,scope="card"){
  if(!item.image) return `${icons[item.category]||icons.Other}`;
  const unlocked=isVerified(item);
  return `<img class="private-image ${unlocked?'':'locked'}" src="${item.image}" alt="${unlocked?escapeHtml(item.title):'Hidden item photo'}">${unlocked?'':`<div class="privacy-cover"><div><b>⌾</b>Photo hidden<br>Verify ownership to reveal</div></div>`}`;
}
function renderCategories(){
  document.querySelector("#categoryChips").innerHTML=categories.map(c=>`<button class="chip ${c===activeCategory?'active':''}" data-category="${c}">${c}</button>`).join("");
  document.querySelectorAll("[data-category]").forEach(btn=>btn.onclick=()=>{activeCategory=btn.dataset.category;categoryFilter.value=activeCategory;renderCategories();renderItems()});
}
function renderItems(){
  const q=queryInput.value.toLowerCase().trim();
  const category=categoryFilter.value;
  let filtered=items.filter(item=>(category==="All"||item.category===category)&&`${item.title} ${item.location} ${item.category}`.toLowerCase().includes(q));
  filtered.sort((a,b)=>sortFilter.value==="newest"?b.date.localeCompare(a.date):a.date.localeCompare(b.date));
  grid.innerHTML=filtered.map(item=>`<article class="item-card" data-id="${item.id}" tabindex="0"><div class="item-image" style="background:${item.color}"><span>${item.status==='returned'?'Returned':'Found'}</span>${imageMarkup(item)}</div><div class="item-body"><h3>${escapeHtml(item.title)}</h3><p>${isVerified(item)?escapeHtml(item.description):'Photo and identifying details are private until ownership is verified.'}</p><div class="meta"><span>⌖ ${escapeHtml(item.location)}</span><span>${formatDate(item.date)}</span></div></div></article>`).join("");
  empty.hidden=filtered.length!==0;
  document.querySelectorAll(".item-card").forEach(card=>{card.onclick=()=>showDetail(Number(card.dataset.id));card.onkeydown=e=>{if(e.key==="Enter")showDetail(Number(card.dataset.id))}});
}
function showDetail(id){
  const item=items.find(i=>i.id===id); if(!item)return;
  const verified=isVerified(item);
  const questions=item.questions||[];
  document.querySelector("#detailContent").innerHTML=`<div class="detail">
    <div class="detail-hero" style="background:${item.color}">${imageMarkup(item,"detail")}</div>
    <span class="kicker">${escapeHtml(item.category)} · ${item.status==='returned'?'Returned':'Found item'}</span>
    <h2>${escapeHtml(item.title)}</h2>
    <div class="detail-meta"><span>⌖ ${escapeHtml(item.location)}</span><span>${formatDate(item.date)}</span></div>
    ${verified?`<p>${escapeHtml(item.description)}</p><div class="verified-box"><h3>✓ Ownership verified</h3><p><strong>Private item details:</strong> ${escapeHtml(item.privateDetails)}</p></div>`:`<p class="locked-details">🔒 The real photo and identifying details are hidden. Answer the finder's questions to confirm this belongs to you.</p>`}
    ${item.status==='returned'?`<div class="returned-banner">✓ This item has been handed back to its owner.</div>`:verified?(item.ownerContact?connectionReady(item):ownerConnectionForm()):verificationForm(questions)}
  </div>`;
  if(!detailDialog.open) detailDialog.showModal();
  const verifyForm=document.querySelector("#verifyForm");
  if(verifyForm) verifyForm.onsubmit=e=>verifyOwnership(e,item);
  const ownerForm=document.querySelector("#ownerContactForm");
  if(ownerForm) ownerForm.onsubmit=e=>saveOwnerContact(e,item);
  const connectionButton=document.querySelector("#connectionButton");
  if(connectionButton) connectionButton.onclick=()=>window.location.href=`connection.html?id=${item.id}`;
}
function verificationForm(questions){
  return `<form class="verify-form" id="verifyForm"><h3>Verify that this is yours</h3><p>All answers must match the private information provided by the finder.</p>${questions.map((q,i)=>`<label>${escapeHtml(q.question)}<input name="answer${i}" required autocomplete="off" placeholder="Your answer"></label>`).join("")}<div class="proof-upload"><label>Ownership proof <span>(optional)</span><input name="proofs" type="file" accept="image/*,.pdf,application/pdf" multiple></label><small>Upload up to 3 photos, purchase receipts/bills, or PDFs. Maximum 1.5 MB each.</small><label>Proof note<textarea name="proofNote" rows="2" maxlength="300" placeholder="Explain how this proof connects you to the item"></textarea></label></div><p class="attempt-error" id="attemptError"></p><button class="btn btn-coral">Check answers and submit proof</button></form>`;
}
function ownerConnectionForm(){
  return `<form class="verify-form connection-form" id="ownerContactForm"><h3>Create a private connection</h3><p>Your answers matched. Add your contact details so you and the finder can arrange a safe handover.</p><label>Your name<input name="name" required maxlength="60" placeholder="Full name"></label><label>Your email<input name="email" type="email" required placeholder="you@example.com"></label><label>Your contact number<input name="phone" type="tel" required placeholder="e.g. +91 98765 43210"></label><p class="safe">These details are shown only on the verified connection page in this prototype.</p><button class="btn btn-coral">Connect with finder</button></form>`;
}
function connectionReady(){
  return `<div class="verified-box"><h3>Connection is ready</h3><p>Your private contact page has been created. Use it to contact the finder and arrange a safe return.</p><button class="btn btn-coral connection-button" id="connectionButton">Open connection page →</button></div>`;
}
function saveOwnerContact(event,item){
  event.preventDefault();const data=new FormData(event.currentTarget);
  item.ownerContact={name:data.get("name"),email:data.get("email"),phone:data.get("phone")};item.status="matched";saveItems();
  window.location.href=`connection.html?id=${item.id}`;
}
async function verifyOwnership(event,item){
  event.preventDefault();
  const data=new FormData(event.currentTarget);
  const matched=item.questions.every((q,i)=>normalizeAnswer(data.get(`answer${i}`)||"")===normalizeAnswer(q.answer));
  if(!matched){document.querySelector("#attemptError").textContent="Those answers do not match. Check the details and try again.";return}
  const button=event.currentTarget.querySelector("button");button.disabled=true;button.textContent="Preparing proof…";
  try{
    const files=[...event.currentTarget.querySelector('[name="proofs"]').files];
    item.ownerProofs=await prepareProofs(files);item.proofNote=data.get("proofNote")||"";saveItems();
  }catch(error){document.querySelector("#attemptError").textContent=error.message;button.disabled=false;button.textContent="Check answers and submit proof";return}
  verifiedIds.add(item.id);sessionStorage.setItem("lostfind-verified",JSON.stringify([...verifiedIds]));
  renderItems();showDetail(item.id);showToast("Ownership verified. The private photo and details are now visible.");
}
function confirmHandover(item){
  if(!confirm("Confirm that the verified owner has safely received this item?"))return;
  item.status="returned";saveItems();renderItems();showDetail(item.id);showToast("Handover confirmed. This item is now marked returned.");
}
function showToast(message){const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),3200)}
function resizeImage(file){
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const image=new Image();image.onerror=reject;image.onload=()=>{const max=900;const scale=Math.min(1,max/Math.max(image.width,image.height));const canvas=document.createElement("canvas");canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",.72))};image.src=reader.result};reader.readAsDataURL(file)});
}
function readDataUrl(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)})}
async function prepareProofs(files){
  if(files.length>3) throw new Error("Please upload no more than 3 proof files.");
  const proofs=[];
  for(const file of files){
    if(file.size>1.5*1024*1024) throw new Error(`${file.name} is larger than 1.5 MB.`);
    const isImage=file.type.startsWith("image/");const isPdf=file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf");
    if(!isImage&&!isPdf) throw new Error(`${file.name} is not a supported image or PDF.`);
    proofs.push({name:file.name,type:isImage?"image":"pdf",data:isImage?await resizeImage(file):await readDataUrl(file)});
  }
  return proofs;
}

categories.forEach(c=>{categoryFilter.insertAdjacentHTML("beforeend",c==="All"?"":`<option value="${c}">${c}</option>`);document.querySelector('#reportForm [name="category"]').insertAdjacentHTML("beforeend",c==="All"?"":`<option value="${c}">${c}</option>`) });
document.querySelectorAll("[data-open-report]").forEach(b=>b.onclick=()=>reportDialog.showModal());
document.querySelector("#closeDialog").onclick=document.querySelector("#cancelDialog").onclick=()=>reportDialog.close();
queryInput.oninput=renderItems; categoryFilter.onchange=()=>{activeCategory=categoryFilter.value;renderCategories();renderItems()}; sortFilter.onchange=renderItems;
document.querySelector("#viewAll").onclick=()=>{queryInput.value="";categoryFilter.value="All";activeCategory="All";renderCategories();renderItems()};
document.querySelector("#heroSearch").onsubmit=e=>{e.preventDefault();queryInput.value=document.querySelector("#heroQuery").value;renderItems();document.querySelector("#browse").scrollIntoView()};
document.querySelector("#reportForm").onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget;const submit=form.querySelector('[value="submit"]');submit.disabled=true;submit.textContent="Preparing photo…";
  try{
    const data=new FormData(form);const image=await resizeImage(data.get("image"));
    const item={id:Date.now(),title:data.get("title"),category:data.get("category"),location:data.get("location"),date:data.get("date"),description:data.get("description"),privateDetails:data.get("privateDetails"),finderContact:{email:data.get("finderEmail"),phone:data.get("finderPhone")},questions:[{question:data.get("question1"),answer:data.get("answer1")},{question:data.get("question2"),answer:data.get("answer2")},{question:"Where exactly did you lose the item?",answer:data.get("locationAnswer")},{question:"When did you lose the item? Give the approximate date, time, or how many days ago.",answer:data.get("lostTimeAnswer")}],image,color:colors[Math.floor(Math.random()*colors.length)],status:"open"};
    items.unshift(item);saveItems();form.reset();reportDialog.close();renderItems();showToast("Report published. Its photo and private details are protected.");
  }catch(error){showToast("The image could not be saved. Try a smaller photo.")}
  finally{submit.disabled=false;submit.textContent="Publish report";document.querySelector('#reportForm [name="date"]').value=new Date().toISOString().slice(0,10)}
};
document.querySelector('#reportForm [name="date"]').value=new Date().toISOString().slice(0,10);
renderCategories();renderItems();
