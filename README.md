# LostFind

A dependency-free lost-and-found web app prototype.

## Run locally

Open `index.html` directly in a browser, or use the VS Code **Live Server** extension.

No installation or build step is required. Reports are saved in browser `localStorage`.

## Included

- Responsive landing page
- Search, category filters, and sorting
- Found-item report form with validation
- Real photo upload with automatic browser-side resizing
- Blurred photos and hidden identifying details before verification
- Finder-defined ownership questions and answer matching
- Required private exact-location verification question
- Required approximate loss date/time or "days ago" verification question
- Verified reveal and safe-handover confirmation
- Private connection page with finder and verified-owner email/contact details
- Optional private ownership-proof uploads (photos, receipts/bills, and PDFs)
- Persistent demo/local data
- Privacy and safe-handover guidance
## URL
- http://127.0.0.1:5500/index.html

This prototype stores verification answers in the browser. A production release must move private details, answer checking, authentication, images, and claims to a secure backend so searchers cannot inspect them in page data.
