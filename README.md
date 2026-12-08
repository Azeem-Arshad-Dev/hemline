# Hemline

A lookbook of twelve popular outfits (streetwear, smart casual, business formal, old money, athleisure, minimalist, boho, Y2K, grunge, summer linen, winter layers, shalwar kameez). Each one has a real photo and a short styling guide. It is plain HTML, CSS and JavaScript, with no build step.

## Files

- `site/`: the website (`index.html`, `outfit.html`, `about.html`, `404.html`, `css/`, `js/`, `images/`, `fonts/`)
- `site/js/data.js`: every outfit and its text
- `site/js/app.js`: draws the showroom, the lookbook grid and the outfit pages
- `site/images/`: outfit photos from Unsplash (Unsplash License)
- `nginx.conf`: the Nginx web server settings
- `Dockerfile`: puts the site and Nginx into one image
- `DESIGN.md`: colours, type, spacing and components

## Run it

```bash
docker build -t hemline .
docker run -d --name hemline -p 80:80 --restart unless-stopped hemline
```

Then open http://localhost (or the server's public IP).

## Test it

`tests/site.test.mjs` uses Playwright to check every page, the filters, search, mobile layout, dark mode and that no photo or file fails to load:

```bash
npm i playwright
node tests/site.test.mjs http://localhost
```
