# Deploying SkillSwap online (free)

The app runs as ONE Node service: Express serves the API (`/api/...`) and the built React site.

| Piece | Free service |
|---|---|
| Database | MongoDB Atlas (M0 free cluster) |
| App (API + website) | Render (free web service) |
| Code | GitHub |

## 1. MongoDB Atlas
1. Sign up at https://www.mongodb.com/cloud/atlas → create a **free M0** cluster.
2. *Database Access* → add a user (username + password).
3. *Network Access* → **Add IP Address → Allow access from anywhere (0.0.0.0/0)** (Render's IPs change).
4. *Connect → Drivers* → copy the string and add the database name `skillswap`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/skillswap?retryWrites=true&w=majority`

## 2. Put demo users in Atlas (optional)
PowerShell, inside `skillswap`:
```powershell
$env:MONGO_URI="<your Atlas string>"; npm run seed
```

## 3. Render
1. Sign up at https://render.com with your GitHub account.
2. **New → Blueprint** → pick the `skillswap` repository (Render reads `render.yaml`).
3. Paste your Atlas string into **MONGO_URI** → **Apply**.
4. Wait for the build (~3–5 min). Your app is live at `https://skillswap-xxxx.onrender.com`.

Note: free Render services sleep after 15 min idle; the first visit after that takes ~50 s to wake up.

## Updating the live app
```bash
git add . && git commit -m "your change" && git push
```
Render redeploys automatically.
