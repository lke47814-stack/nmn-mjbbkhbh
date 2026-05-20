# Archive.org PDF/TXT Downloader

This repo contains a GitHub Pages frontend and an optional Cloudflare Worker backend.

## Important limitation

GitHub Pages is static hosting. It cannot fetch an Archive.org file server-side or force the browser to save the file with `Content-Disposition: attachment`. The frontend alone can find/open direct Archive.org links, but a forced local download needs the Worker.

## Deploy frontend on GitHub Pages

1. Upload all files to a GitHub repository.
2. Go to **Settings → Pages**.
3. Set source to your branch, usually `main`, and folder `/root`.
4. Open the Pages URL.

## Deploy Worker for real forced downloads

1. Create a Cloudflare account.
2. Install Wrangler locally:

```bash
npm install -g wrangler
```

3. Login:

```bash
wrangler login
```

4. Deploy from this folder:

```bash
wrangler deploy
```

5. Copy the deployed Worker URL, for example:

```text
https://archive-downloader-worker.yourname.workers.dev
```

6. Paste that Worker URL into the app and click **Save Worker URL**.

## Supported URLs

Direct PDF:

```text
https://archive.org/download/operaomniainunum01deni/operaomniainunum01deni.pdf
```

Details page:

```text
https://archive.org/details/doctorisecstatic25deni
```

TXT and PDF are supported when Archive.org has those files for the item.

## Test parser logic

```bash
npm test
```

Network tests are not included because GitHub Pages and local test environments vary. Use the examples above in the browser after deploying the Worker.
