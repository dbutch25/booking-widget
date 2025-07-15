[![Bugs](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=bugs&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Code Smells](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=code_smells&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Coverage](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=coverage&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Duplicated Lines (%)](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=duplicated_lines_density&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Lines of Code](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=ncloc&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Maintainability Rating](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=sqale_rating&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Quality Gate Status](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=alert_status&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Reliability Rating](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=reliability_rating&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Security Hotspots](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=security_hotspots&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Security Rating](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=security_rating&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Technical Debt](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=sqale_index&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)
[![Vulnerabilities](https://sonarqube.headydev.io/api/project_badges/measure?project=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65&metric=vulnerabilities&token=sqb_2fbea2f53909842a1480504aebc563c772d3ca87)](https://sonarqube.headydev.io/dashboard?id=headyio_myo-detox_67e871f5-88fb-4cac-a131-ac28411a6f65)

# MyoDetox Booking Widget

> Next App for using Blvd Services

## Requirements

-   Package Manager: `pnpm` - Decision made as per consensus of Heady Devs

## Node Version

This project has been built using node version `v21.7.1`, and node-manager `nvm`. It has an `.nvmrc` file, if you use nvm, run the following command to automatically switch to this node version.

```bash
nvm use
```

## Graphql explained

### Basics

Since most of the queries from Blvd are graphql, for this project we have taken the codegen approach to it with full autocomplete of the queries, now while writing queries or using them in requests every thing is type-def from start to finish and has autocomplete builtin.

But to take a deeper dive here are the steps to add, update queries.

1. Add/Update the graphql file inside of `src/lib/graphql/{queries,mutations}`, if you have the extensions install (See ##Library Extras). You will be provided with all possible queries and their fields inside those queries. As best practice only fetch fields that are needed. For example, if the `avatar` field in location is not used, don't fetch it.
2. Run `pnpm run codegen`, (you can also run this in watch mode but until and unless you are testing something, it is better to run only when you make change to graphql files.)
3. Add/Update the useQuery/useMutation inside `src/lib/react-query/{queries,mutation}` using the `urql` client.
4. Call the react query inside of the components. Since the queries are deduped and cached by react query it will be preferable to use react-query at leaf node instead of parent node to minimize the posibility of complete component re-renders for one small change.

### Authentication

For now the only implementation is using the public apis, using the `API_KEY`, will add the client auth as a feature when needed.
Reference to client side auth - https://bitbucket.org/headyio/glowbar-booking-widget/branch/feature/passwordless-authentication

## Library Extras

**ShadCN**

-   ShadCN has been initialized with `default` style and `neutral` color scheme

**Graphql**

-   Auto-complete for `.graphql` files you need to install the `GraphQL.vscode-graphql` extension.

**Urql**

-   For `urql`, the package is `@urql/core` not the react bindings. The documentation for which can be fount [here](https://commerce.nearform.com/open-source/urql/docs/basics/core/)

## Code Standards and Guidelines

-   Any code that is library specific, for example the base config of `axios`, should be placed under the `lib` folder with `src/lib/<library-name>/<index|filename>.{ts,tsx,json}` naming templates.
