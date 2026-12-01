# MarketStock

An app for a small shop to keep track of stock, sales and who owes money. Built with Express, SQLite (the built-in `node:sqlite`) and plain HTML pages.

## How to run it

You need Node 22.5 or newer.

```
npm install
cp .env.example .env
npm run seed
npm run dev
```

Then open http://localhost:3000. After seeding you can log in with:

| Role      | Phone     | Password       |
| --------- | --------- | -------------- |
| Owner     | 670000000 | demo-owner     |
| Assistant | 671000000 | demo-assistant |

## Commands

| Command          | What it does                              |
| ---------------- | ----------------------------------------- |
| `npm run dev`    | Starts the server, restarts when you save |
| `npm run seed`   | Adds the demo users and products          |
| `npm run lint`   | Checks the code with ESLint               |
| `npm run format` | Formats the code with Prettier            |
| `npm test`       | Runs the tests                            |

## How the code is laid out

A request goes through `src/routes`, then `src/controllers`, then `src/services`, then `src/repositories`, then the database. Routes match the URL, controllers handle the request, services have the business rules, and the repositories are the only place with SQL.

To try the API, open the files in `requests/` with the REST Client extension in VS Code.
