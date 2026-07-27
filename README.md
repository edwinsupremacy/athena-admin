# Athena admin

Separate admin dashboard for the Athena Ecommerce store. Talks to the same
backend as the storefront (Athena-Ecommerce-Backend).

## Setup

```
npm install
cp .env.example .env   # set VITE_API_URL if your backend isn't on :5018
npm run dev
```

Runs on http://localhost:5175 by default (Vite picks the next free port
after the storefront's 5173/5174).

## Required backend change

The backend's CORS policy in Program.cs currently only allows
http://localhost:5173 and http://localhost:5174 (the storefront). Add
this app's origin, e.g.:

```csharp
policy.WithOrigins("http://localhost:5173", "http://localhost:5174", "http://localhost:5175")
```

Update the port to match whatever this app actually runs on, and add the
production admin URL too once it's deployed.

## Pages

| Route | Page | Backend endpoint(s) |
|---|---|---|
| /login | Admin login | POST api/AdminController/login-admin |
| / | Overview | GET transaction/get-all (stats computed client-side) |
| /products | Products list | GET api/products/get-items or category/{category}, DELETE api/AdminController/delete-item/{id} |
| /products/new | Add product | POST api/AdminController/post-item |
| /products/:id/edit | Edit product | GET api/products/get-item/{id}, PUT api/AdminController/update-item/{id} |
| /orders | Orders list | GET transaction/get-all |
| /orders/:id | Order detail | GET transaction/get-order/{id} |
| /account | Account | DELETE api/AdminController/delete-account |

Every route except /login is behind RequireAdminAuth, which checks for a
stored admin session and redirects to /login if there isn't one.
