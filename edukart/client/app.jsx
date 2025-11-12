const { useState, useEffect } = React;
const { createRoot } = ReactDOM;
const { BrowserRouter, Routes, Route, Link, useParams, useNavigate, useLocation } = ReactRouterDOM;

// --- Configuration for Mock Mode vs. Live Mode ---
// Set to `true` to use mock data and mock API calls.
// Set to `false` to use the actual backend API.
const MOCK_MODE = true; // Change this to false for live mode


// ---------- Navbar ----------
function Navbar(){
  const [count, setCount] = useState(ut.cartCount());
  useEffect(()=>{
    const t = setInterval(()=> setCount(ut.cartCount()), 800);
    return ()=> clearInterval(t);
  },[]);
  const user = (()=>{
    try { return JSON.parse(localStorage.getItem('EDUKART_USER')||'null'); } catch { return null; }
  })();
  const nav = useNavigate();
  function logout(){
    localStorage.removeItem('EDUKART_TOKEN');
    localStorage.removeItem('EDUKART_USER');
    nav('/');
  }
  return (
    <div className="nav">
      <div className="container navinner">
        <Link className="brand" to="/">EduKart</Link>
        <div className="navlinks">
          <Link to="/cart">Cart <span className="badge">{count}</span></Link>
          <Link to="/orders">Orders</Link>
          {user ? <button onClick={logout}>Logout</button> : <Link to="/login">Login</Link>}
        </div>
      </div>
    </div>
  );
}

// ---------- Catalog ----------
function Catalog(){
  const [data, setData] = useState({ items:[], total:0 });
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [page, setPage] = useState(1);

  useEffect(()=>{
    if (MOCK_MODE) {
      mockApi.get('/api/products', { page, limit:12, search:q, category:cat }).then(setData).catch(console.error);
    } else {
      api.get('/api/products', { page, limit:12, search:q, category:cat }).then(setData).catch(console.error);
    }
  },[q, cat, page]);
  return (
    <div className="container">
      <div className="row mt3">
        <input className="input" placeholder="Search…" value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} />
        <select value={cat} onChange={e=>{setCat(e.target.value); setPage(1);}}>
          <option value="">All</option>
          <option>Books</option><option>Courses</option><option>Stationery</option><option>Instruments</option><option>Drawing</option><option>Electronics</option><option>Software</option><option>Art Supplies</option>
        </select>
      </div>
      <div className="grid mt3">
        {data.items.map(p => (
          <div className="card" key={p._id}>
            <Link to={'/product/'+p._id}><img src={p.img} alt={p.title}/></Link>
            <div className="mt2" style={{fontWeight:600}}>{p.title}</div>
            <div className="mt2">{ut.currency(p.price)}</div>
            <button className="btn mt2" onClick={()=> ut.addToCart(p)}>Add to cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Product Detail ----------
function ProductPage(){
  const { id } = useParams();
  const [p, setP] = useState(null);
  useEffect(()=>{
    if (MOCK_MODE) {
      mockApi.get('/api/products/'+id).then(setP);
    } else {
      api.get('/api/products/'+id).then(setP);
    }
  },[id]);
  if(!p) return <div className="container mt3">Loading…</div>;
  return (
    <div className="container mt3">
      <div className="row">
        <img src={p.img} alt={p.title} style={{width:'45%', borderRadius:12}}/>
        <div style={{flex:1}}>
          <h2>{p.title}</h2>
          <p style={{color:'#6b7280'}}>{p.desc}</p>
          <div className="mt2" style={{fontSize:20, fontWeight:600}}>{ut.currency(p.price)}</div>
          <button className="btn primary mt2" onClick={()=> ut.addToCart(p)}>Add to cart</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Cart ----------
function Cart(){
  const [items, setItems] = useState(ut.readCart());
  const subtotal = items.reduce((s,it)=> s + (it.price||0) * (it.qty||0), 0);
  function setQty(id, q){
    const next = items.map(it => it._id===id ? {...it, qty: Math.max(1, Number(q)||1)} : it);
    setItems(next); ut.writeCart(next);
  }
  function removeItem(id){
    const next = items.filter(it => it._id!==id);
    setItems(next); ut.writeCart(next);
  }
  async function checkout(){
    const token = localStorage.getItem('EDUKART_TOKEN');
    if(!token) { alert('Please login first'); return; }
    const payload = { 
      items: items.map(({_id, title, price, qty})=>({productId:_id, title, price, qty})), 
      address: 'Default address'
    };
    let res;
    if (MOCK_MODE) {
      res = await mockApi.post('/api/orders', payload);
    } else {
      res = await api.post('/api/orders', payload);
    }
    alert('Order placed: '+res._id);
    ut.writeCart([]); setItems([]);
  }
  return (
    <div className="container mt3">
      <h2>Cart</h2>
      <table className="table mt2">
        <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th></th></tr></thead>
        <tbody>
          {items.map(it=>(
            <tr key={it._id}>
              <td>{it.title}</td>
              <td>{ut.currency(it.price)}</td>
              <td><input className="input" style={{width:80}} type="number" min="1" value={it.qty}
                  onChange={e=> setQty(it._id, e.target.value)} /></td>
              <td><button className="btn" onClick={()=>removeItem(it._id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt2" style={{fontSize:18}}>Subtotal: <b>{ut.currency(subtotal)}</b></div>
      <button className="btn primary mt2" disabled={!items.length} onClick={checkout}>Checkout (COD)</button>
    </div>
  );
}

// ---------- Auth ----------
function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const nav = useNavigate();
  async function submit(e){
    e.preventDefault();
    let res;
    if (MOCK_MODE) {
      res = await mockApi.post('/api/auth/login', { email, password });
    } else {
      res = await api.post('/api/auth/login', { email, password });
    }
    localStorage.setItem('EDUKART_TOKEN', res.token);
    localStorage.setItem('EDUKART_USER', JSON.stringify(res.user));
    nav('/');
  }
  return (
    <div className="container mt3" style={{maxWidth:420}}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <input className="input mt2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input mt2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn primary mt3" type="submit">Login</button>
      </form>
    </div>
  );
}

function Register(){
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const nav = useNavigate();
  async function submit(e){
    e.preventDefault();
    let res;
    if (MOCK_MODE) {
      res = await mockApi.post('/api/auth/register', { name, email, password });
    } else {
      res = await api.post('/api/auth/register', { name, email, password });
    }
    localStorage.setItem('EDUKART_TOKEN', res.token);
    localStorage.setItem('EDUKART_USER', JSON.stringify(res.user));
    nav('/');
  }
  return (
    <div className="container mt3" style={{maxWidth:420}}>
      <h2>Create account</h2>
      <form onSubmit={submit}>
        <input className="input mt2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input mt2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input mt2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn primary mt3" type="submit">Register</button>
      </form>
    </div>
  );
}

// ---------- Orders ----------
function Orders(){
  const [orders, setOrders] = useState([]);
  useEffect(()=>{
    if (MOCK_MODE) {
      mockApi.get('/api/orders/mine').then(setOrders).catch(console.error);
    } else {
      api.get('/api/orders/mine').then(setOrders).catch(console.error);
    }
  },[]);
  return (
    <div className="container mt3">
      <h2>My Orders</h2>
      {!orders.length && <div className="mt2">No orders yet.</div>}
      {orders.map(o=>(
        <div key={o._id} className="card mt2">
          <div><b>Order #{o._id}</b></div>
          <div>Status: {o.status} • Total: {ut.currency(o.total)}</div>
        </div>
      ))}
    </div>
  );
}

// ---------- App ----------
function App(){
  return (
    <BrowserRouter>
      <Navbar/>
      <Routes>
        <Route path="/" element={<Catalog/>} />
        <Route path="/product/:id" element={<ProductPage/>} />
        <Route path="/cart" element={<Cart/>} />
        <Route path="/orders" element={<Orders/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
      </Routes>
      <div className="footer">
        <div className="container">© {new Date().getFullYear()} EduKart</div>
      </div>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App/>);

// --- Mock API Implementation (for MOCK_MODE) ---
const mockProducts = [
  { _id: 'p1', title: 'The Great Gatsby', desc: 'A classic novel by F. Scott Fitzgerald.', price: 12.99, img: 'https://via.placeholder.com/150/FF5733/FFFFFF?text=Gatsby', category: 'Books' },
  { _id: 'p2', title: 'Calculus I Course', desc: 'An introductory course to differential calculus.', price: 49.99, img: 'https://via.placeholder.com/150/33FF57/FFFFFF?text=Calculus', category: 'Courses' },
  { _id: 'p3', title: 'Notebook (A4, 100 pages)', desc: 'High-quality notebook for all your notes.', price: 3.50, img: 'https://via.placeholder.com/150/3357FF/FFFFFF?text=Notebook', category: 'Stationery' },
  { _id: 'p4', title: 'Geometry Set', desc: 'Includes compass, ruler, protractor, and set squares.', price: 8.75, img: 'https://via.placeholder.com/150/FF33A1/FFFFFF?text=Geometry', category: 'Instruments' },
  { _id: 'p5', title: 'Drawing Pencils Set', desc: 'Set of 12 graphite pencils (2H-8B).', price: 15.00, img: 'https://via.placeholder.com/150/A1FF33/FFFFFF?text=Pencils', category: 'Drawing' },
  { _id: 'p6', title: 'Advanced Physics Textbook', desc: 'Comprehensive textbook for advanced physics students.', price: 75.00, img: 'https://via.placeholder.com/150/FF8C33/FFFFFF?text=Physics', category: 'Books' },
  { _id: 'p7', title: 'Web Development Bootcamp', desc: 'Learn full-stack web development from scratch.', price: 199.99, img: 'https://via.placeholder.com/150/33FFD4/FFFFFF?text=WebDev', category: 'Courses' },
  { _id: 'p8', title: 'Eraser Pack (5 pcs)', desc: 'Soft, smudge-free erasers.', price: 2.00, img: 'https://via.placeholder.com/150/8C33FF/FFFFFF?text=Erasers', category: 'Stationery' },
  { _id: 'p9', title: 'Microscope', desc: 'Beginner-friendly microscope for science enthusiasts.', price: 120.00, img: 'https://via.placeholder.com/150/FF336B/FFFFFF?text=Microscope', category: 'Instruments' },
  { _id: 'p10', title: 'Watercolor Paint Set', desc: '24 vibrant watercolor cakes with brush.', price: 25.50, img: 'https://via.placeholder.com/150/336BFF/FFFFFF?text=Watercolor', category: 'Drawing' },
  { _id: 'p11', title: 'Introduction to Python', desc: 'A beginner-friendly guide to Python programming.', price: 35.00, img: 'https://via.placeholder.com/150/FFD433/FFFFFF?text=Python', category: 'Books' },
  { _id: 'p12', title: 'Data Science Fundamentals', desc: 'Online course covering statistics, machine learning, and data visualization.', price: 149.99, img: 'https://via.placeholder.com/150/33FF8C/FFFFFF?text=DataScience', category: 'Courses' },
  { _id: 'p13', title: 'Scientific Calculator', desc: 'Advanced scientific calculator for high school and college.', price: 29.99, img: 'https://via.placeholder.com/150/8CFF33/FFFFFF?text=Calculator', category: 'Electronics' },
  { _id: 'p14', title: 'Adobe Creative Cloud Subscription (1 Year)', desc: 'Access to Photoshop, Illustrator, Premiere Pro, and more.', price: 239.99, img: 'https://via.placeholder.com/150/FF33D4/FFFFFF?text=AdobeCC', category: 'Software' },
  { _id: 'p15', title: 'Acrylic Paint Set (12 colors)', desc: 'High-quality acrylic paints for artists.', price: 18.00, img: 'https://via.placeholder.com/150/D433FF/FFFFFF?text=Acrylics', category: 'Art Supplies' },
  { _id: 'p16', title: 'Organic Chemistry Model Kit', desc: 'Molecular model kit for organic chemistry students.', price: 45.00, img: 'https://via.placeholder.com/150/33D4FF/FFFFFF?text=ChemKit', category: 'Instruments' },
  { _id: 'p17', title: 'Digital Drawing Tablet', desc: 'Wacom Intuos drawing tablet for digital artists.', price: 99.00, img: 'https://via.placeholder.com/150/FF6B33/FFFFFF?text=DrawingTablet', category: 'Drawing' },
  { _id: 'p18', title: 'SQL for Data Analysis Course', desc: 'Learn SQL for effective data querying and analysis.', price: 79.99, img: 'https://via.placeholder.com/150/6B33FF/FFFFFF?text=SQLCourse', category: 'Courses' },
  { _id: 'p19', title: 'Fountain Pen Set', desc: 'Elegant fountain pen with ink cartridges.', price: 22.00, img: 'https://via.placeholder.com/150/33FF6B/FFFFFF?text=FountainPen', category: 'Stationery' },
  { _id: 'p20', title: 'C++ Programming Book', desc: 'A comprehensive guide to C++ programming.', price: 55.00, img: 'https://via.placeholder.com/150/FF338C/FFFFFF?text=C++Book', category: 'Books' },
];

let mockUsers = [{ email: 'test@example.com', password: 'password', name: 'Test User', _id: 'u1' }];
let mockOrders = [];
let nextOrderId = 1;

const mockApi = {
  get: (url, params = {}) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (url === '/api/products') {
          let filteredProducts = mockProducts;
          if (params.search) {
            const searchTerm = params.search.toLowerCase();
            filteredProducts = filteredProducts.filter(p =>
              p.title.toLowerCase().includes(searchTerm) || p.desc.toLowerCase().includes(searchTerm)
            );
          }
          if (params.category) {
            filteredProducts = filteredProducts.filter(p => p.category === params.category);
          }

          const page = parseInt(params.page) || 1;
          const limit = parseInt(params.limit) || 12;
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

          resolve({ items: paginatedProducts, total: filteredProducts.length });
        } else if (url.startsWith('/api/products/')) {
          const id = url.split('/').pop();
          const product = mockProducts.find(p => p._id === id);
          if (product) {
            resolve(product);
          } else {
            reject({ status: 404, message: 'Product not found' });
          }
        } else if (url === '/api/orders/mine') {
          // In a real app, this would check the token for the user ID
          // For mock, we'll just return all mock orders for simplicity
          resolve(mockOrders);
        } else {
          reject({ status: 404, message: 'Not Found' });
        }
      }, 500); // Simulate network delay
    });
  },
  post: (url, data) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (url === '/api/auth/login') {
          const user = mockUsers.find(u => u.email === data.email && u.password === data.password);
          if (user) {
            resolve({ token: 'mock-token-123', user: { _id: user._id, name: user.name, email: user.email } });
          } else {
            reject({ status: 401, message: 'Invalid credentials' });
          }
        } else if (url === '/api/auth/register') {
          if (mockUsers.some(u => u.email === data.email)) {
            reject({ status: 409, message: 'User with this email already exists' });
          } else {
            const newUser = { _id: `u${mockUsers.length + 1}`, name: data.name, email: data.email, password: data.password };
            mockUsers.push(newUser);
            resolve({ token: 'mock-token-123', user: { _id: newUser._id, name: newUser.name, email: newUser.email } });
          }
        } else if (url === '/api/orders') {
          // Simulate order creation
          const newOrder = {
            _id: `ORD-${nextOrderId++}`,
            userId: 'mock-user-id', // In a real app, this would come from the token
            items: data.items,
            address: data.address,
            total: data.items.reduce((sum, item) => sum + item.price * item.qty, 0),
            status: 'Pending',
            createdAt: new Date().toISOString(),
          };
          mockOrders.push(newOrder);
          resolve(newOrder);
        } else {
          reject({ status: 404, message: 'Not Found' });
        }
      }, 500); // Simulate network delay
    });
  },
};
