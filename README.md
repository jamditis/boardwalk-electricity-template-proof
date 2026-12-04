# Boardwalk data plugin starter

Use this GitHub template to publish one dataset into Boardwalk, the NJ PBS content management system. The example uses New Jersey residential electricity prices from the [U.S. Energy Information Administration](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a). The workflow republishes the sample with a new timestamp until you supply new data.

## Create your plugin

1. Choose **Use this template** and **Create a new repository**. Create a public repository with just the default branch so Boardwalk can read the manifest, schema and feeds from GitHub.
2. In `boardwalk-plugin.json`, give your plugin a unique lowercase `id`, a name, a description and at least one maintainer's GitHub login. Set the dataset key, title, schema path and feed path for your dataset. Keep the `dataset-release` kind and `datasets:connect` permission.
3. Replace `data` in the sample with your own release, including its source, dates and reuse rights. Save the sample as `samples/<dataset key>.json` and match its `plugin` and `dataset` to the manifest's `id` and dataset key. Update the JSON Schema if your data needs different constraints. `data.yml` reads the plugin ID, dataset key and destination path from the manifest.
4. Check your changes with Node.js 22.18 or later in the 22.x series, then commit them to the default branch. Boardwalk installs from the full commit SHA on that branch.

```sh
npm ci --ignore-scripts
npm test
npm run build:plugin
```

## Publish the first feed

1. Ask a Boardwalk publisher to create and approve a dataset in **Content library → Datasets**, or identify an existing approved dataset. A draft or review on that dataset holds incoming feeds.
2. In Boardwalk's **Plugins** library, an admin chooses **Install a plugin**, enters your GitHub `owner/repository` and full commit SHA, and confirms the install. The admin opens the plugin and chooses **Turn on**.
3. The publisher selects the approved Boardwalk dataset in the plugin's **Data connections** and chooses **Connect**.
4. In GitHub, add the `NUDGE_URL` repository variable under **Settings → Secrets and variables → Actions → Variables**. Use the `cmsPluginNudge` URL for the Boardwalk environment where you installed the plugin. Ask the Boardwalk admin for that URL. The workflow uses GitHub's short-lived OIDC token, so it needs no shared secret.
5. In **Actions**, choose **data**, then **Run workflow** on the default branch. The workflow validates the feed, publishes it to `boardwalk-data` and checks for HTTP 202 from the nudge. If you leave `NUDGE_URL` unset, the next Boardwalk sweep checks the published feed at 8 a.m. or 8 p.m. Eastern.
6. In Boardwalk, choose **Check for updates** and verify the connection shows a waiting feed. Choose **Approve**, then **Approve and publish**. Confirm the **Last published** time and the new approved release in the dataset. Subsequent valid feeds publish automatically while the connection is active and the dataset is ready.

Use `scripts/make-feed.mjs` to automate how you produce future releases. Feed metadata, data rights, holds and schema updates are covered in the [Boardwalk plugin author guide](https://github.com/CenterCoopMedia/njpbs/blob/main/docs/plugins/author-guide.md).

## Validator updates

`npm run validate:feed` checks the dataset's sample using the Boardwalk manifest and feed validators in `vendor/boardwalk`, then checks the release data against the dataset's JSON Schema. Supply a file path to check another feed.

The weekly **Check plugin** workflow fails if either vendored validator differs from `CenterCoopMedia/njpbs` main. To update it, copy `datasets.ts` and `plugins.ts` from the same upstream revision in `packages/content-core/src`, then run `npm run check:host` and `npm test`.
