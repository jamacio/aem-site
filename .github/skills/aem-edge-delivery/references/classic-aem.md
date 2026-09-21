# Classic AEM (6.5 / traditional AEMaaCS)

Use this file when the user is on a Maven project with `ui.apps`, clientlibs, HTL, and Dispatcher — not Edge Delivery Services.

## Local environment

```bash
# AEM 6.5 requires Java 11; AEM 2026+ requires Java 21
java -jar aem-author-p4502.jar
```

The Quickstart JAR and Dispatcher Tools are downloaded from the Software Distribution Portal (`https://experience.adobe.com/#/downloads`). Access to the SDK listings is restricted to accounts with AEM Managed Services or AEM as a Cloud Service environments — the user's Adobe organization needs to be provisioned.

The Cloud Service Quickstart **doesn't start with a double-click**; it has to be run from the command line.

## Creating the project

The official path is the AEM Project Archetype:

```bash
mvn -B archetype:generate \
 -D archetypeGroupId=com.adobe.aem \
 -D archetypeArtifactId=aem-project-archetype \
 -D archetypeVersion=<latest> \
 -D aemVersion=6.5.21 \
 -D appTitle="Test Project" \
 -D appId="testproject" \
 -D groupId="com.testproject" \
 -D includeExamples=y
```

Check the current archetype version in the `adobe/aem-project-archetype` repository on GitHub.

Deploy to local author:

```bash
mvn clean install -PautoInstallSinglePackage
# author + publish
mvn clean install -PautoInstallSinglePackage -PautoInstallSinglePackagePublish
```

Alternative for quick testing without generating a project from scratch: clone `aem-guides-wknd`, Adobe's official sample project, and deploy it to the local runtime.

## Clientlibs

Typical location:

```
ui.apps/src/main/content/jcr_root/apps/<appId>/clientlibs/
  clientlib-site/
    .content.xml     # categories, dependencies, embed, allowProxy
    css.txt
    js.txt
    css/
    js/
```

The `ui.frontend` module compiles JS/CSS (webpack) and deposits the output inside a clientlib.

Debugging tools on the local author:

- `/libs/granite/ui/content/dumplibs.html` — lists all registered categories
- `/libs/granite/ui/content/dumplibs.test.html` — shows what's loaded on a specific page
- `/libs/granite/ui/content/dumplibs.rebuild.html` — forces a rebuild

Frequent errors: duplicate category between clientlibs, missing `allowProxy` when the clientlib is served via `/etc.clientlibs`, and circular dependency between categories.

## Local content distribution

On real Cloud Service, content goes from author to publish via Sling Content Distribution and the Adobe Pipeline, an isolated microservice available only in the cloud. Locally, you can simulate this by enabling the legacy replication agents — they exist only in the Quickstart JAR and are a simulation, not the real behavior.

## Essential difference from EDS

Edge Delivery Services replaces AEM Publish/Dispatcher and the traditional way of building experiences with Core Components, adopting a multi-cloud SaaS solution and purely front-end development, with direct deploy from GitHub and new content published with no rebuild process.

Practical consequence: nothing in this file applies to an EDS project, and nothing in `blocks.md` applies to a classic project. Identify the model before suggesting any command.
