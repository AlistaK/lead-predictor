# Lead Predictor

A beginner-friendly project for predicting and prioritizing leads, built with
Vite, vanilla JavaScript, HTML, CSS, and Chart.js.

## Requirements

- Node.js and npm

## Getting started

Install the project dependencies:

```sh
npm install
```

Start the local development server:

```sh
npm run dev
```

Vite prints a local URL in the terminal. Open that URL in a browser to view the
app.

## Build for production

```sh
npm run build
```

The production files are written to `dist/`. To preview that build locally:

```sh
npm run preview
```

## Quality checks

Run the automated tests with:

```sh
npm test
```

Create a production build with:

```sh
npm run build
```

Check changes for whitespace errors before committing with:

```sh
git diff --check
```

## Project structure

- `index.html` is the page entry point.
- `src/main.js` starts the app and loads its styles.
- `src/style.css` contains the page styles.
- `src/calculator.js` is reserved for lead-scoring calculations.
- `src/chart.js` is reserved for Chart.js visualizations.
