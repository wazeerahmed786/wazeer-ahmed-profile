# wazeer-ahmed-profile

Personal portfolio of **Wazeer Ahmad**, Senior React Native Developer. A static site in plain HTML, CSS and JS, with no build step.

## Run locally
Open `index.html`, or serve the folder:
```bash
npx serve .        # or: python3 -m http.server 8080
```

## Structure
```
index.html                     Main page
css/style.css                  Styles and animations
js/main.js                     Loader, typing effect, reveals, tilt, cursor, particles, filters
assets/shots/                  Website screenshots
assets/apps/                   App Store icons and screenshots
assets/Wazeer-Ahmad-Resume.pdf Downloadable resume
resume/resume.html             Source template for the resume PDF
```

## Regenerate the resume PDF
After editing `resume/resume.html`:
```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --print-to-pdf=assets/Wazeer-Ahmad-Resume.pdf "file://$PWD/resume/resume.html"
```

## Deploy
Any static host works, such as GitHub Pages, Netlify or Vercel. Upload the folder as is.
