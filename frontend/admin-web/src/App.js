import React, { useEffect, useState } from "react";
import "./Admin.css";

function App() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [editingId, setEditingId] = useState(null);

  // login state
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("adminToken")
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const token = localStorage.getItem("adminToken");

  // GET products (ai cũng xem được)
  useEffect(() => {
    if (!loggedIn) return;

    fetch("http://localhost:8081/products")
      .then(res => res.json())
      .then(data => setProducts(data));
  }, [loggedIn]);

  // ===== LOGIN =====
  const login = () => {
    fetch("http://localhost:8081/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        localStorage.setItem("adminToken", data.token);
        setLoggedIn(true);
      })
      .catch(() => alert("Login failed"));
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    setLoggedIn(false);
  };

  // ===== CRUD =====
  const resetForm = () => {
    setName("");
    setPrice("");
    setQuantity("");
    setEditingId(null);
  };

  const addProduct = () => {
    fetch("http://localhost:8081/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({
        name,
        price: Number(price),
        quantity: Number(quantity)
      })
    })
      .then(res => res.json())
      .then(p => {
        setProducts([...products, p]);
        resetForm();
      });
  };

  const updateProduct = () => {
    fetch(`http://localhost:8081/products/${editingId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({
        name,
        price: Number(price),
        quantity: Number(quantity)
      })
    })
      .then(res => res.json())
      .then(updated => {
        setProducts(products.map(p => p.id === editingId ? updated : p));
        resetForm();
      });
  };

  const deleteProduct = (id) => {
    if (!window.confirm("Delete this product?")) return;

    fetch(`http://localhost:8081/products/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": "Bearer " + token
      }
    }).then(() => {
      setProducts(products.filter(p => p.id !== id));
    });
  };

  const editProduct = (p) => {
    setEditingId(p.id);
    setName(p.name);
    setPrice(p.price);
    setQuantity(p.quantity);
  };

  // ===== LOGIN SCREEN =====
  if (!loggedIn) {
    return (
      <div className="admin-layout">
        <div className="main" style={{ margin: "auto", width: 300 }}>
          <h3>Admin Login</h3>
          <input
            placeholder="Username"
            onChange={e => setUsername(e.target.value)}
          />
          <br /><br />
          <input
            type="password"
            placeholder="Password"
            onChange={e => setPassword(e.target.value)}
          />
          <br /><br />
          <button className="btn btn-add" onClick={login}>
            Login
          </button>
        </div>
      </div>
    );
  }

  // ===== ADMIN DASHBOARD =====
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>ADMIN PANEL</h2>
        <ul>
          <li className="active">Products</li>
          <li>Orders</li>
          <li>Users</li>
          <li onClick={logout} style={{ color: "#f87171" }}>Logout</li>
        </ul>
      </div>

      {/* Main */}
      <div className="main">
        {/* Header */}
        <div className="header">
          <h3>Product Management</h3>
          <div className="admin">ADMIN</div>
        </div>

        {/* Content */}
        <div className="content">
          {/* Form */}
          <div className="form-box">
            <h4>{editingId ? "Edit Product" : "Add Product"}</h4>

            <input
              placeholder="Product name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input
              type="number"
              placeholder="Price"
              value={price}
              onChange={e => setPrice(e.target.value)}
            />
            <input
              type="number"
              placeholder="Quantity"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
            />

            {editingId ? (
              <>
                <button className="btn btn-update" onClick={updateProduct}>
                  Update
                </button>
                <button className="btn btn-cancel" onClick={resetForm}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="btn btn-add" onClick={addProduct}>
                Add Product
              </button>
            )}
          </div>

          {/* Table */}
          <div className="table-box">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.price}</td>
                    <td>{p.quantity}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => editProduct(p)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => deleteProduct(p.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
