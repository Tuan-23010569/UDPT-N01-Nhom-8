import React, { useState } from "react";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = () => {
    fetch("http://localhost:8081/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.json())
      .then(data => {
        localStorage.setItem("adminToken", data.token);
        onLogin();
      })
      .catch(() => alert("Login failed"));
  };

  return (
    <div style={{ maxWidth: 300, margin: "100px auto" }}>
      <h3>Admin Login</h3>
      <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
      <br /><br />
      <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
      <br /><br />
      <button onClick={login}>Login</button>
    </div>
  );
}

export default Login;
