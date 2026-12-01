# Atlas — Task Management System

Интернет программчлал II (2025-2026) хичээлийн төсөл. Хэрэглэгч бүртгүүлж, нэвтэрч, өөрийн даалгавруудыг (task) нэмэх, засах, устгах, хайх, шүүх боломжтой вэб аппликейшн.

**Хийсэн:** _(өөрийн нэр, дугаараа энд бичнэ)_

## Ашигласан технологи

| Хэсэг | Технологи |
|---|---|
| Frontend | React, TypeScript (react-scripts) |
| Backend | Node.js, Express |
| Өгөгдлийн сан | MySQL (`mysql2`) |
| Нэвтрэлт | JWT (`jsonwebtoken`), нууц үгийн шифрлэлт `bcryptjs` |

## Онцлог

- Бүртгүүлэх, нэвтрэх (JWT token, хугацаа 7 хоног)
- Хэрэглэгч зөвхөн өөрийн task-уудыг харна (authorization)
- Task-ийн CRUD: нэмэх, харах, засах, устгах
- Хайлт, шүүлт, хуудаслалт (pagination)
- Dashboard статистик картууд
- MySQL дээр `users` ба `tasks` хүснэгт, `FOREIGN KEY` холбоотой, migration скриптээр үүснэ

## Төслийн бүтэц

```
atlas-react/
├── src/                 React frontend
│   ├── components/      TaskBoard, TaskForm, TaskTable, Sidebar, StatCards ...
│   └── api.ts           Backend руу хандах функцүүд
└── server/              Express backend
    ├── server.js        API (auth + tasks CRUD)
    ├── db.js            MySQL холболт
    ├── schema.sql       Өгөгдлийн сангийн бүтэц (migration)
    └── migrate.js       schema.sql-ийг ажиллуулдаг скрипт
```

## Өгөгдлийн сангийн бүтэц

**users**

| Багана | Төрөл |
|---|---|
| id | INT, AUTO_INCREMENT, PRIMARY KEY |
| username | VARCHAR(50), UNIQUE |
| hash | VARCHAR(255) — bcrypt hash |
| created_at | TIMESTAMP |

**tasks**
cls
| Багана | Төрөл |
|---|---|
| id | INT, AUTO_INCREMENT, PRIMARY KEY |
| user_id | INT, FOREIGN KEY → users.id (ON DELETE CASCADE) |
| title | VARCHAR(255) |
| description | TEXT |
| status | VARCHAR(20) |
| priority | VARCHAR(20) |
| due_date | DATE |
| created_at | TIMESTAMP |

## Ажиллуулах заавар

### 1. Шаардлага
- Node.js
- XAMPP (MySQL) эсвэл MySQL сервер

### 2. MySQL асаах
XAMPP Control Panel дээр **MySQL**-ийн хажууд **Start** дарна (порт `3306`, `root`, нууц үггүй).

Өөр тохиргоотой бол `server/db.js` болон `server/migrate.js` доторх `host`, `port`, `user`, `password`-ийг өөрчилнө.

### 3. Backend
```bash
cd server
npm install
node migrate.js      # atlas database, users, tasks хүснэгт үүсгэнэ
node server.js       # http://localhost:5000
```

### 4. Frontend
Шинэ терминал нээгээд төслийн үндсэн хавтсанд:
```bash
npm install
npm start            # http://localhost:3000 (порт завгүй бол өөр порт санал болгоно)
```

Хөтөч дээр frontend-ийн хаягийг нээж, шинээр бүртгүүлнэ.

## API

Бүх `/api/tasks` хүсэлт `Authorization: Bearer <token>` header шаардана.

| Method | Endpoint | Тайлбар |
|---|---|---|
| POST | `/api/register` | Бүртгүүлэх, token буцаана |
| POST | `/api/login` | Нэвтрэх, token буцаана |
| GET | `/api/tasks` | Өөрийн task-уудын жагсаалт |
| GET | `/api/tasks/:id` | Нэг task |
| POST | `/api/tasks` | Task нэмэх |
| PUT | `/api/tasks/:id` | Task засах |
| DELETE | `/api/tasks/:id` | Task устгах |

`http://localhost:5000/` хаяг дээр `Cannot GET /` гэж гарах нь хэвийн, backend нь зөвхөн `/api/...` хаягуудыг үйлчилдэг.

## Тэмдэглэл

- JWT нууц түлхүүрийг `JWT_SECRET` орчны хувьсагчаар өгч болно (өгөөгүй бол хөгжүүлэлтийн анхны утга ашиглана).
