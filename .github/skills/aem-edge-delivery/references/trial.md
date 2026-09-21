# Free 30-day trial (AEM Sites with Edge Delivery Services)

Adobe maintains a pre-configured environment that lets any developer or author explore Edge Delivery Services and the Universal Editor **without an enterprise license**. It's the only free, self-service path to getting a real AEM instance in hand.

## Signup

`https://www.aem.live/developer/ue-trial`

Form fields:

1. **Email** — required. This is how Adobe provisions the instance and sends the access details.
2. **GitHub ID** — optional, but recommended. This is the GitHub username (the last part of `github.com/<user>`), not the email. With it, Adobe forks the boilerplate directly into the user's account, connecting code and authoring environment. If the ID is valid, the form confirms the user was found.
3. **Boilerplate** — Frescopa (coffee shop demo), Commerce, or a default project.
4. Terms + captcha + Continue.

After signing up, Adobe sends an invite to the repository. The invite arrives by email and also shows up at `github.com/notifications`. Accepting the invite gives the user admin access to the repository.

Anyone who leaves the GitHub ID blank can still log into the Author and edit content via the Universal Editor, but can't touch the code without forking and configuring it manually afterward.

## What comes with the environment

- **AEM Cloud Author** — cloud instance where pages are opened and edited via the Universal Editor. URL in the format `https://author-p<program>-e<environment>.adobeaemcloud.com`.
- **Preview site** — acts as staging, for testing before publishing.
- **Live site** — where published content appears. URL in the format `https://main--<repo>--<org>.aem.live/`.
- **GitHub repository** with the boilerplate, already wired to Edge Delivery Services and the Universal Editor.
- Extras such as access to Software Distribution and the App Builder catalog.

Note the program and environment numbers from the author URL — they show up in practically every later configuration step.

## Limits that matter

**The environment is deleted at the end of the 30 days.** The program's terms are explicit: any material imported into the sandbox — data, code, text, images — is deleted when the license expires. Whatever is committed to GitHub survives; the rest doesn't. Content Fragments, persisted queries, and configurations should be exported or version-controlled if there's any intent to reuse them.

**There is no technical support.** The trial's products and services are provided "as-is", with no warranties and no support during the period.

**It does not represent production performance** and doesn't connect to the user's existing dedicated AEM environments or other Adobe products.

**If the company signs an AEM as a Cloud Service contract** during the trial, access to the sandbox continues for 60 days after the order date, exclusively to migrate content.

## What the trial does NOT cover

It's not for practicing classic AEM: clientlibs, JCR, Sling, HTL, Core Components, and Dispatcher are not part of Edge Delivery Services.

For those, the path is the Quickstart JAR or the AEM as a Cloud Service SDK, and there's no free option there: access to the SDK listings is limited to accounts with AEM Managed Services or AEM as a Cloud Service environments, and the download requires an Adobe ID tied to a provisioned organization — a personal email won't work.

Other access routes, all conditional:

- **Adobe Partners** (Silver, Gold, Platinum tiers of the Digital Experience Partner Program) are entitled to sandboxes based on their tier.
- **AEM as a Cloud Service customers** can create sandbox programs in Cloud Manager; when one is created, Cloud Manager adds AEM Sites, Assets, and Edge Delivery Services as default solutions and initializes a Git repository with a project based on the AEM Project Archetype.
- **Contacting Adobe sales**, describing the use case, for one-off provisioning.

## Java versions (if running the Quickstart)

- AEM 6.5 → Java 11.
- AEM 2026 and later → Java 21. Running with an older version fails with an error stating the Quickstart requires a Java Specification 21 VM.
