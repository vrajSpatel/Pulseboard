# How to run Pulseboard

## The easy way (Windows)

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (free for personal use) and open it. Wait until it says it is running.
2. Download this project: on GitHub choose **Code > Download ZIP** and unzip it, or use `git clone https://github.com/vrajSpatel/Pulseboard.git`.
3. Double-click `run.bat`.

The first start downloads about 1 GB and takes a few minutes. After that it takes seconds. Your browser opens the site when it is ready. Press any key in the black window to stop it. Your data is kept.

| Page | Address |
| --- | --- |
| Pulseboard | http://localhost:5050 |
| Test inbox (emails the app sends) | http://localhost:8025 |

| Log in as | Email | Password |
| --- | --- | --- |
| Product manager | pm@pulseboard.dev | biterun123 |
| Student | user@pulseboard.dev | biterun123 |

## Things to try

1. As the student, choose **Post an idea** and type "Order lunch ahead and schedule pickup". Similar ideas appear on the right.
2. As the product manager, open **Duplicates** and merge a pair.
3. Open **Prioritize**, pick "Pay with my meal plan" and lower the effort. Watch it move up.
4. Drag a card on the **Roadmap**.
5. Open an idea, write a release note and choose **Ship and notify**. Then look at the test inbox.

## Mac or Linux

```
cp .env.example .env
docker compose up -d --build --wait
docker compose exec app node server/scripts/seed.js
docker compose exec app node server/scripts/simulate.js
```

`seed.js` deletes everything in the Pulseboard database and loads the demo data again. Add `--if-empty` to keep existing data. Stop with `docker compose stop`.

## Working on the code

You also need [Node.js](https://nodejs.org) 22.13 or newer.

```
npm ci
cp .env.example .env
docker compose up -d mongo mailpit
npm run seed
npm run dev
```

Open http://localhost:5173. Changes show up as you save. `npm run simulate` sends the demo usage events while the server is running. If you started the full app with Docker before, run `docker compose stop app` first, because both use port 5050.

| Command | What it does |
| --- | --- |
| `npm test` | All tests (MongoDB must be running) |
| `npm run lint` | Code style check |
| `npm run evaluate` | Duplicate finder accuracy |
| `npm run benchmark -w server` | Response times of the running server |

## If something goes wrong

- **"Docker is not running"**: open Docker Desktop and wait for it to finish starting.
- **"port is already allocated"**: another program uses port 5050, 27018, 1025 or 8025. Close it, or change the first number of that port in `docker-compose.yml`.
- **Anything else**: `docker compose logs app` shows the server's messages.

## Remove everything

This deletes the containers, the images and the saved data:

```
docker compose down --volumes --rmi all
```

If you installed packages for development, also delete the `node_modules` folder.
