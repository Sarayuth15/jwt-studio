# Sample JWTs (test data only)

`sample-tokens.json` contains safe tokens for learning and testing JWT Studio. They are also
available in the app through every **Load sample…** menu.

| Sample              | What it demonstrates                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| `valid`             | HS256 token with all registered claims; expires in 2100                     |
| `expired`           | Correct signature, but `exp` is 2025-01-01 01:00 UTC                        |
| `custom-claims`     | Multiple audiences, roles, a tenant object and feature flags                |
| `invalid-signature` | Payload changed (`role: user` → `admin`) after signing – fails verification |
| `missing-claims`    | Only `sub` and `name`; shows that missing optional claims are not a failure |
| `alg-none`          | Unsecured token – always rejected by the verifier                           |

- **Algorithm:** HS256
- **Secret (public, test-only):** `jwt-studio-public-test-secret-NOT-for-production-use`

All identities are fictional (`*.test` / `example.test` domains). The secret is intentionally
public: never use it, or tokens signed with it, for anything real.

No private keys are shipped. For RS/PS/ES/EdDSA testing, use **Generate test key pair** in the
Encoder or Generator – keys are created in your browser with Web Crypto and kept in memory only.

Regenerate the samples with:

```bash
npm run samples:generate
```
