# Hotel Light Scroll, local bundle

This archive contains the complete Hotel Light Scroll project, including the React source, styles, configuration, original supplied media, processed local media, and the local build scripts.

## Run locally

Install Node.js 20 or newer and pnpm. From this folder, run:

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite. To create a production build, run `pnpm build`, then `pnpm start`.

## Local media

The running page uses files under `client/public/assets/`, so it does not depend on the hosted `/manus-storage/` URLs. The `assets/source/` folder keeps the supplied original video, mask, and room images for reference. The hero video in `client/public/assets/hero-scrub.mp4` is the dense-keyframe version prepared for smoother scroll scrubbing, and `hero-mask.png` is the replacement building mask supplied during the design review.

## Notes

The archive intentionally excludes `node_modules`, build output, local logs, Git metadata, and environment files. Install dependencies locally with `pnpm install` rather than copying the sandbox dependency tree. No secrets are included.
