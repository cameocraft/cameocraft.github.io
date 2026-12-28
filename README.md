# Cameo Craft website

[Visit Cameo Craft](https://cameocraft.github.io/) · [Open the app in a browser](https://cameocraft.github.io/app/) · [Download the app](https://cameocraft.github.io/#downloads) · [Try the samples](https://cameocraft.github.io/#stickers)

This repository serves the project website from the root of `main` using GitHub Pages. The [desktop app](https://github.com/heydemoura/cameo-craft), [releases](https://github.com/heydemoura/cameo-craft/releases) and [issue tracker](https://github.com/heydemoura/cameo-craft/issues) live in the app repository. The browser version is served from [cameocraft/app](https://github.com/cameocraft/app).

For a local preview, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [localhost](http://127.0.0.1:8000/).

When publishing a new preview, update the version, package links, sizes, signing notes and checksums link in `index.html`. Verify the files against the release checksums before publishing.
