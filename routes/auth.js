import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { users } from "../users.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "troque_por_uma_chave_secreta";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const generateToken = (user) =>
  jwt.sign({ email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: "7d",
  });

// Registro
router.post("/register", async (req, res) => {
  const { name, email, password, type } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Preencha name, email e password" });
  }
  const existing = users.find((u) => u.email === email);
  if (existing) return res.status(400).json({ error: "E-mail já cadastrado" });

  const hashed = await bcrypt.hash(password, 10);
  const user = { name, email, password: hashed, type: type || "cliente" };
  users.push(user);

  const token = generateToken(user);
  res.json({ token, user: { name: user.name, email: user.email } });
});

// Login tradicional
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Preencha email e password" });
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ error: "Usuário não encontrado" });
  if (!user.password) return res.status(400).json({ error: "Conta criada via Google. Use o login do Google." });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: "Senha incorreta" });
  const token = generateToken(user);
  res.json({ token, user: { name: user.name, email: user.email } });
});

// Login com Google
router.post("/google-login", async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Token do Google é necessário" });
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    let user = users.find((u) => u.email === payload.email);
    if (!user) {
      user = { name: payload.name || payload.email.split("@")[0], email: payload.email, password: null, picture: payload.picture || null };
      users.push(user);
    }
    const jwtToken = generateToken(user);
    res.json({ token: jwtToken, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("google-login error:", err);
    res.status(401).json({ error: "Falha na autenticação do Google" });
  }
});

// Middleware simples de autenticação
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token não fornecido" });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Token inválido" });
    req.user = user;
    next();
  });
}

router.get("/me", authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

export default router;