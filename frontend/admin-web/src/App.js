import React, { useEffect, useState } from "react";
import "./Admin.css";

function App() {
  const [products, setProducts] = useState([]);

  // ===== FORM VISIBILITY =====
  const [showForm, setShowForm] = useState(false);

  // ===== BASIC PRODUCT =====
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  // ===== TMĐT FIELDS =====
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("NAM");
  const [status, setStatus] = useState("ACTIVE");

  // ===== VARIANTS =====
  const emptyVariant = {
    size: "M",
    color: "",
    price: "",
    stock: "",
    sku: ""
  };
  const [variants, setVariants] = useState([]);

  const [editingId, setEditingId] = useState(null);

  // ===== LOGIN =====
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("adminToken")
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const token = localStorage.getItem("adminToken");

  // ===== LOAD PRODUCTS =====
  useEffect(() => {
    if (!loggedIn) return;

    fetch("http://localhost:8081/products", {
      headers: {
        "Authorization": "Bearer " + token
      }
    })
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(() => alert("Cannot load products"));
  }, [loggedIn, token]);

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

  // ===== VARIANT FUNCTIONS =====
  const addVariant = () => {
    setVariants([...variants, { ...emptyVariant }]);
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setName("");
    setPrice("");
    setQuantity("");
    setShortDescription("");
    setDescription("");
    setBrand("");
    setCategory("");
    setGender("NAM");
    setStatus("ACTIVE");
    setVariants([]);
    setEditingId(null);
  };

  // ===== ADD PRODUCT =====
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
        quantity: Number(quantity),
        shortDescription,
        description,
        brand,
        category,
        gender,
        status,
        variants: variants.map(v => ({
          size: v.size,
          color: v.color,
          price: Number(v.price),
          stock: Number(v.stock),
          sku: v.sku
        }))
      })
    })
      .then(res => res.json())
      .then(p => {
        setProducts([...products, p]);
        resetForm();
        setShowForm(false);
      });
  };

  // ===== UPDATE PRODUCT =====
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
        quantity: Number(quantity),
        shortDescription,
        description,
        brand,
        category,
        gender,
        status,
        variants
      })
    })
      .then(res => res.json())
      .then(updated => {
        setProducts(products.map(p => p.id === editingId ? updated : p));
        resetForm();
        setShowForm(false);
      });
  };

  // ===== DELETE =====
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

  // ===== EDIT =====
  const editProduct = (p) => {
    setEditingId(p.id);
    setName(p.name);
    setPrice(p.price);
    setQuantity(p.quantity);
    setShortDescription(p.shortDescription || "");
    setDescription(p.description || "");
    setBrand(p.brand || "");
    setCategory(p.category || "");
    setGender(p.gender || "NAM");
    setStatus(p.status || "ACTIVE");
    setVariants(p.variants || []);
    setShowForm(true);
  };

  // ===== LOGIN SCREEN =====
  if (!loggedIn) {
    return (
      <div className="admin-layout">
        <div className="main" style={{ margin: "auto", width: 320 }}>
          <h3>Admin Login</h3>
          <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
          <br /><br />
          <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
          <br /><br />
          <button className="btn btn-add" onClick={login}>Login</button>
        </div>
      </div>
    );
  }

  // ===== ADMIN UI =====
  return (
    <div className="admin-layout">
      <div className="sidebar">
        <h2>ADMIN PANEL</h2>
        <ul>
          <li className="active">Products</li>
          <li>Orders</li>
          <li>Users</li>
          <li onClick={logout} style={{ color: "#f87171" }}>Logout</li>
        </ul>
      </div>

      <div className="main">
        <div className="header">
          <h3>Product Management</h3>
          <button className="btn btn-add" onClick={() => setShowForm(true)}>
            + Add Product
          </button>
        </div>

        <div className="content">
          {showForm && (
            <div className="form-box">
              <h4>{editingId ? "Edit Product" : "Add Product"}</h4>

              <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
              <input type="number" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
              <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} />

              <input placeholder="Brand" value={brand} onChange={e => setBrand(e.target.value)} />
              <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} />

              <select value={gender} onChange={e => setGender(e.target.value)}>
                <option value="NAM">Nam</option>
                <option value="NU">Nữ</option>
                <option value="UNISEX">Unisex</option>
              </select>

              <select value={status} onChange={e => setStatus(e.target.value)}>
                <option value="ACTIVE">Đang bán</option>
                <option value="STOP">Ngừng bán</option>
                <option value="OUT_OF_STOCK">Hết hàng</option>
                <option value="HIDDEN">Ẩn</option>
              </select>

              <textarea placeholder="Short description"
                value={shortDescription}
                onChange={e => setShortDescription(e.target.value)} />

              <textarea rows={4} placeholder="Detail description (HTML)"
                value={description}
                onChange={e => setDescription(e.target.value)} />

              <hr />
              <h4>Product Variants</h4>

              {variants.map((v, i) => (
                <div key={i} className="variant-box">
                  <select value={v.size} onChange={e => updateVariant(i, "size", e.target.value)}>
                    <option>S</option>
                    <option>M</option>
                    <option>L</option>
                    <option>XL</option>
                    <option>XXL</option>
                  </select>

                  <input placeholder="Color" value={v.color}
                    onChange={e => updateVariant(i, "color", e.target.value)} />

                  <input type="number" placeholder="Price" value={v.price}
                    onChange={e => updateVariant(i, "price", e.target.value)} />

                  <input type="number" placeholder="Stock" value={v.stock}
                    onChange={e => updateVariant(i, "stock", e.target.value)} />

                  <input placeholder="SKU" value={v.sku}
                    onChange={e => updateVariant(i, "sku", e.target.value)} />

                  <button className="btn btn-delete" onClick={() => removeVariant(i)}>Remove</button>
                </div>
              ))}

              <button className="btn btn-add" onClick={addVariant}>+ Add Variant</button>

              <br /><br />

              {editingId ? (
                <>
                  <button className="btn btn-update" onClick={updateProduct}>Update</button>
                  <button className="btn btn-cancel" onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}>Cancel</button>
                </>
              ) : (
                <>
                  <button className="btn btn-add" onClick={addProduct}>Add Product</button>
                  <button className="btn btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                </>
              )}
            </div>
          )}

          <div className="table-box">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Gender</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Variants</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.brand}</td>
                    <td>{p.category}</td>
                    <td>{p.gender}</td>
                    <td>{p.status}</td>
                    <td>{p.price}</td>
                    <td>{p.quantity}</td>
                    <td>{p.variants?.length || 0}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => editProduct(p)}>Edit</button>
                      <button className="btn btn-delete" onClick={() => deleteProduct(p.id)}>Delete</button>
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
