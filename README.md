# Mota Traders – Feed, Fleet & Logistics

Stages done: **1 (project setup)** and **2 (bilingual 3D homepage)**.

## What you need (Windows)

- Python 3.10 or newer from python.org (tick **Add python.exe to PATH** while installing)
- VS Code, with the **Python** extension by Microsoft
- Git (needed later, for GitHub)

## Run it

Unzip the folder, then in VS Code choose **File > Open Folder** and pick `mota-traders`
(the folder that contains this README). Open **Terminal > New Terminal** (PowerShell).

### Quick look (nothing to install)

```powershell
py -m http.server 5500 --directory frontend
```

Open http://localhost:5500

### With the FastAPI backend (the way we continue from now on)

Run once, to create the virtual environment and install packages:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

After the first setup, opening this folder in VS Code starts the backend
automatically. Open http://127.0.0.1:8000 . If VS Code asks, allow automatic
tasks for this workspace.

To start it manually instead:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --app-dir backend
```

Open http://127.0.0.1:8000 . http://127.0.0.1:8000/api/health should show `{"status":"ok"}`.
Press **Ctrl+C** in the terminal to stop.

These commands call the environment's Python directly, so you do not need to
"activate" it and will not hit PowerShell's script-blocking error.

## Put the website online

The `localhost` address only works while the server is running on your computer.
To keep the website available after closing VS Code, deploy it to Render:

1. Create a GitHub repository whose root contains this project's `README.md`,
   `backend/`, `frontend/`, and `render.yaml`. Upload the contents of the
   `mota-traders` project folder, not its parent download folder.
2. In Render, choose **New > Blueprint**, connect that GitHub repository, and
   deploy the `render.yaml` blueprint.
3. In the Render service's environment settings, set `MOTA_ADMIN_USER` and
   `MOTA_ADMIN_PASSWORD` to credentials you choose. Use a unique, strong
   password; production startup will fail if either value is missing.
4. Open the public `https://...onrender.com` URL shown by Render. The admin
   dashboard is at `/admin/`; use the credentials from step 3.

This configuration uses a persistent disk for the product database and uploaded
photos, which requires a paid Render service plan. Keep the disk attached so
admin changes and uploads survive restarts. The health check is available at
`/api/health`.

## Add photos, weights and prices

- Products: `frontend/assets/js/products.js`. Paste each photo link into `image: ""`.
- Homepage cards: `feedPhoto` and `truckPhoto` in `frontend/assets/js/config.js`.
- Use a direct image link (it usually ends in .jpg, .png or .webp), and only photos
  you took or have permission to use.
- Save the file, then refresh the browser with Ctrl+F5.

## Folder structure

```
mota-traders/
  frontend/
    index.html          Homepage
    feed.html           Products, search and filter
    transport.html      Booking form (sends through WhatsApp)
    assets/
      css/style.css     Colours, layout, animations, mobile rules
      js/config.js      Your contact details and photos
      js/products.js    Your product list
      js/feed.js        Product cards
      js/transport.js   Booking form
      js/i18n.js        All English and Telugu text
      js/main.js        Intro, 3D tilt, click zoom, menu, background
      images/           Logo (SVG)
      fonts/            Empty for now
  backend/
    app/main.py         FastAPI: serves the website + health check
    tests/              Used from Stage 6 onwards
    requirements.txt
    .env.example
  docs/test-checklist.md
  .vscode/settings.json
  .gitignore
  README.md
```

Change from your suggested layout: the admin dashboard and driver portal will go in
`frontend/admin/` and `frontend/driver/`, so there is one website to deploy and one
copy of the branding. Folders such as `models/` and `routers/` are added when they
have code in them.

## How it works

- **index.html** holds the structure. Text is marked with `data-i18n="key"`.
- **i18n.js** holds each key in English and Telugu. To change wording, edit it in both.
- **style.css** does the 3D: `perspective`, `rotateX/Y` and keyframe animations.
- **main.js** moves the cards with the mouse and plays the click zoom.
- The opening animation plays once per browser tab session. To see it again,
  close the tab and open the site in a new one.

## Choices made

- No Bootstrap, GSAP or Three.js yet. Plain CSS and JavaScript do these effects and
  load less. We can add a library if a later screen needs it.
- Fonts (Anek Latin and Anek Telugu) load from Google Fonts. Without internet,
  Windows' own fonts are used.
- Booking requests go through WhatsApp and are not saved yet. Cart, login and a
  database come in later stages.
