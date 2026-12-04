# WeatherBuddy

Create an account or sign in with an email address and password to see current weather for a U.S. ZIP code. The first lookup uses `60601` in Chicago, and temperatures can be shown in °F or °C.

## Run locally on Windows

Use a Windows 11 x64 PC with Git installed.

1. Run the [Node.js 24.22.3 Windows installer](https://nodejs.org/dist/v24.22.3/node-v24.22.3-x64.msi).
2. Run the [MongoDB Community 8.0.20 Windows installer](https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-8.0.20-signed.msi). Select **Install MongoD as a Service** so MongoDB starts automatically. [MongoDB Windows setup guide](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows/)

After installing, open a new PowerShell terminal. Clone the repository, run `npm.cmd ci` to install dependencies into a local `node_modules` folder, create the demo account, and start the backend on port `3010`.

```powershell
git clone https://github.com/kylekeltner/appDevWeatherApp.git
cd appDevWeatherApp
npm.cmd ci
npm.cmd run seed
npm.cmd run dev:backend
```

Leave that terminal running. In a second PowerShell terminal in the same `appDevWeatherApp` folder, start the frontend on port `3000`.

```powershell
npm.cmd run dev:frontend
```

Open [WeatherBuddy](http://127.0.0.1:3000) and sign in as **Jordan Parker** with `jordan@example.com` and `Weather!2026`. Live weather requires internet access. To add more users, choose **Create an account** on the sign-in page.

The backend uses `mongodb://127.0.0.1:27017` and the `weatherbuddy` database by default. For a custom MongoDB setup, create `backend/.env` and set `MONGODB_URI` and `MONGODB_DB` as needed.

## API and data

| Method and route | Input | Success | Failure |
| --- | --- | --- | --- |
| `POST /api/auth` | JSON with `email` and `password` | `201` with the user's email and names | `401` with the same inline-displayable message for any wrong email or password |
| `POST /api/users` | JSON with `firstName`, `lastName`, `email`, and `password` | `201` with the new user's email and names | `400` for missing or invalid details, `409` if the email is already registered |
| `GET /api/curweather?zip=60601` | A 5-digit U.S. ZIP code as text | `200` with a JSON current-weather object | `400` with a lookup or validation message |

MongoDB stores `email`, `passwordHash`, `firstName`, `lastName`, `lastLoginAt`, and `createdAt` in the `users` collection. Emails are unique and normalized. Passwords use salted scrypt hashes. Registration requires first and last names of up to 50 characters, a valid email, and a password that meets the password rules; a new account is signed in right away. A successful login updates `lastLoginAt`. Sign-in does not check the password rules, so any wrong password gets the same "incorrect" message. Each API request logs its method, path, status, and duration to the server console.

The React tab keeps the signed-in user in memory. Reloading the page or signing out returns to login. The °F/°C choice is saved in the browser's local storage; the API always reports Fahrenheit and the page converts temperatures for display. Wind speed stays in mph. The weather endpoint can be called directly for API testing and serves public weather data.

Zippopotam.us resolves ZIP codes to coordinates, and Open-Meteo supplies current conditions. [ZIP lookup documentation](https://docs.zippopotam.us/docs/getting-started/) · [Open-Meteo documentation](https://open-meteo.com/en/docs)

## Verify and demonstrate

- Run `npm test` to check the API statuses, password rules, registration, login update, and current-weather response shape. Run `npm run build` to compile the React app.
- Import the [Postman collection](backend/postman/WeatherBuddy.postman_collection.json) and run it against the started API. It checks success and failure outcomes for every route, including a live weather lookup. Each run registers one new `example.com` account with a timestamped email.
- Before the group demo, open the three Figma frames and the local app. Present the Figma designs, then sign in on desktop as Jordan Parker and show the current-weather page. Switch between °F and °C. Sign out, try an incorrect password, show the inline error, then enter the correct password and show the weather again. Choose **Create an account**, register a new user, and show that they are signed in. For the optional mobile portion, use the browser's device emulator, name the selected phone, and repeat the flow. The assignment allows eight minutes for the demo and two minutes for questions.

## Open the Figma designs

The designs have three editable desktop frames: sign-in, create an account, and current weather. The conditions shown are sample values.

To draw the full design, with its gradients, glows, and shadows, use the [Figma plugin source](design/figma/code.js). In Figma Desktop, open a design file and choose **Plugins → Development → Import plugin from manifest**, select [manifest.json](design/figma/manifest.json), then run **WeatherBuddy Screens**. It adds a **WeatherBuddy · UI design** page with the three frames. If Figma requires an ID registered to your account, create a development plugin and replace its `code.js` with the project's copy. [Figma's development plugin guide](https://developers.figma.com/docs/plugins/plugin-quickstart-guide/)

For a quick look without the desktop app, import [WeatherBuddy.fig](design/figma/WeatherBuddy.fig) from the Figma file browser. It has the same layers and text, but its gradients are flattened to solid colors and it has no shadows or blurs. [Figma's import guide](https://help.figma.com/hc/en-us/articles/360041003114-Import-files-to-the-file-browser)

## Project layout

- `frontend/` contains the React sign-in, registration, and weather pages, their components, the fetch client, and CSS.
- `backend/` contains the Node server, REST routes, registration, MongoDB access, password hashing, and weather provider integrations.
- `shared/` contains the name, email, password, and ZIP validation rules used by both apps.
- `design/figma/` contains the Figma plugin that draws the three screens and an importable Figma file.
