# Website Editing Notes

## Products menu

- `products.html` contains repeated, breakpoint-specific versions of the products menu. When changing a menu item, update every corresponding version and preserve the existing menu structure and classes.
- The exported markup uses generated element IDs, and those IDs vary between responsive versions. The current mappings for the added product links are in `scripts/products-menu-hover.js`; keep them aligned with the container, link, and label IDs in `products.html` if the markup changes or is regenerated.
- Existing menu appearance and interaction behavior is defined across `css/products.css`, `css/nomq_products.css`, and `scripts/jquery.musemenu.js`. These stylesheets are minified, so inspect the rules and script behavior before changing menu states. `scripts/products-menu-hover.js` generates aliases when stylesheet rules are readable and refreshes a visual-style fallback from the active responsive menu when they are not; preserve that breakpoint-aware refresh rather than copying one breakpoint's styles across all layouts.
- `css/products-menu-layout.css` sets the products menu wrapper to a 237px minimum height, reduced to 205px at 481–600px and 159px at 480px and below. Recheck the panel dimensions and overflow whenever menu items or the intended display area change.
- The standalone site copy uses relative paths for internal pages and local assets so links work both from the folder and when published at the GitHub Pages site root. Keep external destinations as absolute `https://` links; never add local drive paths or `file://` URLs to deployed pages.
- For external links that open a new tab, use `target="_blank"` with `rel="noopener noreferrer"`.

## Validation reminders

- Check the menu at desktop and responsive widths, including default, hover, keyboard-focus, and pressed states.
- Confirm each repeated menu copy has the same destinations and labels, and ensure the added items fit without clipping or overlapping nearby content.
- Record user-visible website changes in `CHANGELOG.md`; keep implementation lessons like these in this file.