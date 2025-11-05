# lightningjs

### lightningjs

Welcome to the _lightningjs_ Lightning 3 Blits App!

This project includes a fully functional Tic Tac Toe game with a Modern "Ocean Professional" theme and retro accents.

### Getting started

Follow the steps below to get your Lightning 3 Blits App up and running in no time.

#### IDE setup

It is highly recommended to install the Blits [VS-code extension](https://marketplace.visualstudio.com/items?itemName=LightningJS.lightning-blits) which will give you template highlighting and improved autocompletion.

#### Project setup

Run the following command to install the dependencies of your App:

```sh
npm install
```

#### Build and run in development mode

Run your App in development mode:

```sh
npm run dev
```

- The dev server runs on port 3000 (configured in vite.config.js).
- No backend or network calls are required. Any VITE_* env variables are ignored unless used elsewhere.

Visit http://localhost:3000/ to see the app.

#### Build the App for production

Create an optimized and minified version of your App:

```sh
npm run build
```

This will create a production version of the app in the `dist` folder.

### Controls

- Arrow keys / D-pad: move focus across cells
- Enter / OK: place mark on focused cell; when game is over, Enter on Restart resets the board
- Down (after game over): focuses Restart
- Back: toggles focus to Restart when game is over

### Resources

- [Blits documentation](https://lightningjs.io/v3-docs/blits/getting_started/intro.html) - official documentation
- [Blits Example App](https://blits-demo.lightningjs.io/?source=true) - a great reference to learn by example
- [Blits Components](https://lightningjs.io/blits-components.html) - off-the-shelf, basic and performant reference components
