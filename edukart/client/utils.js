// Simple localStorage helpers
function readCart(){
  try { return JSON.parse(localStorage.getItem('EDUKART_CART') || '[]'); } catch { return []; }
}
function writeCart(items){
  localStorage.setItem('EDUKART_CART', JSON.stringify(items||[]));
}
function addToCart(item){
  const cart = readCart();
  const idx = cart.findIndex(x => x._id === item._id);
  if(idx>=0) cart[idx].qty += 1; else cart.push({ ...item, qty: 1 });
  writeCart(cart);
  // Dispatch a custom event to notify about cart changes
  window.dispatchEvent(new Event('cartUpdated'));
}
function cartCount(){
  return readCart().reduce((s,it)=>s+Number(it.qty||0),0);
}
function currency(n){ return '₹' + Number(n||0).toFixed(0); }

window.ut = { readCart, writeCart, addToCart, cartCount, currency };
