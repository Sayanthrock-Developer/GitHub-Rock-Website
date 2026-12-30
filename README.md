# GitHub Rock Website

Official website for [GitHub Rock](https://github.com/Sayanthrock-Developer/GitHub-Rock), the free open-source native Android GitHub client by Sayanth Rock — repositories, issues, pull requests, GitHub Actions, release APK downloads and app updates on Android.

**Live site:** https://github-rock-website.vercel.app/ ·
**Download the app:** https://github.com/Sayanthrock-Developer/GitHub-Rock/releases/latest ·
**Automatic updates:** [Add to Obtainium](https://apps.obtainium.imranr.dev/redirect.html?r=obtainium://add/https://github.com/Sayanthrock-Developer/GitHub-Rock)

![Latest release](https://img.shields.io/github/v/release/Sayanthrock-Developer/GitHub-Rock?style=for-the-badge&label=Latest%20release)
![Downloads](https://img.shields.io/github/downloads/Sayanthrock-Developer/GitHub-Rock/total?style=for-the-badge&label=Downloads)
![License](https://img.shields.io/github/license/Sayanthrock-Developer/GitHub-Rock?style=for-the-badge)

## Virtually connected to the app

- Live latest version, APK download, size, download count, stars and forks load from the public GitHub API for the app repository.
- Android deep links open Home, Repositories, Builds, Downloads, Notifications and Profile in the installed app (`githubrock://home` and related hosts registered by the app).
- The existing web app sign-in is linked at https://sayanthrock-developer.github.io/GitHub-Rock/web/
- Shared GitHub Rock logo/branding with the app website.
- Installable PWA shell with offline cache for this website.

Honest limit: a static website cannot sync private app login or local app data. It reads public GitHub data only.

## Deploy

GitHub Pages workflow is in `.github/workflows/pages.yml`. After merging, repository Settings → Pages → Source should be **GitHub Actions**. Expected site: https://sayanthrock-developer.github.io/GitHub-Rock-Website/

## Organisation

Part of [Sayanthrock-Developer](https://github.com/Sayanthrock-Developer).
