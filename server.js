const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const db = new Database('./data.db');
const JWT_SECRET = 'chave_secreta';
const PORT = 3000;

const storage = multer.diskStorage({
  destination: function(req,file,cb){ cb(null,'public/uploads'); },
  filename: function(req,file,cb){
    const ext = file.originalname.split('.').pop();
    cb(null,file.fieldname+'-'+Date.now()+'.'+ext);
  }
});
const upload = multer({storage});

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname,'public')));

db.prepare(`CREATE TABLE IF NOT EXISTS rolls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  color TEXT,
  quantity INTEGER,
  notes TEXT,
  photo TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`).run();

app.get('/api/rolls', (req,res)=>{
  const rolls = db.prepare('SELECT * FROM rolls').all();
  res.json(rolls);
});

app.post('/api/rolls', upload.single('photo'), (req,res)=>{
  const {name,color,quantity,notes} = req.body;
  const photo = req.file ? req.file.filename : null;
  const info = db.prepare('INSERT INTO rolls (name,color,quantity,notes,photo) VALUES (?,?,?,?,?)')
    .run(name,color,quantity,notes,photo);
  const roll = db.prepare('SELECT * FROM rolls WHERE id=?').get(info.lastInsertRowid);
  res.json(roll);
});

app.get('*',(req,res)=>{
  res.sendFile(path.join(__dirname,'public','index.html'));
});

app.listen(PORT,()=>{ console.log('Servidor rodando na porta',PORT); });
