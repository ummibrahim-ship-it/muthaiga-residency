# Muthaiga Residency website

A real estate website designed and built by **Pixel Protocol** as a design sample for its portfolio.
The listings and prices are sample listings based on current Muthaiga market prices.
The enquiry form is a demo: nothing is sent.

Live: https://muthaiga-residency.abdulrahmanalisalat.workers.dev

## Edit
- **Homes (title, price, bedrooms, features, for sale or rent):** `data/listings.json`
- **Photos:** `data/photos.json`
- **Text and sections:** `site/index.html`
- **Design:** `site/css/styles.css`
- **Filters, search, enquiry form:** `site/js/main.js`

Photos come from Unsplash (free to use, unsplash.com/license). As Unsplash's API rules require,
they load from Unsplash's own servers (images.unsplash.com) and every photographer is credited in the footer.

## Commands
- `npm install`: first time only
- `npm run dev`: preview locally
- `npm run deploy`: build and publish to Cloudflare Workers (free plan)
- `npm run images`: regenerate the share image and app icon

This is a separate Cloudflare Worker (`muthaiga-residency`). Deploying it never touches the Pixel Protocol website.
