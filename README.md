# myWeather

Sign in with an email address and password to see current weather for a U.S. ZIP code. The first lookup uses `60601` in Chicago.

## Run locally

Use Node.js 24 LTS (Node 22.12 or newer in the 22.x line also works) and a running MongoDB server. The defaults connect to `mongodb://127.0.0.1:27017` and use the `myweather` database. To override these settings, copy [backend/.env.example](backend/.env.example) to `backend/.env` and edit it. Live weather needs internet access and uses keyless services.

Use the project root to install dependencies and seed the MongoDB demo account.

```sh
npm ci
npm run seed
```

Start both app servers from the project root. Use a separate terminal for each command.

```sh
npm run dev:backend    # Node API on port 3010
```

```sh
npm run dev:frontend   # React app on port 3000
```

Open [myWeather](http://127.0.0.1:3000). Sign in as **Jordan Parker** with `jordan@example.com` and `Weather!2026`. To test a failed login, use `Wrong!2026`, which passes the password format check and is rejected by the API. Use these credentials only for the local classroom demo.

### Portable tools on this Windows workspace

If you are using the portable binaries in `.local`, start MongoDB in its own PowerShell terminal from the project root.

```powershell
New-Item -ItemType Directory -Force -Path '.local/mongo-data' | Out-Null
& '.local/mongodb-win32-x86_64-windows-8.0.20/bin/mongod.exe' --dbpath '.local/mongo-data' --bind_ip 127.0.0.1 --port 27017
```

Add the portable Node directory to the path in each PowerShell terminal where you use npm. Use `npm.cmd` in place of `npm` in the commands above.

```powershell
$env:Path = (Resolve-Path '.local/node-v24.22.3-win-x64').Path + ';' + $env:Path
```

## API and data

| Method and route | Input | Success | Failure |
| --- | --- | --- | --- |
| `POST /api/auth` | JSON with `email` and `password` | `201` with the user's email and names | `401` with an inline-displayable message |
| `GET /api/curweather?zip=60601` | A 5-digit U.S. ZIP code as text | `200` with a JSON current-weather object | `400` with a lookup or validation message |

MongoDB stores `email`, `passwordHash`, `firstName`, `lastName`, `lastLoginAt`, and `createdAt` in the `users` collection. Emails are unique and normalized. Passwords use salted scrypt hashes. A successful login updates `lastLoginAt`. Each API request logs its method, path, status, and duration to the server console.

The React tab keeps the signed-in user in memory. Reloading the page or signing out returns to login. The weather endpoint can be called directly for API testing and serves public weather data.

Zippopotam.us resolves ZIP codes to coordinates, and Open-Meteo supplies current conditions. [ZIP lookup documentation](https://docs.zippopotam.us/docs/getting-started/) · [Open-Meteo documentation](https://open-meteo.com/en/docs)

## Verify and demonstrate

- Run `npm test` to check the API statuses, password rules, login update, and current-weather response shape. Run `npm run build` to compile the React app.
- Import the [Postman collection](backend/postman/myWeather.postman_collection.json) and run it against the started API. It checks both outcomes for both routes, including a live weather lookup.
- Before the group demo, open the two Figma frames and the local app. Present the Figma designs, then sign in on desktop as Jordan Parker and show the current-weather page. Sign out, try the incorrect password, show the inline error, then enter the correct password and show the weather again. For the optional mobile portion, use the browser's device emulator, name the selected phone, and repeat the flow. The assignment allows eight minutes for the demo and two minutes for questions.

## Open the Figma designs

Import [myWeather.fig](design/figma/myWeather.fig) from the Figma file browser. The file contains separate, editable desktop frames for sign-in and current weather. The conditions shown in the design are sample values. [Figma’s import guide](https://help.figma.com/hc/en-us/articles/360041003114-Import-files-to-the-file-browser)

The [Figma plugin source](design/figma/code.js) can regenerate both frames in a new Figma Design file. In Figma Desktop, choose **Plugins → Development → Import plugin from manifest**, select [manifest.json](design/figma/manifest.json), then run **myWeather Screens**. If Figma requires an ID registered to your account, create a development plugin and replace its `code.js` with the project’s copy. [Figma’s development plugin guide](https://developers.figma.com/docs/plugins/plugin-quickstart-guide/)

## Project layout

- `frontend/` contains React pages and components, the fetch client, and CSS.
- `backend/` contains the Node server, REST routes, MongoDB access, password hashing, and weather provider integrations.
- `shared/` contains the email, password, and ZIP validation rules used by both apps.
- `design/figma/` contains the source for the two editable Figma screens.
