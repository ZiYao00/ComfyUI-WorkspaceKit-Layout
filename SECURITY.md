# Security Policy

## Supported versions

The project is pre-alpha. Security fixes apply to the latest development version.

## Reporting

Do not open a public issue for vulnerabilities involving code execution, unsafe prototype modification, untrusted HTML rendering, arbitrary file access, or exposure of local workflow data.

Use GitHub private vulnerability reporting after publication. Until it is enabled, contact the maintainer through the private contact method on the maintainer's GitHub profile.

Include impact, reproduction steps, affected versions, environment, and the smallest safe proof of concept. Remove tokens, private workflows, and unrelated local paths.

## Security-sensitive areas

- Rendering node names, labels, and third-party metadata.
- Public panel registration data.
- Prototype or event interception.
- Settings import and future workspace layout import.
- Dependencies or code adapted from other extensions.

The plugin should not require direct file-management permissions for its core alignment features.
