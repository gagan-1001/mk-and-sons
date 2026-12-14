# MK & Sons storefront

MK & Sons is a storefront for downloadable 2D and 3D CNC designs and a portfolio for custom CNC cutting, engraving, and carving. Visitors can filter the catalogue, save items in a cart, and draft an order in WhatsApp.

The website uses plain HTML, CSS, and JavaScript. It runs directly in a browser without an installation or build step.

## Preview on your computer

Open `index.html` in Chrome or Edge. You can double-click the file in File Explorer. Keep the whole project folder together so the pages, styles, scripts and images can find one another. Google Fonts load when you’re online. The site uses fallback fonts offline.

## Edit the store

1. Open `js/products.js` in a text editor. Replace the three sample entries with your actual listings. Keep each ID unique and keep prices in whole rupees. Set `featured` to `true` for designs you want on the home page.
2. Put your product and gallery photos in `images/`. Update each product’s `image` and `alt` in `js/products.js`. Update the gallery and home hero images and their alt text in `gallery.html` and `index.html`. The home hero currently uses a generated workshop illustration.
3. Fill in `whatsappNumber` using international digits, such as a 91 country code followed by an Indian mobile number. Set `upiId` and `upiQrImage` if you’re accepting UPI. Put the real QR image in `images/` and enter its path in the settings. Checkout opens a WhatsApp draft for the customer to send. Confirm payment and send the purchased files through your chosen delivery channel.

## Publish

Connect the GitHub repository to your static host and publish from the root of the `main` branch. Leave the build command empty and use the folder containing `index.html` as the publish directory. Once you know the public address, update the Open Graph image in each HTML file from `images/social.jpg` to its full public HTTPS URL. Individual design links share the product page’s general social preview.

Keep paid design files out of the public repository. The site stores each cart locally in the browser and does not process or verify payment.
