const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ================= MONGODB =================

mongoose.connect("mongodb://127.0.0.1:27017/groceryDB")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

// ================= SCHEMAS =================

const UserSchema = new mongoose.Schema({
  name: String,
  password: String
});

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String
});

const CartSchema = new mongoose.Schema({
  username: String,
  productName: String,
  price: Number
});

const User = mongoose.model("User", UserSchema);
const Product = mongoose.model("Product", ProductSchema);
const Cart = mongoose.model("Cart", CartSchema);

// ================= INSERT PRODUCTS =================

app.get("/seed", async (req, res) => {

  await Product.deleteMany();

  await Product.insertMany([
    {
      name: "Rice",
      price: 120,
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400"
    },
    {
      name: "Milk",
      price: 40,
      image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400"
    },
    {
      name: "Apple",
      price: 150,
      image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400"
    },
    {
      name: "Sugar",
      price: 60,
      image: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400"
    }
  ]);

  res.send("Products Inserted");
});

// ================= REGISTER =================

app.post("/register", async (req, res) => {

  const { name, password } = req.body;

  const existingUser = await User.findOne({ name });

  if (existingUser) {
    return res.json({
      ok: false,
      message: "User already exists"
    });
  }

  await User.create({
    name,
    password
  });

  res.json({
    ok: true,
    message: "Registered Successfully"
  });
});

// ================= LOGIN =================

app.post("/login", async (req, res) => {

  const { name, password } = req.body;

  const user = await User.findOne({
    name,
    password
  });

  if (!user) {
    return res.json({
      ok: false,
      message: "Invalid Credentials"
    });
  }

  res.json({
    ok: true,
    message: "Login Success"
  });
});

// ================= PRODUCTS =================

app.get("/products", async (req, res) => {

  const products = await Product.find();

  res.json(products);
});

// ================= ADD TO CART =================

app.post("/add-cart", async (req, res) => {

  const { username, productName, price } = req.body;

  await Cart.create({
    username,
    productName,
    price
  });

  res.json({
    ok: true,
    message: "Added To Cart"
  });
});

// ================= GET CART =================

app.get("/cart/:username", async (req, res) => {

  const items = await Cart.find({
    username: req.params.username
  });

  res.json(items);
});

// ================= FRONTEND =================

app.get("/", (req, res) => {

res.send(`
<!DOCTYPE html>
<html>

<head>

<title>Grocery Kadai</title>

<style>

body{
font-family:Arial;
background:#f1f3f6;
padding:0;
margin:0;
}

.header{
background:#2874f0;
color:white;
padding:15px;
}

.container{
padding:20px;
}

input{
padding:10px;
margin:5px;
width:250px;
}

button{
padding:10px;
margin:5px;
cursor:pointer;
border:none;
background:#2874f0;
color:white;
border-radius:5px;
}

.products{
display:flex;
flex-wrap:wrap;
gap:20px;
}

.card{
background:white;
padding:15px;
width:220px;
border-radius:10px;
box-shadow:0 0 5px rgba(0,0,0,0.2);
}

.card img{
width:180px;
height:180px;
object-fit:cover;
}

.cart-item{
background:white;
padding:10px;
margin-top:10px;
border-radius:5px;
}

</style>

</head>

<body>

<div class="header">

<h1>🛒 Grocery Kadai</h1>

<h3 id="welcome">Please Login</h3>

</div>

<div class="container">

<div id="auth">

<h2>Login / Register</h2>

<input id="name" placeholder="Enter Name">

<br>

<input id="password" type="password" placeholder="Enter Password">

<br>

<button onclick="registerUser()">Register</button>

<button onclick="loginUser()">Login</button>

</div>

<div id="shop" style="display:none;">

<h2>Products</h2>

<div class="products" id="products"></div>

<h2>🧺 Cart</h2>

<div id="cart"></div>

<h2 id="total"></h2>

<h2>💳 Payment Options</h2>

<button onclick="payment('UPI')">UPI</button>

<button onclick="payment('Card')">Card</button>

<button onclick="payment('Cash On Delivery')">
Cash On Delivery
</button>

</div>

</div>

<script>

let currentUser = '';

async function registerUser(){

const name = document.getElementById('name').value;
const password = document.getElementById('password').value;

const res = await fetch('/register', {

method:'POST',

headers:{
'Content-Type':'application/json'
},

body:JSON.stringify({
name,
password
})

});

const data = await res.json();

alert(data.message);

}

async function loginUser(){

const name = document.getElementById('name').value;
const password = document.getElementById('password').value;

const res = await fetch('/login', {

method:'POST',

headers:{
'Content-Type':'application/json'
},

body:JSON.stringify({
name,
password
})

});

const data = await res.json();

if(data.ok){

currentUser = name;

document.getElementById('auth').style.display = 'none';

document.getElementById('shop').style.display = 'block';

document.getElementById('welcome').innerHTML =
'Welcome ' + name;

loadProducts();

loadCart();

}else{

alert(data.message);

}

}

async function loadProducts(){

const res = await fetch('/products');

const products = await res.json();

let html = '';

products.forEach((p) => {

html += \`
<div class="card">

<img src="\${p.image}">

<h3>\${p.name}</h3>

<p>₹\${p.price}</p>

<button onclick="addToCart('\${p.name}', \${p.price})">
Add To Cart
</button>

</div>
\`;

});

document.getElementById('products').innerHTML = html;

}

async function addToCart(productName, price){

await fetch('/add-cart', {

method:'POST',

headers:{
'Content-Type':'application/json'
},

body:JSON.stringify({

username:currentUser,
productName,
price

})

});

alert('Added To Cart');

loadCart();

}

async function loadCart(){

const res = await fetch('/cart/' + currentUser);

const cart = await res.json();

let html = '';

let total = 0;

cart.forEach((item) => {

html += \`
<div class="cart-item">

<h3>\${item.productName}</h3>

<p>₹\${item.price}</p>

</div>
\`;

total += item.price;

});

document.getElementById('cart').innerHTML = html;

document.getElementById('total').innerHTML =
'Total: ₹' + total;

}

function payment(type){

alert(type + ' Payment Successful 🎉');

}

</script>

</body>

</html>
`);

});

// ================= SERVER =================

app.listen(5000, () => {

  console.log("Server running on port 5000");

});