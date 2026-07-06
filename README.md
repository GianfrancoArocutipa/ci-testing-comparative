# CI Testing Comparative — One Test Suite, Three Pipelines

Companion repository for the article **"Testing Management in CI/CD: GitHub Actions vs GitLab CI vs Jenkins with Real Pipelines"** (Dev.to).

The same API test suite (Jest + Supertest, 8 tests, 100% coverage — from [my previous article](#)) executed by three different CI/CD tools, so the configuration styles can be compared side by side on identical work:

```
.github/workflows/ci.yml   GitHub Actions  (event-driven, hosted runners, marketplace)
.gitlab-ci.yml             GitLab CI/CD    (single file, stages, Docker-first)
Jenkinsfile                Jenkins         (Groovy, self-hosted, plugin ecosystem)
```

## Run the suite locally

```bash
npm ci
npm test
```

## Author

Franco Arocutipa — Systems Engineering, Universidad Privada de Tacna (EPIS) · Team Nadir Systems
