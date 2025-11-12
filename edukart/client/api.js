// Basic API helper (no bundler). Configure base URL here.
window.EDUKART_API_BASE = window.EDUKART_API_BASE || "http://localhost:5000";

async function apiGet(path, params){
  const url = new URL(EDUKART_API_BASE + path);
  if(params){ Object.entries(params).forEach(([k,v]) => url.searchParams.set(k,v)); }
  const res = await fetch(url, { headers: authHeader() });
  if(!res.ok) throw new Error('GET ' + path + ' ' + res.status);
  return res.json();
}

async function apiPost(path, body){
  const res = await fetch(EDUKART_API_BASE + path, {
    method:'POST',
    headers: { 'Content-Type':'application/json', ...authHeader() },
    body: JSON.stringify(body || {})
  });
  if(!res.ok) throw new Error('POST ' + path + ' ' + res.status);
  return res.json();
}

function authHeader(){
  const token = localStorage.getItem('EDUKART_TOKEN');
  return token ? { 'Authorization':'Bearer ' + token } : {};
}

window.api = { get: apiGet, post: apiPost };
