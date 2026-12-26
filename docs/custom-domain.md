# Custom domain

GitHub Pages serves Groovebox at `https://treere.github.io/groovebox/`. To use a custom
domain (for example `groovebox.example.com`):

1. In the DNS provider for the domain, add a `CNAME` record pointing the subdomain to
   `treere.github.io` (or `A` records to GitHub Pages IPs for an apex domain).
2. In the GitHub repository: **Settings → Pages → Custom domain**, enter the domain and
   save; enable **Enforce HTTPS** once the certificate is issued.
3. Optional: commit a `public/CNAME` file containing the domain so the build carries it
   into `dist/CNAME`; GitHub Pages also stores the setting server-side.
4. Update the landing page/README links if the domain changes.

The deploy workflow (`Deploy to GitHub Pages`) keeps publishing to the same Pages site;
no workflow change is required for a custom domain.
