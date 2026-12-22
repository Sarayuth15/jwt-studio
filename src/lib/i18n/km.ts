/**
 * Khmer (km) catalogue. Keys are the English source strings used in the code, so
 * TypeScript rejects any UI text that has no Khmer translation.
 *
 * - Keep `{placeholders}` and inline tags (<code>, <strong>, <em>, <link>, <accent>).
 * - Standard identifiers (JWT, alg, exp, PEM labels, header, payload…) stay in Latin
 *   script, because that is what developers see in tokens, specs and code.
 */
export const km = {
  /* ------------------------------- Interface text ------------------------------ */
  "About JWT Studio": "អំពី JWT Studio",
  "A professional, privacy-first JWT toolkit for software engineers.":
    "ឧបករណ៍ JWT ប្រកបដោយវិជ្ជាជីវៈ ដែលផ្ដល់អាទិភាពដល់ឯកជនភាព សម្រាប់វិស្វករកម្មវិធី។",
  "Privacy model": "គំរូឯកជនភាព",
  "There is no backend, API route or database. Pages are static; all JWT work runs in your browser with the Web Crypto API via <code>jose</code>.":
    "គ្មាន backend, API route ឬមូលដ្ឋានទិន្នន័យទេ។ ទំព័រទាំងអស់ជាទំព័រឋិតិវន្ត ហើយការងារ JWT ទាំងអស់ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក ដោយប្រើ Web Crypto API តាមរយៈ <code>jose</code>។",
  "A Content-Security-Policy with <code>connect-src 'self'</code> makes the browser refuse network requests to any other origin.":
    "Content-Security-Policy ដែលមាន <code>connect-src 'self'</code> ធ្វើឱ្យកម្មវិធីរុករកបដិសេធសំណើបណ្ដាញទៅកាន់ origin ផ្សេងទាំងអស់។",
  "No analytics, no third-party scripts, no CDN: even the Monaco editor is served from this site.":
    "គ្មានការវិភាគទិន្នន័យអ្នកប្រើ គ្មានស្គ្រីបភាគីទីបី គ្មាន CDN៖ សូម្បីតែកម្មវិធីនិពន្ធ Monaco ក៏ផ្ដល់ចេញពីគេហទំព័រនេះដែរ។",
  "Secrets and private keys live in React state for the current tab only and are never written to storage, URLs or files.":
    "Secret និងសោឯកជនស្ថិតនៅតែក្នុង React state នៃផ្ទាំងបច្ចុប្បន្នប៉ុណ្ណោះ ហើយមិនដែលត្រូវបានសរសេរទៅកន្លែងផ្ទុក URL ឬឯកសារឡើយ។",
  "Token history is opt-in, stores only JWT strings, and can be cleared or disabled at any time.":
    "ប្រវត្តិ token ដំណើរការតែពេលអ្នកបើកវា រក្សាទុកតែអក្សរ JWT ហើយអាចសម្អាត ឬបិទបានគ្រប់ពេល។",
  "Security design": "ការរចនាសុវត្ថិភាព",
  "Guardrails built into verification and signing.":
    "វិធានការការពារដែលភ្ជាប់មកស្រាប់ក្នុងការផ្ទៀងផ្ទាត់ និងការចុះហត្ថលេខា។",
  "Verification requires an explicit allow-list; <code>alg: none</code> is always rejected.":
    "ការផ្ទៀងផ្ទាត់ត្រូវការបញ្ជីអនុញ្ញាតច្បាស់លាស់ ហើយ <code>alg: none</code> ត្រូវបានបដិសេធជានិច្ច។",
  "Key type must match the algorithm family – a public key is never used as an HMAC secret.":
    "ប្រភេទសោត្រូវតែត្រូវគ្នានឹងក្រុមក្បួនដោះស្រាយ – សោសាធារណៈមិនដែលត្រូវបានប្រើជា HMAC secret ឡើយ។",
  "Private keys are refused on the verification page; only public keys or JWKS are accepted.":
    "សោឯកជនត្រូវបានបដិសេធនៅលើទំព័រផ្ទៀងផ្ទាត់ ដោយទទួលយកតែសោសាធារណៈ ឬ JWKS ប៉ុណ្ណោះ។",
  "Decoding, claim validation and signature verification are reported as separate steps.":
    "ការឌិកូដ ការពិនិត្យសុពលភាព claim និងការផ្ទៀងផ្ទាត់ហត្ថលេខា ត្រូវបានរាយការណ៍ជាជំហានដាច់ពីគ្នា។",
  "Error messages never echo token contents or key material.":
    "សារកំហុសមិនដែលបង្ហាញមាតិកា token ឬទិន្នន័យសោឡើយ។",
  "Known limitations": "ដែនកំណត់ដែលបានដឹង",
  "Encrypted tokens (JWE) are detected but cannot be decrypted.":
    "Token ដែលបានអ៊ិនគ្រីប (JWE) អាចត្រូវបានរកឃើញ ប៉ុន្តែមិនអាចឌិគ្រីបបានទេ។",
  "Remote JWKS URLs are intentionally not fetched; paste the JWKS JSON instead.":
    "URL នៃ JWKS ពីចម្ងាយមិនត្រូវបានទាញយកដោយចេតនា សូមបិទភ្ជាប់ JSON របស់ JWKS ជំនួសវិញ។",
  "PKCS#1 (<code>BEGIN RSA PRIVATE KEY</code>) and SEC1 (<code>BEGIN EC PRIVATE KEY</code>) PEMs must be converted to PKCS#8/SPKI.":
    "PEM ប្រភេទ PKCS#1 (<code>BEGIN RSA PRIVATE KEY</code>) និង SEC1 (<code>BEGIN EC PRIVATE KEY</code>) ត្រូវតែបម្លែងទៅជា PKCS#8/SPKI។",
  "EdDSA supports Ed25519 and needs a browser with Web Crypto Ed25519 support (current Chrome, Edge, Firefox and Safari).":
    "EdDSA គាំទ្រ Ed25519 ហើយត្រូវការកម្មវិធីរុករកដែលគាំទ្រ Ed25519 ក្នុង Web Crypto (Chrome, Edge, Firefox និង Safari កំណែបច្ចុប្បន្ន)។",
  "Revocation and replay checks (<code>jti</code>) need server-side state and are out of scope.":
    "ការពិនិត្យការដកហូត និងការប្រើឡើងវិញ (<code>jti</code>) ត្រូវការទិន្នន័យនៅខាងម៉ាស៊ីនមេ ហើយស្ថិតនៅក្រៅវិសាលភាព។",
  "A browser tab is not a key-management system: use test keys only.":
    "ផ្ទាំងកម្មវិធីរុករកមិនមែនជាប្រព័ន្ធគ្រប់គ្រងសោទេ៖ សូមប្រើតែសោសាកល្បងប៉ុណ្ណោះ។",
  "Claims Validator": "ពិនិត្យសុពលភាព Claims",
  "Validate exp, nbf, iat, iss, aud, sub and jti – clearly separated from structural checks and signature verification.":
    "ពិនិត្យសុពលភាព exp, nbf, iat, iss, aud, sub និង jti – ញែកដាច់ច្បាស់ពីការពិនិត្យទម្រង់ និងការផ្ទៀងផ្ទាត់ហត្ថលេខា។",
  "JWT Compare": "ប្រៀបធៀប JWT",
  "Paste two tokens to see added, removed and changed claims, plus algorithm, expiration and signature differences.":
    "បិទភ្ជាប់ token ពីរ ដើម្បីមើល claim ដែលបានបន្ថែម ដកចេញ និងផ្លាស់ប្ដូរ ព្រមទាំងភាពខុសគ្នានៃក្បួនដោះស្រាយ ការផុតកំណត់ និងហត្ថលេខា។",
  "JWT Studio Dashboard": "ផ្ទាំងគ្រប់គ្រង JWT Studio",
  "Decode, inspect, sign, verify, validate and compare JSON Web Tokens – locally in your browser.":
    "ឌិកូដ ពិនិត្យលម្អិត ចុះហត្ថលេខា ផ្ទៀងផ្ទាត់ ពិនិត្យសុពលភាព និងប្រៀបធៀប JSON Web Token – ក្នុងកម្មវិធីរុករករបស់អ្នកផ្ទាល់។",
  "JWT Decoder": "ឧបករណ៍ឌិកូដ JWT",
  "Decode a JSON Web Token into its header, payload and signature. Decoding is instant and local – and it does not verify anything.":
    "ឌិកូដ JSON Web Token ទៅជា header, payload និងហត្ថលេខា។ ការឌិកូដកើតឡើងភ្លាមៗនៅលើឧបករណ៍របស់អ្នក – ហើយវាមិនផ្ទៀងផ្ទាត់អ្វីទាំងអស់។",
  "JWT Encoder": "ឧបករណ៍អ៊ិនកូដ JWT",
  "Edit the header and payload as JSON and sign with HMAC, RSA, RSA-PSS, ECDSA or EdDSA using your own test key.":
    "កែសម្រួល header និង payload ជា JSON ហើយចុះហត្ថលេខាដោយ HMAC, RSA, RSA-PSS, ECDSA ឬ EdDSA ដោយប្រើសោសាកល្បងរបស់អ្នកផ្ទាល់។",
  "JWT Generator": "ឧបករណ៍បង្កើត JWT",
  "Generate test tokens from templates with custom claims, then copy or download them. Uses only keys you provide or generate here.":
    "បង្កើត token សាកល្បងពីគំរូដោយមាន claim ផ្ទាល់ខ្លួន រួចចម្លង ឬទាញយក។ ប្រើតែសោដែលអ្នកផ្ដល់ ឬបង្កើតនៅទីនេះប៉ុណ្ណោះ។",
  "Token History": "ប្រវត្តិ Token",
  "Optional and off by default. Saved tokens stay in this browser; secrets and keys are never saved.":
    "ជាជម្រើស ហើយបិទតាមលំនាំដើម។ Token ដែលបានរក្សាទុកនៅតែក្នុងកម្មវិធីរុករកនេះ ចំណែក secret និងសោមិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "JWT Inspector": "ឧបករណ៍ពិនិត្យលម្អិត JWT",
  "Algorithm, key id, registered claims and timestamps in Unix, UTC and local time – plus whether the token is currently within its validity window.":
    "ក្បួនដោះស្រាយ លេខសម្គាល់សោ claim ដែលបានចុះបញ្ជី និងពេលវេលាជា Unix, UTC និងម៉ោងក្នុងតំបន់ – រួមទាំងបង្ហាញថា token កំពុងស្ថិតក្នុងរយៈពេលមានសុពលភាពឬទេ។",
  "JWT Learning Center": "មជ្ឈមណ្ឌលសិក្សា JWT",
  "Everything you need to read, issue and verify JSON Web Tokens safely – with practical examples.":
    "អ្វីៗទាំងអស់ដែលអ្នកត្រូវការ ដើម្បីអាន ចេញ និងផ្ទៀងផ្ទាត់ JSON Web Token ប្រកបដោយសុវត្ថិភាព – ជាមួយឧទាហរណ៍ជាក់ស្ដែង។",
  Settings: "ការកំណត់",
  "Theme, validation defaults and local data. Preferences are stored in this browser only.":
    "រូបរាង តម្លៃលំនាំដើមសម្រាប់ការពិនិត្យ និងទិន្នន័យក្នុងឧបករណ៍។ ចំណូលចិត្តត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ។",
  "Verify Signature": "ផ្ទៀងផ្ទាត់ហត្ថលេខា",
  "Cryptographically verify a token with an HMAC secret or a public key, against an explicit algorithm allow-list.":
    "ផ្ទៀងផ្ទាត់ token តាមវិធីគ្រីបតូ ដោយប្រើ HMAC secret ឬសោសាធារណៈ ធៀបនឹងបញ្ជីក្បួនដោះស្រាយដែលអនុញ្ញាតយ៉ាងច្បាស់លាស់។",
  "Skip to content": "រំលងទៅមាតិកា",
  "This page could not be found": "រកមិនឃើញទំព័រនេះទេ",
  "The token you are looking for might be in another segment.":
    "Token ដែលអ្នកកំពុងស្វែងរក ប្រហែលជានៅក្នុង segment ផ្សេង។",
  "Back to the dashboard": "ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង",
  Primary: "ចម្បង",
  Learn: "សិក្សា",
  About: "អំពី",
  "Open Studio": "បើក Studio",
  "100% client-side · no backend · no tracking": "100% នៅខាងអ្នកប្រើ · គ្មាន backend · គ្មានការតាមដាន",
  "The professional toolkit for <accent>JSON Web Tokens</accent>":
    "ឧបករណ៍វិជ្ជាជីវៈសម្រាប់ <accent>JSON Web Token</accent>",
  "Decode, inspect, sign, verify, validate and compare JWTs with real cryptography (HS, RS, PS, ES and EdDSA) – with security guardrails that keep decoding, claim validation and signature verification clearly apart.":
    "ឌិកូដ ពិនិត្យលម្អិត ចុះហត្ថលេខា ផ្ទៀងផ្ទាត់ ពិនិត្យសុពលភាព និងប្រៀបធៀប JWT ដោយគ្រីបតូពិតប្រាកដ (HS, RS, PS, ES និង EdDSA) – ជាមួយវិធានការសុវត្ថិភាពដែលញែកការឌិកូដ ការពិនិត្យសុពលភាព claim និងការផ្ទៀងផ្ទាត់ហត្ថលេខាឱ្យដាច់ពីគ្នាច្បាស់លាស់។",
  "Open the dashboard": "បើកផ្ទាំងគ្រប់គ្រង",
  "Learn how JWTs work": "សិក្សាពីរបៀបដែល JWT ដំណើរការ",
  "Example token anatomy": "ឧទាហរណ៍រចនាសម្ព័ន្ធ token",
  "Anatomy of a JWT": "រចនាសម្ព័ន្ធនៃ JWT",
  "Everything you need to work with JWTs": "អ្វីៗទាំងអស់ដែលអ្នកត្រូវការដើម្បីធ្វើការជាមួយ JWT",
  "JWT Studio – for development and testing.": "JWT Studio – សម្រាប់ការអភិវឌ្ឍ និងការធ្វើតេស្ត។",
  "About & privacy": "អំពី និងឯកជនភាព",
  Algorithm: "ក្បួនដោះស្រាយ",
  "Allowed algorithms": "ក្បួនដោះស្រាយដែលអនុញ្ញាត",
  "Allow {alg}": "អនុញ្ញាត {alg}",
  "The token's own <code>alg</code> header is never trusted by itself. It must be in this list. <code>none</code> is never accepted.":
    "<code>alg</code> ក្នុង header របស់ token ផ្ទាល់ មិនដែលត្រូវបានជឿទុកចិត្តដោយខ្លួនវាឡើយ។ វាត្រូវតែមានក្នុងបញ្ជីនេះ។ <code>none</code> មិនដែលត្រូវបានទទួលយកទេ។",
  "Registered claim validation results": "លទ្ធផលពិនិត្យសុពលភាព claim ដែលបានចុះបញ្ជី",
  Claim: "Claim",
  Status: "ស្ថានភាព",
  Value: "តម្លៃ",
  Explanation: "ការពន្យល់",
  required: "ត្រូវការ",
  Copy: "ចម្លង",
  "Loading editor…": "កំពុងផ្ទុកកម្មវិធីនិពន្ធ…",
  Format: "រៀបទម្រង់",
  "HMAC secret": "HMAC secret",
  "Test secret (memory only)": "Secret សាកល្បង (ក្នុងអង្គចងចាំប៉ុណ្ណោះ)",
  "Hide secret": "លាក់ secret",
  "Show secret": "បង្ហាញ secret",
  "Secret encoding": "ការអ៊ិនកូដ secret",
  "UTF-8 text": "អក្សរ UTF-8",
  "Generated a random 512-bit test secret (in memory only)":
    "បានបង្កើត secret សាកល្បងចៃដន្យ 512 ប៊ីត (ក្នុងអង្គចងចាំប៉ុណ្ណោះ)",
  "Generate random test secret": "បង្កើត secret សាកល្បងចៃដន្យ",
  "Private key for {alg} (PKCS#8 PEM or private JWK)": "សោឯកជនសម្រាប់ {alg} (PKCS#8 PEM ឬ JWK ឯកជន)",
  "Generated a {alg} test key pair (in memory only)": "បានបង្កើតគូសោសាកល្បង {alg} (ក្នុងអង្គចងចាំប៉ុណ្ណោះ)",
  "This browser cannot generate {alg} keys.": "កម្មវិធីរុករកនេះមិនអាចបង្កើតសោ {alg} បានទេ។",
  "Generate test key pair": "បង្កើតគូសោសាកល្បង",
  "Keys are generated with Web Crypto and never leave this tab.":
    "សោត្រូវបានបង្កើតដោយ Web Crypto ហើយមិនដែលចេញពីផ្ទាំងនេះឡើយ។",
  "Matching public key (share this to verify)": "សោសាធារណៈដែលត្រូវគ្នា (ចែករំលែកសោនេះដើម្បីផ្ទៀងផ្ទាត់)",
  "Copy public key": "ចម្លងសោសាធារណៈ",
  "Public key copied": "បានចម្លងសោសាធារណៈ",
  "Decoding does NOT verify the signature": "ការឌិកូដមិនផ្ទៀងផ្ទាត់ហត្ថលេខាទេ",
  "Anyone can create a token with any header and payload. Decoding only reads the Base64URL-encoded JSON – it proves nothing about who issued the token. Use <link>Verify Signature</link> with the issuer's key before trusting any claim.":
    "នរណាក៏អាចបង្កើត token ដែលមាន header និង payload ណាក៏បាន។ ការឌិកូដគ្រាន់តែអាន JSON ដែលបានអ៊ិនកូដជា Base64URL – វាមិនបញ្ជាក់ថានរណាជាអ្នកចេញ token ឡើយ។ សូមប្រើ <link>ផ្ទៀងផ្ទាត់ហត្ថលេខា</link> ជាមួយសោរបស់អ្នកចេញ មុនពេលជឿទុកចិត្តលើ claim ណាមួយ។",
  "Use test keys only": "ប្រើតែសោសាកល្បងប៉ុណ្ណោះ",
  "Do not paste real production secrets or private keys. Keys are kept in memory for this tab only and are never stored or sent anywhere, but a browser tab is not a key-management system. Generated tokens are for development and testing – never use them for production authentication without proper key management and a security review.":
    "កុំបិទភ្ជាប់ secret ឬសោឯកជនពិតប្រាកដពីប្រព័ន្ធផលិតកម្ម។ សោត្រូវបានរក្សាក្នុងអង្គចងចាំសម្រាប់ផ្ទាំងនេះប៉ុណ្ណោះ ហើយមិនដែលត្រូវបានរក្សាទុក ឬផ្ញើទៅណាឡើយ ប៉ុន្តែផ្ទាំងកម្មវិធីរុករកមិនមែនជាប្រព័ន្ធគ្រប់គ្រងសោទេ។ Token ដែលបានបង្កើតគឺសម្រាប់ការអភិវឌ្ឍ និងការធ្វើតេស្ត – កុំប្រើវាសម្រាប់ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណក្នុងប្រព័ន្ធផលិតកម្ម ដោយគ្មានការគ្រប់គ្រងសោត្រឹមត្រូវ និងការត្រួតពិនិត្យសុវត្ថិភាព។",
  "A valid signature is not authorization": "ហត្ថលេខាត្រឹមត្រូវមិនមែនជាការផ្ដល់សិទ្ធិទេ",
  "A valid signature only shows the token was issued by a holder of the key and has not been modified. Your application must still check the audience, issuer, expiry, scopes/roles and revocation before granting access.":
    "ហត្ថលេខាត្រឹមត្រូវគ្រាន់តែបង្ហាញថា token ត្រូវបានចេញដោយអ្នកកាន់សោ ហើយមិនត្រូវបានកែប្រែ។ កម្មវិធីរបស់អ្នកនៅតែត្រូវពិនិត្យអ្នកទទួល អ្នកចេញ ការផុតកំណត់ scope/តួនាទី និងការដកហូត មុនពេលផ្ដល់សិទ្ធិចូលប្រើ។",
  Local: "ក្នុងតំបន់",
  Relative: "ធៀបនឹងឥឡូវ",
  "Token history is off": "ប្រវត្តិ token ត្រូវបានបិទ",
  "History is disabled by default. Enable it on the History page first.":
    "ប្រវត្តិត្រូវបានបិទតាមលំនាំដើម។ សូមបើកវានៅលើទំព័រប្រវត្តិជាមុនសិន។",
  "Open History": "បើកទំព័រប្រវត្តិ",
  "Token saved to local history": "បានរក្សាទុក token ក្នុងប្រវត្តិលើឧបករណ៍នេះ",
  "Only valid JWTs can be saved to history.": "មានតែ JWT ត្រឹមត្រូវប៉ុណ្ណោះដែលអាចរក្សាទុកក្នុងប្រវត្តិបាន។",
  "Save to history": "រក្សាទុកក្នុងប្រវត្តិ",
  "Load sample": "ផ្ទុកគំរូ",
  "Clipboard read was blocked. Paste with Ctrl/⌘+V instead.":
    "ការអានក្ដារតម្បៀតខ្ទាស់ត្រូវបានទប់ស្កាត់។ សូមបិទភ្ជាប់ដោយ Ctrl/⌘+V ជំនួសវិញ។",
  Paste: "បិទភ្ជាប់",
  Clear: "សម្អាត",
  "eyJhbGciOi…  (paste a JWT – a 'Bearer ' prefix is removed automatically)":
    "eyJhbGciOi…  (បិទភ្ជាប់ JWT – បុព្វបទ 'Bearer ' ត្រូវបានដកចេញដោយស្វ័យប្រវត្តិ)",
  "No token yet": "មិនទាន់មាន token",
  Main: "មេ",
  "Processing happens locally in your browser. No server APIs.":
    "ការដំណើរការកើតឡើងក្នុងកម្មវិធីរុករករបស់អ្នកផ្ទាល់។ គ្មាន API ម៉ាស៊ីនមេទេ។",
  "Open navigation menu": "បើកម៉ឺនុយរុករក",
  Navigation: "ការរុករក",
  "JWT Studio tools": "ឧបករណ៍ JWT Studio",
  "Switch language to {language}": "ប្ដូរភាសាទៅ {language}",
  "Theme: {current}. Switch to {next}.": "រូបរាង៖ {current}។ ប្ដូរទៅ {next}។",
  "Theme: {current}": "រូបរាង៖ {current}",
  Close: "បិទ",
  Expectations: "តម្លៃរំពឹងទុក",
  "Leave blank to skip a comparison. Separate multiple values with commas.":
    "ទុកឱ្យទទេ ដើម្បីរំលងការប្រៀបធៀប។ បំបែកតម្លៃច្រើនដោយសញ្ញាក្បៀស (,)។",
  "Expected issuer (iss)": "អ្នកចេញរំពឹងទុក (iss)",
  "Expected audience (aud)": "អ្នកទទួលរំពឹងទុក (aud)",
  "Expected subject (sub)": "ប្រធានរំពឹងទុក (sub)",
  optional: "ជាជម្រើស",
  "Clock tolerance (s)": "កម្រិតលម្អៀងនាឡិកា (វិនាទី)",
  "Max token age (s)": "អាយុ token អតិបរមា (វិនាទី)",
  "Required claims": "Claim ដែលត្រូវការ",
  "Require {claim}": "ត្រូវការ {claim}",
  "Paste a JWT to validate its claims": "បិទភ្ជាប់ JWT ដើម្បីពិនិត្យសុពលភាព claim របស់វា",
  "exp, nbf, iat, iss, aud, sub and jti are checked against the current time and your expectations.":
    "exp, nbf, iat, iss, aud, sub និង jti ត្រូវបានពិនិត្យធៀបនឹងម៉ោងបច្ចុប្បន្ន និងតម្លៃរំពឹងទុករបស់អ្នក។",
  "Structural check failed": "ការពិនិត្យទម្រង់បានបរាជ័យ",
  "Structural checks": "ការពិនិត្យទម្រង់",
  "Is this a well-formed JWT?": "តើនេះជា JWT ដែលមានទម្រង់ត្រឹមត្រូវឬទេ?",
  "Claim validation": "ការពិនិត្យសុពលភាព claim",
  "Do the claims make sense right now and match your expectations?":
    "តើ claim សមហេតុផលនៅពេលនេះ ហើយត្រូវនឹងតម្លៃរំពឹងទុករបស់អ្នកឬទេ?",
  "Claims valid": "Claim មានសុពលភាព",
  "Claims invalid": "Claim គ្មានសុពលភាព",
  "{count} valid": "មានសុពលភាព {count}",
  "{count} invalid": "គ្មានសុពលភាព {count}",
  "{count} missing": "បាត់ {count}",
  "{count} warnings": "ការព្រមាន {count}",
  "{count} not checked": "មិនបានពិនិត្យ {count}",
  "Calculating…": "កំពុងគណនា…",
  "Signature verification": "ការផ្ទៀងផ្ទាត់ហត្ថលេខា",
  "Was the token really issued by the expected party?": "តើ token ពិតជាត្រូវបានចេញដោយភាគីរំពឹងទុកមែនឬ?",
  "Not performed on this page": "មិនបានអនុវត្តនៅលើទំព័រនេះ",
  "Valid claims mean nothing if the signature is forged. Use <link>Verify Signature</link> with the issuer's key.":
    "Claim ដែលមានសុពលភាពគ្មានន័យអ្វីទេ ប្រសិនបើហត្ថលេខាត្រូវបានក្លែងបន្លំ។ សូមប្រើ <link>ផ្ទៀងផ្ទាត់ហត្ថលេខា</link> ជាមួយសោរបស់អ្នកចេញ។",
  "Token A": "Token A",
  "Swap tokens A and B": "ប្ដូរទីតាំង token A និង B",
  "Token B": "Token B",
  "Comparison is about decoded content only": "ការប្រៀបធៀបផ្អែកលើមាតិកាដែលបានឌិកូដប៉ុណ្ណោះ",
  "Matching headers or payloads do not mean two tokens are equally trustworthy, and they do not make the signatures equivalent. Verify each token separately.":
    "Header ឬ payload ដែលដូចគ្នា មិនមានន័យថា token ទាំងពីរគួរឱ្យទុកចិត្តស្មើគ្នាទេ ហើយក៏មិនធ្វើឱ្យហត្ថលេខាសមមូលគ្នាដែរ។ សូមផ្ទៀងផ្ទាត់ token នីមួយៗដោយឡែក។",
  "Paste two tokens to compare": "បិទភ្ជាប់ token ពីរ ដើម្បីប្រៀបធៀប",
  "Added, removed and changed claims are highlighted, along with algorithm, expiration and signature differences.":
    "Claim ដែលបានបន្ថែម ដកចេញ និងផ្លាស់ប្ដូរត្រូវបានរំលេច រួមជាមួយភាពខុសគ្នានៃក្បួនដោះស្រាយ ការផុតកំណត់ និងហត្ថលេខា។",
  "Cannot compare": "មិនអាចប្រៀបធៀបបាន",
  "Tokens are byte-identical": "Token ដូចគ្នាទាំងស្រុងគ្រប់បៃ",
  "{count} added": "បានបន្ថែម {count}",
  "{count} removed": "បានដកចេញ {count}",
  "{count} changed": "បានផ្លាស់ប្ដូរ {count}",
  "{count} unchanged": "មិនផ្លាស់ប្ដូរ {count}",
  "Show unchanged": "បង្ហាញអ្វីដែលមិនផ្លាស់ប្ដូរ",
  "Hide unchanged": "លាក់អ្វីដែលមិនផ្លាស់ប្ដូរ",
  Same: "ដូចគ្នា",
  Different: "ខុសគ្នា",
  Expiration: "ការផុតកំណត់",
  "no exp": "គ្មាន exp",
  "Signature section": "ផ្នែកហត្ថលេខា",
  "Identical bytes": "បៃដូចគ្នាទាំងស្រុង",
  "{a} bytes vs {b} bytes": "{a} បៃ ធៀបនឹង {b} បៃ",
  Header: "Header",
  "Payload claims": "Claim ក្នុង payload",
  "{count} keys compared (key order is ignored)": "បានប្រៀបធៀប {count} key (មិនគិតលំដាប់ key)",
  "No differences.": "គ្មានភាពខុសគ្នា។",
  Key: "សោ",
  Change: "ការផ្លាស់ប្ដូរ",
  "Quick start": "ចាប់ផ្ដើមរហ័ស",
  "Paste a token once – it is shared in memory with every tool until you reload the page.":
    "បិទភ្ជាប់ token ម្ដង – វាត្រូវបានចែករំលែកក្នុងអង្គចងចាំជាមួយឧបករណ៍ទាំងអស់ រហូតដល់អ្នកផ្ទុកទំព័រឡើងវិញ។",
  Decode: "ឌិកូដ",
  Inspect: "ពិនិត្យលម្អិត",
  Verify: "ផ្ទៀងផ្ទាត់",
  "Paste a JWT to decode it": "បិទភ្ជាប់ JWT ដើម្បីឌិកូដ",
  "Decoding happens instantly as you type, entirely in this browser tab. Try a sample from the “Load sample” menu.":
    "ការឌិកូដកើតឡើងភ្លាមៗពេលអ្នកវាយបញ្ចូល ទាំងស្រុងក្នុងផ្ទាំងកម្មវិធីរុករកនេះ។ សាកល្បងគំរូមួយពីម៉ឺនុយ “ផ្ទុកគំរូ”។",
  "Could not decode this token": "មិនអាចឌិកូដ token នេះបានទេ",
  "Error code: {code}": "កូដកំហុស៖ {code}",
  unknown: "មិនស្គាល់",
  "Token structure": "រចនាសម្ព័ន្ធ token",
  "{total} characters · header {header} · payload {payload} · signature {signature} chars ({bytes} bytes)":
    "{total} តួអក្សរ · header {header} · payload {payload} · ហត្ថលេខា {signature} តួអក្សរ ({bytes} បៃ)",
  "Not verified": "មិនបានផ្ទៀងផ្ទាត់",
  "Copy decoded JSON": "ចម្លង JSON ដែលបានឌិកូដ",
  "Decoded JSON copied": "បានចម្លង JSON ដែលបានឌិកូដ",
  "Copy token": "ចម្លង token",
  "Token copied": "បានចម្លង token",
  "Algorithm & token type": "ក្បួនដោះស្រាយ និងប្រភេទ token",
  "Copy header": "ចម្លង header",
  "Header copied": "បានចម្លង header",
  "Decoded header JSON": "JSON នៃ header ដែលបានឌិកូដ",
  Payload: "Payload",
  "Claims (unverified)": "Claim (មិនបានផ្ទៀងផ្ទាត់)",
  "Copy payload": "ចម្លង payload",
  "Payload copied": "បានចម្លង payload",
  "Decoded payload JSON": "JSON នៃ payload ដែលបានឌិកូដ",
  Signature: "ហត្ថលេខា",
  "Raw Base64URL signature. It can only be checked with the correct key on the Verify page.":
    "ហត្ថលេខា Base64URL ដើម។ វាអាចពិនិត្យបានតែជាមួយសោត្រឹមត្រូវនៅលើទំព័រផ្ទៀងផ្ទាត់ប៉ុណ្ណោះ។",
  "Copy signature": "ចម្លងហត្ថលេខា",
  "Signature copied": "បានចម្លងហត្ថលេខា",
  "(empty – unsigned token)": "(ទទេ – token គ្មានហត្ថលេខា)",
  "Format checks only – not claim validation and not signature verification.":
    "ពិនិត្យតែទម្រង់ប៉ុណ្ណោះ – មិនមែនការពិនិត្យសុពលភាព claim ហើយក៏មិនមែនការផ្ទៀងផ្ទាត់ហត្ថលេខាដែរ។",
  "Token signed locally": "បានចុះហត្ថលេខាលើ token ក្នុងឧបករណ៍នេះ",
  "Signing failed.": "ការចុះហត្ថលេខាបានបរាជ័យ។",
  "<code>alg</code> follows the algorithm selector. <code>none</code>, <code>crit</code> and <code>b64</code> are rejected.":
    "<code>alg</code> ប្ដូរតាមក្បួនដោះស្រាយដែលបានជ្រើស។ <code>none</code>, <code>crit</code> និង <code>b64</code> ត្រូវបានបដិសេធ។",
  "JWT header JSON": "JSON នៃ header JWT",
  "Any JSON object. Registered claims are type-checked before signing.":
    "JSON object ណាក៏បាន។ ប្រភេទទិន្នន័យនៃ claim ដែលបានចុះបញ្ជីត្រូវបានពិនិត្យមុនពេលចុះហត្ថលេខា។",
  "JWT payload JSON": "JSON នៃ payload JWT",
  "Fix the payload JSON before applying claims.": "សូមកែ JSON នៃ payload មុនពេលអនុវត្ត claim។",
  "Claims applied to payload": "បានអនុវត្ត claim ទៅ payload",
  Signing: "ការចុះហត្ថលេខា",
  "Choose the algorithm and provide a test key.": "ជ្រើសក្បួនដោះស្រាយ ហើយផ្ដល់សោសាកល្បង។",
  "Signing…": "កំពុងចុះហត្ថលេខា…",
  "Sign token": "ចុះហត្ថលេខាលើ token",
  "Cannot sign this token": "មិនអាចចុះហត្ថលេខាលើ token នេះបានទេ",
  "Registered claims": "Claim ដែលបានចុះបញ្ជី",
  "Fill in and apply to merge into the payload. Times are relative to now.":
    "បំពេញ ហើយអនុវត្តដើម្បីបញ្ចូលទៅក្នុង payload។ ពេលវេលាគិតធៀបនឹងឥឡូវ។",
  "Issuer (iss)": "អ្នកចេញ (iss)",
  "Subject (sub)": "ប្រធាន (sub)",
  "Audience (aud)": "អ្នកទទួល (aud)",
  "JWT ID (jti)": "លេខសម្គាល់ JWT (jti)",
  "unique id": "លេខសម្គាល់មិនស្ទួន",
  "Generate random jti": "បង្កើត jti ចៃដន្យ",
  "Expires in (minutes)": "ផុតកំណត់ក្នុងរយៈពេល (នាទី)",
  "blank = no exp": "ទទេ = គ្មាន exp",
  "Not before in (minutes)": "ចាប់ផ្ដើមមានសុពលភាពក្នុងរយៈពេល (នាទី)",
  "blank = omit": "ទទេ = មិនដាក់បញ្ចូល",
  "Include issued-at (iat) = now": "ដាក់បញ្ចូលពេលចេញ (iat) = ឥឡូវ",
  "Apply claims to payload": "អនុវត្ត claim ទៅ payload",
  "Signed token": "Token ដែលបានចុះហត្ថលេខា",
  "Signed locally with {alg} using your key. {length} characters.":
    "បានចុះហត្ថលេខាក្នុងឧបករណ៍នេះដោយ {alg} ដោយប្រើសោរបស់អ្នក។ {length} តួអក្សរ។",
  "Generated token": "Token ដែលបានបង្កើត",
  "Download .txt": "ទាញយក .txt",
  "Verify with this key": "ផ្ទៀងផ្ទាត់ដោយសោនេះ",
  Warnings: "ការព្រមាន",
  "Test token only. Do not use for production authentication without proper key management and a security review. The downloaded file contains only the token – never the key.":
    "Token សាកល្បងប៉ុណ្ណោះ។ កុំប្រើសម្រាប់ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណក្នុងប្រព័ន្ធផលិតកម្ម ដោយគ្មានការគ្រប់គ្រងសោត្រឹមត្រូវ និងការត្រួតពិនិត្យសុវត្ថិភាព។ ឯកសារដែលទាញយកមានតែ token ប៉ុណ្ណោះ – មិនមានសោឡើយ។",
  "5 minutes": "5 នាទី",
  "15 minutes": "15 នាទី",
  "1 hour": "1 ម៉ោង",
  "24 hours": "24 ម៉ោង",
  "7 days": "7 ថ្ងៃ",
  "30 days": "30 ថ្ងៃ",
  "Custom (minutes)…": "ផ្ទាល់ខ្លួន (នាទី)…",
  "No expiration (not recommended)": "គ្មានការផុតកំណត់ (មិនណែនាំ)",
  "Custom claim names must be unique.": "ឈ្មោះ claim ផ្ទាល់ខ្លួនមិនត្រូវស្ទួនគ្នាទេ។",
  "Test token generated": "បានបង្កើត token សាកល្បង",
  "Could not generate the token.": "មិនអាចបង្កើត token បានទេ។",
  Claims: "Claim",
  "Start from a template, then adjust. Empty fields are omitted.":
    "ចាប់ផ្ដើមពីគំរូ រួចកែសម្រួល។ វាលទទេនឹងមិនត្រូវបានដាក់បញ្ចូលទេ។",
  Template: "គំរូ",
  "Audience (aud, comma-separated)": "អ្នកទទួល (aud, បំបែកដោយសញ្ញាក្បៀស)",
  "Lifetime (minutes)": "រយៈពេលប្រើប្រាស់ (នាទី)",
  "Not before in (minutes, optional)": "ចាប់ផ្ដើមមានសុពលភាពក្នុងរយៈពេល (នាទី, ជាជម្រើស)",
  "Include iat": "ដាក់បញ្ចូល iat",
  "Random jti (UUID)": "jti ចៃដន្យ (UUID)",
  "Custom claims": "Claim ផ្ទាល់ខ្លួន",
  "Values that are valid JSON (numbers, true/false, arrays, objects) keep their type; anything else is a string.":
    "តម្លៃដែលជា JSON ត្រឹមត្រូវ (លេខ, true/false, array, object) រក្សាប្រភេទរបស់វា ចំណែកអ្វីផ្សេងទៀតជា string។",
  "Custom claim {index} name": "ឈ្មោះ claim ផ្ទាល់ខ្លួនទី {index}",
  name: "ឈ្មោះ",
  "Custom claim {index} value": "តម្លៃ claim ផ្ទាល់ខ្លួនទី {index}",
  value: "តម្លៃ",
  "Remove custom claim {index}": "លុប claim ផ្ទាល់ខ្លួនទី {index}",
  "Add claim": "បន្ថែម claim",
  "Header & key": "Header និងសោ",
  "Only keys you provide or generate here are used.": "ប្រើតែសោដែលអ្នកផ្ដល់ ឬបង្កើតនៅទីនេះប៉ុណ្ណោះ។",
  "Type (typ)": "ប្រភេទ (typ)",
  "Key ID (kid)": "លេខសម្គាល់សោ (kid)",
  "Generating…": "កំពុងបង្កើត…",
  "Generate test JWT": "បង្កើត JWT សាកល្បង",
  "Cannot generate token": "មិនអាចបង្កើត token បានទេ",
  "Generated header": "Header ដែលបានបង្កើត",
  "Generated payload": "Payload ដែលបានបង្កើត",
  "Loading history settings…": "កំពុងផ្ទុកការកំណត់ប្រវត្តិ…",
  "Token history is disabled": "ប្រវត្តិ token ត្រូវបានបិទ",
  "History is off by default. When enabled, JWTs you explicitly save are stored in this browser's localStorage so you can reopen them later. Secrets and private keys are never saved.":
    "ប្រវត្តិត្រូវបានបិទតាមលំនាំដើម។ ពេលបើក JWT ដែលអ្នករក្សាទុកដោយចេតនានឹងស្ថិតនៅក្នុង localStorage នៃកម្មវិធីរុករកនេះ ដើម្បីឱ្យអ្នកអាចបើកវាឡើងវិញនៅពេលក្រោយ។ Secret និងសោឯកជនមិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "Token history enabled": "បានបើកប្រវត្តិ token",
  "History is ON – saved tokens live in this browser":
    "ប្រវត្តិកំពុងបើក – token ដែលបានរក្សាទុកស្ថិតក្នុងកម្មវិធីរុករកនេះ",
  "Tokens are stored unencrypted in localStorage on this device (max {max}). Anyone with access to this browser profile can read them. Secrets and keys are never stored.":
    "Token ត្រូវបានរក្សាទុកដោយមិនអ៊ិនគ្រីបក្នុង localStorage លើឧបករណ៍នេះ (អតិបរមា {max})។ អ្នកណាដែលអាចចូលប្រើប្រូហ្វាល់កម្មវិធីរុករកនេះ អាចអានវាបាន។ Secret និងសោមិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "Saved tokens": "Token ដែលបានរក្សាទុក",
  "{count} saved · use “Save to history” in the Decoder or Generator":
    "បានរក្សាទុក {count} · ប្រើ “រក្សាទុកក្នុងប្រវត្តិ” នៅក្នុងឧបករណ៍ឌិកូដ ឬឧបករណ៍បង្កើត",
  "Clear all": "សម្អាតទាំងអស់",
  "Delete all saved tokens?": "លុប token ដែលបានរក្សាទុកទាំងអស់?",
  "This removes every saved token from this browser. History stays enabled.":
    "សកម្មភាពនេះលុប token ដែលបានរក្សាទុកទាំងអស់ពីកម្មវិធីរុករកនេះ។ ប្រវត្តិនៅតែបើក។",
  "Delete all": "លុបទាំងអស់",
  "History cleared": "បានសម្អាតប្រវត្តិ",
  "Disable history": "បិទប្រវត្តិ",
  "Disable token history?": "បិទប្រវត្តិ token?",
  "History will be turned off and all saved tokens will be deleted from this browser.":
    "ប្រវត្តិនឹងត្រូវបានបិទ ហើយ token ដែលបានរក្សាទុកទាំងអស់នឹងត្រូវបានលុបចេញពីកម្មវិធីរុករកនេះ។",
  "Disable and delete": "បិទ និងលុប",
  "History disabled and deleted": "បានបិទ និងលុបប្រវត្តិ",
  "No saved tokens yet": "មិនទាន់មាន token ដែលបានរក្សាទុក",
  "Decode or generate a token and press “Save to history”.":
    "ឌិកូដ ឬបង្កើត token រួចចុច “រក្សាទុកក្នុងប្រវត្តិ”។",
  "(no sub)": "(គ្មាន sub)",
  expired: "ផុតកំណត់",
  active: "សកម្ម",
  "Token preview": "មើល token ជាមុន",
  "Saved {time}": "បានរក្សាទុកនៅ {time}",
  Open: "បើក",
  "Delete this saved token": "លុប token ដែលបានរក្សាទុកនេះ",
  "Token deleted from history": "បានលុប token ចេញពីប្រវត្តិ",
  "Enable history…": "បើកប្រវត្តិ…",
  "Store JWTs in this browser?": "រក្សាទុក JWT ក្នុងកម្មវិធីរុករកនេះ?",
  "JWTs often contain personal data and, while valid, act as credentials: anyone holding an unexpired access token may be able to use it.":
    "JWT ជាញឹកញាប់មានទិន្នន័យផ្ទាល់ខ្លួន ហើយខណៈពេលមានសុពលភាព វាដើរតួជាព័ត៌មានសម្ងាត់សម្រាប់ចូលប្រើ៖ អ្នកណាដែលមាន access token មិនទាន់ផុតកំណត់ អាចនឹងប្រើវាបាន។",
  "Only tokens you explicitly save are stored, unencrypted, in localStorage on this device.":
    "មានតែ token ដែលអ្នករក្សាទុកដោយចេតនាប៉ុណ្ណោះ ដែលត្រូវបានរក្សាទុកដោយមិនអ៊ិនគ្រីបក្នុង localStorage លើឧបករណ៍នេះ។",
  "HMAC secrets, private keys and public keys are never saved.":
    "HMAC secret, សោឯកជន និងសោសាធារណៈ មិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "You can delete one token, clear all, or disable history at any time.":
    "អ្នកអាចលុប token មួយ សម្អាតទាំងអស់ ឬបិទប្រវត្តិបានគ្រប់ពេល។",
  "Do not save production tokens.": "កុំរក្សាទុក token ពីប្រព័ន្ធផលិតកម្ម។",
  Cancel: "បោះបង់",
  "I understand, enable history": "ខ្ញុំយល់ហើយ បើកប្រវត្តិ",
  "Paste a JWT to inspect it": "បិទភ្ជាប់ JWT ដើម្បីពិនិត្យលម្អិត",
  "See the algorithm, key id, registered claims and whether the token is currently within its validity window.":
    "មើលក្បួនដោះស្រាយ លេខសម្គាល់សោ claim ដែលបានចុះបញ្ជី និងថាតើ token កំពុងស្ថិតក្នុងរយៈពេលមានសុពលភាពឬទេ។",
  "{description} · {kind} · key: {keyType}": "{description} · {kind} · សោ៖ {keyType}",
  "Unsecured token (alg: none) – must never be accepted.":
    "Token គ្មានសុវត្ថិភាព (alg: none) – មិនត្រូវទទួលយកជាដាច់ខាត។",
  "Algorithm not supported by JWT Studio.": "JWT Studio មិនគាំទ្រក្បួនដោះស្រាយនេះទេ។",
  "Identity claims": "Claim អត្តសញ្ញាណ",
  "Issuer, subject, audience and token id": "អ្នកចេញ ប្រធាន អ្នកទទួល និងលេខសម្គាល់ token",
  "Time claims": "Claim ពេលវេលា",
  "Shown as Unix timestamp, UTC and your local time.":
    "បង្ហាញជា Unix timestamp, UTC និងម៉ោងក្នុងតំបន់របស់អ្នក។",
  "Clock tolerance: {duration}.": "កម្រិតលម្អៀងនាឡិកា៖ {duration}។",
  Missing: "បាត់",
  Invalid: "មិនត្រឹមត្រូវ",
  "Not a valid NumericDate.": "មិនមែនជា NumericDate ត្រឹមត្រូវទេ។",
  "Not present (optional).": "មិនមាន (ជាជម្រើស)។",
  "Missing important claims": "Claim សំខាន់ៗដែលបាត់",
  "Informational – missing optional claims are not a verification failure.":
    "សម្រាប់ជាព័ត៌មាន – ការបាត់ claim ជាជម្រើសមិនមែនជាការបរាជ័យនៃការផ្ទៀងផ្ទាត់ទេ។",
  "exp, iat, iss, aud and sub are all present.": "មាន exp, iat, iss, aud និង sub ទាំងអស់។",
  "Claims that are not RFC 7519 registered claims": "Claim ដែលមិនមែនជា claim ចុះបញ្ជីក្នុង RFC 7519",
  "None.": "គ្មាន។",
  "Header and structure warnings": "ការព្រមានអំពី header និងរចនាសម្ព័ន្ធ",
  "Expires in {duration}.": "ផុតកំណត់ក្នុងរយៈពេល {duration} ទៀត។",
  "Expired {duration} ago.": "បានផុតកំណត់ {duration} មុន។",
  "Becomes valid in {duration}.": "នឹងមានសុពលភាពក្នុងរយៈពេល {duration} ទៀត។",
  "Total lifetime: {duration}.": "រយៈពេលប្រើប្រាស់សរុប៖ {duration}។",
  "No time-based restrictions found.": "រកមិនឃើញការកំណត់តាមពេលវេលាទេ។",
  "This reflects the token's claims only; the signature has not been verified.":
    "នេះឆ្លុះបញ្ចាំងតែ claim របស់ token ប៉ុណ្ណោះ ហត្ថលេខាមិនទាន់ត្រូវបានផ្ទៀងផ្ទាត់ទេ។",
  "not present": "មិនមាន",
  "On this page": "នៅលើទំព័រនេះ",
  "1. What is a JWT?": "1. តើ JWT ជាអ្វី?",
  "A <strong>JSON Web Token</strong> (RFC 7519) is a compact, URL-safe string that carries a set of statements – called <em>claims</em> – about a subject, usually a user. A server signs the token so that anyone holding the right key can later check that it was issued by that server and has not been changed.":
    "<strong>JSON Web Token</strong> (RFC 7519) គឺជាអក្សរខ្លីដែលអាចប្រើក្នុង URL បានដោយសុវត្ថិភាព ហើយផ្ទុកសំណុំសេចក្ដីអះអាង – ហៅថា <em>claim</em> – អំពីប្រធានណាមួយ ដែលជាធម្មតាគឺអ្នកប្រើ។ ម៉ាស៊ីនមេចុះហត្ថលេខាលើ token ដើម្បីឱ្យអ្នកដែលមានសោត្រឹមត្រូវអាចពិនិត្យនៅពេលក្រោយថា វាត្រូវបានចេញដោយម៉ាស៊ីនមេនោះ ហើយមិនត្រូវបានផ្លាស់ប្ដូរ។",
  "JWTs are commonly used as <strong>bearer tokens</strong>: whoever presents the token gets the access it grants, a bit like a concert ticket. That is why tokens must be kept secret in transit (HTTPS) and at rest.":
    "JWT ត្រូវបានប្រើជាទូទៅជា <strong>bearer token</strong>៖ អ្នកណាដែលបង្ហាញ token នឹងទទួលបានសិទ្ធិដែលវាផ្ដល់ ដូចជាសំបុត្រចូលមើលការប្រគុំតន្ត្រីដែរ។ ហេតុនេះ token ត្រូវតែរក្សាការសម្ងាត់ ទាំងពេលបញ្ជូន (HTTPS) និងពេលរក្សាទុក។",
  "2. JWT structure": "2. រចនាសម្ព័ន្ធ JWT",
  "A signed JWT (a JWS in compact form) has three Base64URL parts joined by dots:":
    "JWT ដែលបានចុះហត្ថលេខា (JWS ក្នុងទម្រង់ compact) មានបីផ្នែកជា Base64URL ភ្ជាប់គ្នាដោយសញ្ញាចុច៖",
  'The signature is computed over the exact bytes <code>base64url(header) + "." + base64url(payload)</code>. Change a single character in the header or payload and the signature no longer matches.':
    'ហត្ថលេខាត្រូវបានគណនាលើបៃពិតប្រាកដនៃ <code>base64url(header) + "." + base64url(payload)</code>។ គ្រាន់តែប្ដូរតួអក្សរមួយក្នុង header ឬ payload ហត្ថលេខានឹងលែងត្រូវគ្នា។',
  "3. Header": "3. Header",
  "The header (JOSE header) describes how the token is secured.":
    "Header (JOSE header) ពណ៌នាពីរបៀបដែល token ត្រូវបានការពារ។",
  "Example header": "ឧទាហរណ៍ header",
  "<code>alg</code> – the signing algorithm. Verifiers must not blindly trust it (see mistakes below).":
    "<code>alg</code> – ក្បួនដោះស្រាយសម្រាប់ចុះហត្ថលេខា។ អ្នកផ្ទៀងផ្ទាត់មិនត្រូវជឿវាដោយងងឹតងងល់ទេ (សូមមើលកំហុសខាងក្រោម)។",
  "<code>typ</code> – media type, usually <code>JWT</code> (or <code>at+jwt</code> for OAuth access tokens).":
    "<code>typ</code> – ប្រភេទមេឌៀ ជាធម្មតា <code>JWT</code> (ឬ <code>at+jwt</code> សម្រាប់ OAuth access token)។",
  "<code>kid</code> – key id, a hint for which key to use from the issuer's key set (JWKS).":
    "<code>kid</code> – លេខសម្គាល់សោ ជាតម្រុយបង្ហាញថាត្រូវប្រើសោណាពីសំណុំសោរបស់អ្នកចេញ (JWKS)។",
  "4. Payload": "4. Payload",
  "The payload is a JSON object of claims. It is <strong>encoded, not encrypted</strong> – anyone can read it.":
    "Payload គឺជា JSON object ដែលមាន claim។ វា<strong>ត្រូវបានអ៊ិនកូដ មិនមែនអ៊ិនគ្រីបទេ</strong> – នរណាក៏អាចអានវាបាន។",
  "Example payload": "ឧទាហរណ៍ payload",
  "Never put passwords, secrets or sensitive personal data in a JWT payload.":
    "កុំដាក់ពាក្យសម្ងាត់ secret ឬទិន្នន័យផ្ទាល់ខ្លួនរសើបក្នុង payload របស់ JWT ជាដាច់ខាត។",
  "5. Signature": "5. ហត្ថលេខា",
  "The signature proves <strong>integrity and origin</strong>: the token was produced by someone holding the signing key and has not been modified. For HS256 it is an HMAC; for RS256/ES256/EdDSA it is a digital signature made with a private key and checked with the matching public key.":
    "ហត្ថលេខាបញ្ជាក់ពី<strong>បូរណភាព និងប្រភពដើម</strong>៖ token ត្រូវបានបង្កើតដោយអ្នកកាន់សោចុះហត្ថលេខា ហើយមិនត្រូវបានកែប្រែ។ សម្រាប់ HS256 វាជា HMAC ចំណែក RS256/ES256/EdDSA វាជាហត្ថលេខាឌីជីថលដែលបង្កើតដោយសោឯកជន ហើយពិនិត្យដោយសោសាធារណៈដែលត្រូវគ្នា។",
  "Without the key, the signature is just random-looking bytes. That is why a decoder can show you the payload but can never tell you whether the token is genuine – use <link>Verify Signature</link> for that.":
    "បើគ្មានសោទេ ហត្ថលេខាគ្រាន់តែជាបៃដែលមើលទៅចៃដន្យ។ ហេតុនេះឧបករណ៍ឌិកូដអាចបង្ហាញ payload ប៉ុន្តែមិនអាចប្រាប់ថា token ពិតប្រាកដឬអត់ឡើយ – សូមប្រើ <link>ផ្ទៀងផ្ទាត់ហត្ថលេខា</link> សម្រាប់ការនោះ។",
  "6. Base64URL encoding": "6. ការអ៊ិនកូដ Base64URL",
  "Base64URL is Base64 with a URL-safe alphabet: <code>+</code> becomes <code>-</code>, <code>/</code> becomes <code>_</code>, and the <code>=</code> padding is removed. It makes binary data safe to put in URLs and HTTP headers. It is <strong>not</strong> encryption: it can be reversed by anyone.":
    "Base64URL គឺជា Base64 ដែលប្រើតួអក្សរសុវត្ថិភាពសម្រាប់ URL៖ <code>+</code> ក្លាយជា <code>-</code>, <code>/</code> ក្លាយជា <code>_</code> ហើយសញ្ញាបំពេញ <code>=</code> ត្រូវបានដកចេញ។ វាធ្វើឱ្យទិន្នន័យគោលពីរអាចដាក់ក្នុង URL និង HTTP header បានដោយសុវត្ថិភាព។ វា<strong>មិនមែន</strong>ជាការអ៊ិនគ្រីបទេ៖ នរណាក៏អាចបម្លែងវាត្រឡប់វិញបាន។",
  "7. Signing vs encryption": "7. ការចុះហត្ថលេខា ធៀបនឹងការអ៊ិនគ្រីប",
  "Signed JWT (JWS) – 3 parts": "JWT ដែលបានចុះហត្ថលេខា (JWS) – 3 ផ្នែក",
  "Anyone can read it; only the key holder can create a valid one. Protects integrity, not confidentiality.":
    "នរណាក៏អាចអានបាន ប៉ុន្តែមានតែអ្នកកាន់សោទេដែលអាចបង្កើត token ត្រឹមត្រូវ។ ការពារបូរណភាព មិនមែនការសម្ងាត់ទេ។",
  "Encrypted JWT (JWE) – 5 parts": "JWT ដែលបានអ៊ិនគ្រីប (JWE) – 5 ផ្នែក",
  "Only the holder of the decryption key can read it. Use when the payload itself is confidential.":
    "មានតែអ្នកកាន់សោឌិគ្រីបប៉ុណ្ណោះដែលអាចអានបាន។ ប្រើនៅពេលដែល payload ខ្លួនវាជាការសម្ងាត់។",
  "Most access tokens are signed, not encrypted. JWT Studio works with signed tokens (JWS).":
    "Access token ភាគច្រើនត្រូវបានចុះហត្ថលេខា មិនមែនអ៊ិនគ្រីបទេ។ JWT Studio ធ្វើការជាមួយ token ដែលបានចុះហត្ថលេខា (JWS)។",
  "8. Access token vs refresh token": "8. Access token ធៀបនឹង refresh token",
  "<strong>Access token</strong> – short-lived (minutes), sent with every API request, checked by the API. Often a JWT.":
    "<strong>Access token</strong> – មានអាយុខ្លី (ប៉ុន្មាននាទី) ផ្ញើជាមួយសំណើ API នីមួយៗ និងពិនិត្យដោយ API។ ជាញឹកញាប់ជា JWT។",
  "<strong>Refresh token</strong> – long-lived, sent only to the authorization server to obtain new access tokens. Should be revocable, rotated on use and stored more carefully (e.g. an HttpOnly cookie). Often opaque rather than a JWT.":
    "<strong>Refresh token</strong> – មានអាយុវែង ផ្ញើទៅតែម៉ាស៊ីនមេផ្ដល់សិទ្ធិ (authorization server) ដើម្បីទទួល access token ថ្មី។ គួរអាចដកហូតបាន ប្ដូរថ្មីរាល់ពេលប្រើ និងរក្សាទុកដោយប្រុងប្រយ័ត្នជាង (ឧ. HttpOnly cookie)។ ជាញឹកញាប់ជាអក្សរគ្មានន័យ (opaque) ជាជាង JWT។",
  "Keeping access tokens short-lived limits the damage if one leaks, because JWTs are hard to revoke before they expire.":
    "ការកំណត់អាយុ access token ឱ្យខ្លីកាត់បន្ថយការខូចខាតប្រសិនបើវាលេចធ្លាយ ព្រោះ JWT ពិបាកដកហូតមុនពេលផុតកំណត់។",
  "9. Registered claims": "9. Claim ដែលបានចុះបញ្ជី",
  Name: "ឈ្មោះ",
  Meaning: "អត្ថន័យ",
  "A NumericDate is the number of <strong>seconds</strong> (not milliseconds) since 1970-01-01 UTC.":
    "NumericDate គឺជាចំនួន<strong>វិនាទី</strong> (មិនមែនមិល្លីវិនាទី) គិតចាប់ពី 1970-01-01 UTC។",
  "10. Symmetric vs asymmetric algorithms": "10. ក្បួនដោះស្រាយស៊ីមេទ្រី ធៀបនឹងអស៊ីមេទ្រី",
  "Symmetric – HS256/384/512": "ស៊ីមេទ្រី – HS256/384/512",
  "One shared secret both signs and verifies. Every verifier can also mint tokens. Use long random secrets (≥ 256 bits for HS256).":
    "Secret រួមតែមួយប្រើទាំងចុះហត្ថលេខា និងផ្ទៀងផ្ទាត់។ អ្នកផ្ទៀងផ្ទាត់គ្រប់រូបក៏អាចបង្កើត token បានដែរ។ សូមប្រើ secret ចៃដន្យវែងៗ (≥ 256 ប៊ីតសម្រាប់ HS256)។",
  "Asymmetric – RS, PS, ES, EdDSA": "អស៊ីមេទ្រី – RS, PS, ES, EdDSA",
  "A private key signs; the public key only verifies. Ideal when many services verify tokens from one issuer, typically via a JWKS endpoint.":
    "សោឯកជនចុះហត្ថលេខា ចំណែកសោសាធារណៈគ្រាន់តែផ្ទៀងផ្ទាត់ប៉ុណ្ណោះ។ ស័ក្តិសមបំផុតនៅពេលសេវាកម្មជាច្រើនផ្ទៀងផ្ទាត់ token ពីអ្នកចេញតែមួយ ជាធម្មតាតាមរយៈ JWKS endpoint។",
  "11. Common JWT security mistakes": "11. កំហុសសុវត្ថិភាព JWT ទូទៅ",
  "<strong>Treating decoding as verification.</strong> <code>jwt.decode()</code> trusts nothing. Always verify.":
    "<strong>ចាត់ទុកការឌិកូដជាការផ្ទៀងផ្ទាត់។</strong> <code>jwt.decode()</code> មិនធានាអ្វីទាំងអស់។ សូមផ្ទៀងផ្ទាត់ជានិច្ច។",
  "<strong>Accepting <code>alg: none</code>.</strong> Unsigned tokens must always be rejected.":
    "<strong>ទទួលយក <code>alg: none</code>។</strong> Token ដែលគ្មានហត្ថលេខាត្រូវតែបដិសេធជានិច្ច។",
  '<strong>Trusting the token\'s <code>alg</code>.</strong> Pin the expected algorithms on the server. Otherwise an attacker can switch RS256 to HS256 and "sign" with your <em>public</em> key as the HMAC secret (algorithm confusion).':
    '<strong>ជឿទុកចិត្តលើ <code>alg</code> របស់ token។</strong> កំណត់ក្បួនដោះស្រាយរំពឹងទុកឱ្យថេរនៅលើម៉ាស៊ីនមេ។ បើមិនដូច្នេះទេ អ្នកវាយប្រហារអាចប្ដូរពី RS256 ទៅ HS256 ហើយ "ចុះហត្ថលេខា" ដោយប្រើសោ<em>សាធារណៈ</em>របស់អ្នកជា HMAC secret (algorithm confusion)។',
  "<strong>Weak HMAC secrets.</strong> Short or guessable secrets can be brute-forced offline from a single token.":
    "<strong>HMAC secret ខ្សោយ។</strong> Secret ខ្លី ឬងាយទាយ អាចត្រូវបានទាយបំបែក (brute-force) ដោយមិនបាច់ភ្ជាប់បណ្ដាញ ពី token តែមួយ។",
  "<strong>Not checking <code>aud</code> and <code>iss</code>.</strong> A token for service A must not work on service B.":
    "<strong>មិនពិនិត្យ <code>aud</code> និង <code>iss</code>។</strong> Token សម្រាប់សេវាកម្ម A មិនត្រូវប្រើបាននៅលើសេវាកម្ម B ទេ។",
  "<strong>Missing or very long <code>exp</code>.</strong> Leaked tokens stay usable until they expire.":
    "<strong>គ្មាន <code>exp</code> ឬ exp វែងពេក។</strong> Token ដែលលេចធ្លាយនៅតែអាចប្រើបានរហូតដល់ផុតកំណត់។",
  "<strong>Sensitive data in the payload.</strong> The payload is readable by anyone holding the token.":
    "<strong>ទិន្នន័យរសើបក្នុង payload។</strong> នរណាដែលមាន token អាចអាន payload បាន។",
  "<strong>Trusting <code>jku</code>, <code>x5u</code> or embedded <code>jwk</code> headers.</strong> Fetch keys only from locations you configured.":
    "<strong>ជឿទុកចិត្តលើ header <code>jku</code>, <code>x5u</code> ឬ <code>jwk</code> ដែលបង្កប់។</strong> ទាញយកសោតែពីទីតាំងដែលអ្នកបានកំណត់ប៉ុណ្ណោះ។",
  "<strong>Storing tokens carelessly.</strong> localStorage is readable by any script on the page (XSS). Prefer short lifetimes and HttpOnly cookies where possible.":
    "<strong>រក្សាទុក token ដោយធ្វេសប្រហែស។</strong> ស្គ្រីបណាក៏ដោយនៅលើទំព័រអាចអាន localStorage បាន (XSS)។ គួរប្រើអាយុខ្លី និង HttpOnly cookie នៅកន្លែងដែលអាច។",
  "<strong>Confusing signature validity with authorization.</strong> A valid token still needs scope/role checks.":
    "<strong>ច្រឡំសុពលភាពហត្ថលេខាជាមួយការផ្ដល់សិទ្ធិ។</strong> Token ត្រឹមត្រូវនៅតែត្រូវការពិនិត្យ scope/តួនាទី។",
  Appearance: "រូបរាង",
  "Choose light, dark or follow your system.": "ជ្រើសភ្លឺ ងងឹត ឬតាមប្រព័ន្ធរបស់អ្នក។",
  Theme: "រូបរាង",
  Language: "ភាសា",
  "Choose the interface language. Tokens and technical identifiers are never translated.":
    "ជ្រើសភាសានៃចំណុចប្រទាក់។ Token និងឈ្មោះបច្ចេកទេសមិនដែលត្រូវបានបកប្រែទេ។",
  Validation: "ការពិនិត្យសុពលភាព",
  "Used by the Inspector, Claims Validator and Verify pages.":
    "ប្រើដោយទំព័រពិនិត្យលម្អិត ពិនិត្យសុពលភាព Claims និងផ្ទៀងផ្ទាត់។",
  "Clock tolerance (seconds)": "កម្រិតលម្អៀងនាឡិកា (វិនាទី)",
  "Allowed clock skew for exp / nbf / iat. Keep it small (0–60s).":
    "គម្លាតនាឡិកាដែលអនុញ្ញាតសម្រាប់ exp / nbf / iat។ សូមរក្សាវាឱ្យតូច (0–60 វិនាទី)។",
  "Default custom lifetime in Generator (minutes)": "រយៈពេលផ្ទាល់ខ្លួនលំនាំដើមក្នុងឧបករណ៍បង្កើត (នាទី)",
  "Default allowed algorithms for verification": "ក្បួនដោះស្រាយអនុញ្ញាតលំនាំដើមសម្រាប់ការផ្ទៀងផ្ទាត់",
  "Leave everything unchecked to allow the whole family that matches the key type (HMAC for secrets, asymmetric for public keys). You can still adjust per verification.":
    "ទុកទាំងអស់ដោយមិនធីក ដើម្បីអនុញ្ញាតក្រុមទាំងមូលដែលត្រូវនឹងប្រភេទសោ (HMAC សម្រាប់ secret, អស៊ីមេទ្រីសម្រាប់សោសាធារណៈ)។ អ្នកនៅតែអាចកែតម្រូវសម្រាប់ការផ្ទៀងផ្ទាត់នីមួយៗ។",
  "Local data": "ទិន្នន័យក្នុងឧបករណ៍",
  "JWT Studio stores only preferences and {count} history token(s) in localStorage. Secrets and keys are never stored.":
    "JWT Studio រក្សាទុកតែចំណូលចិត្ត និង token ប្រវត្តិចំនួន {count} ក្នុង localStorage។ Secret និងសោមិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "JWT Studio stores only preferences in localStorage. Secrets and keys are never stored.":
    "JWT Studio រក្សាទុកតែចំណូលចិត្តក្នុង localStorage ប៉ុណ្ណោះ។ Secret និងសោមិនដែលត្រូវបានរក្សាទុកឡើយ។",
  "Settings reset to defaults": "បានកំណត់ការកំណត់ទៅលំនាំដើមវិញ",
  "Reset settings": "កំណត់ឡើងវិញ",
  "Clear all local data": "សម្អាតទិន្នន័យក្នុងឧបករណ៍ទាំងអស់",
  "Clear all JWT Studio data in this browser?": "សម្អាតទិន្នន័យ JWT Studio ទាំងអស់ក្នុងកម្មវិធីរុករកនេះ?",
  "Deletes settings, theme and language choice, history consent and all saved history tokens.":
    "លុបការកំណត់ ជម្រើសរូបរាង និងភាសា ការយល់ព្រមលើប្រវត្តិ និង token ប្រវត្តិដែលបានរក្សាទុកទាំងអស់។",
  "All local data cleared": "បានសម្អាតទិន្នន័យក្នុងឧបករណ៍ទាំងអស់",
  "Clear everything": "សម្អាតទាំងអស់",
  "Verification failed unexpectedly.": "ការផ្ទៀងផ្ទាត់បានបរាជ័យដោយមិនបានរំពឹងទុក។",
  Token: "Token",
  "Detected algorithm:": "ក្បួនដោះស្រាយដែលបានរកឃើញ៖",
  "Loaded the public sample test secret for this sample token.":
    "បានផ្ទុក secret សាកល្បងសាធារណៈសម្រាប់ token គំរូនេះ។",
  "Expected issuer (optional)": "អ្នកចេញរំពឹងទុក (ជាជម្រើស)",
  "Expected audience (optional)": "អ្នកទទួលរំពឹងទុក (ជាជម្រើស)",
  "The key type decides which algorithm family can be accepted.":
    "ប្រភេទសោកំណត់ថាក្រុមក្បួនដោះស្រាយណាអាចទទួលយកបាន។",
  "Public key": "សោសាធារណៈ",
  "Public key (SPKI PEM, X.509 certificate, public JWK or JWKS)":
    "សោសាធារណៈ (SPKI PEM, វិញ្ញាបនបត្រ X.509, JWK សាធារណៈ ឬ JWKS)",
  "Verifying…": "កំពុងផ្ទៀងផ្ទាត់…",
  "Verify signature": "ផ្ទៀងផ្ទាត់ហត្ថលេខា",
  "Signature verified and claims valid": "ហត្ថលេខាត្រូវបានផ្ទៀងផ្ទាត់ ហើយ claim មានសុពលភាព",
  "Signature verified, but claim validation failed":
    "ហត្ថលេខាត្រូវបានផ្ទៀងផ្ទាត់ ប៉ុន្តែការពិនិត្យសុពលភាព claim បានបរាជ័យ",
  "Invalid signature": "ហត្ថលេខាមិនត្រឹមត្រូវ",
  Structure: "រចនាសម្ព័ន្ធ",
  "Cryptographic signature": "ហត្ថលេខាគ្រីបតូ",
  "Algorithm from header: {alg}": "ក្បួនដោះស្រាយពី header៖ {alg}",
  "Only evaluated after the signature is verified.": "វាយតម្លៃតែក្រោយពេលហត្ថលេខាត្រូវបានផ្ទៀងផ្ទាត់ប៉ុណ្ណោះ។",
  "Skipped – claims from an unverified token cannot be trusted.":
    "បានរំលង – claim ពី token ដែលមិនបានផ្ទៀងផ្ទាត់មិនអាចជឿទុកចិត្តបានទេ។",
  Skipped: "បានរំលង",
  Passed: "បានជាប់",
  Failed: "បានបរាជ័យ",
  Copied: "បានចម្លង",
  "{label} to clipboard": "{label} ទៅក្ដារតម្បៀតខ្ទាស់",
  "Clipboard access was blocked by the browser.": "កម្មវិធីរុករកបានទប់ស្កាត់ការចូលប្រើក្ដារតម្បៀតខ្ទាស់។",
  now: "ឥឡូវនេះ",
  "in {duration}": "ក្នុងរយៈពេល {duration} ទៀត",
  "{duration} ago": "{duration} មុន",
  "Shared secret": "Secret រួម",
  "RSA ≥ 2048-bit": "RSA ≥ 2048 ប៊ីត",
  "EC P-256": "EC P-256",
  "EC P-384": "EC P-384",
  "EC P-521": "EC P-521",
  Ed25519: "Ed25519",
  "Contains '=' padding, which is not allowed in JWT Base64URL segments.":
    "មានសញ្ញាបំពេញ '=' ដែលមិនត្រូវបានអនុញ្ញាតក្នុង segment Base64URL របស់ JWT។",
  "Contains characters outside the Base64URL alphabet (A–Z, a–z, 0–9, '-', '_').":
    "មានតួអក្សរក្រៅពីតួអក្សរ Base64URL (A–Z, a–z, 0–9, '-', '_')។",
  "Has an impossible Base64URL length.": "មានប្រវែង Base64URL ដែលមិនអាចទៅរួច។",
  "Is not valid Base64URL.": "មិនមែនជា Base64URL ត្រឹមត្រូវទេ។",
  "Does not decode to valid UTF-8 text.": "មិនអាចឌិកូដទៅជាអក្សរ UTF-8 ត្រឹមត្រូវបានទេ។",
  "'{claim}' is required but missing.": "ត្រូវការ '{claim}' ប៉ុន្តែវាបាត់។",
  "No expiration. The token never expires on its own – risky for access tokens.":
    "គ្មានការផុតកំណត់។ Token មិនដែលផុតកំណត់ដោយខ្លួនឯងទេ – ប្រថុយសម្រាប់ access token។",
  "'{claim}' must be a NumericDate (seconds since epoch).":
    "'{claim}' ត្រូវតែជា NumericDate (វិនាទីគិតពី epoch)។",
  "Expired {duration} ago ({time}).": "បានផុតកំណត់ {duration} មុន ({time})។",
  "Expires in {duration} ({time}).": "ផុតកំណត់ក្នុងរយៈពេល {duration} ទៀត ({time})។",
  "No 'not before' time. The token is usable immediately.":
    "គ្មានពេល 'not before' ទេ។ Token អាចប្រើបានភ្លាមៗ។",
  "Not valid yet – becomes valid in {duration} ({time}).":
    "មិនទាន់មានសុពលភាព – នឹងមានសុពលភាពក្នុងរយៈពេល {duration} ទៀត ({time})។",
  "Valid since {time}.": "មានសុពលភាពតាំងពី {time}។",
  "No 'issued at' time. Token age cannot be determined.":
    "គ្មានពេល 'issued at' ទេ។ មិនអាចកំណត់អាយុ token បាន។",
  "Issued in the future ({time}). Check the issuer's clock.":
    "ត្រូវបានចេញក្នុងពេលអនាគត ({time})។ សូមពិនិត្យនាឡិការបស់អ្នកចេញ។",
  "Token is {duration} old, older than the allowed maximum.":
    "Token មានអាយុ {duration} ចាស់ជាងអតិបរមាដែលអនុញ្ញាត។",
  "'iat' is after 'exp', which is inconsistent.": "'iat' នៅក្រោយ 'exp' ដែលមិនស៊ីសង្វាក់គ្នា។",
  "Issued {duration} ago ({time}).": "ត្រូវបានចេញ {duration} មុន ({time})។",
  "An issuer is expected but 'iss' is missing.": "រំពឹងថាមានអ្នកចេញ ប៉ុន្តែ 'iss' បាត់។",
  "No issuer. Consider including 'iss' so verifiers can check who issued the token.":
    "គ្មានអ្នកចេញ។ គួរដាក់បញ្ចូល 'iss' ដើម្បីឱ្យអ្នកផ្ទៀងផ្ទាត់អាចពិនិត្យថានរណាជាអ្នកចេញ token។",
  "'{claim}' must be a string.": "'{claim}' ត្រូវតែជា string។",
  "Present. No expected issuer configured, so it was not compared.":
    "មាន។ មិនបានកំណត់អ្នកចេញរំពឹងទុកទេ ដូច្នេះវាមិនត្រូវបានប្រៀបធៀប។",
  "Matches the expected issuer.": "ត្រូវនឹងអ្នកចេញរំពឹងទុក។",
  "Does not match the expected issuer.": "មិនត្រូវនឹងអ្នកចេញរំពឹងទុកទេ។",
  "An audience is expected but 'aud' is missing.": "រំពឹងថាមានអ្នកទទួល ប៉ុន្តែ 'aud' បាត់។",
  "No audience. Without 'aud', a token for one service could be replayed against another.":
    "គ្មានអ្នកទទួល។ បើគ្មាន 'aud' token សម្រាប់សេវាកម្មមួយអាចត្រូវបានយកទៅប្រើឡើងវិញលើសេវាកម្មផ្សេង។",
  "'aud' must be a string or an array of strings.": "'aud' ត្រូវតែជា string ឬ array នៃ string។",
  "Present. No expected audience configured, so it was not compared.":
    "មាន។ មិនបានកំណត់អ្នកទទួលរំពឹងទុកទេ ដូច្នេះវាមិនត្រូវបានប្រៀបធៀប។",
  "Contains an expected audience.": "មានអ្នកទទួលរំពឹងទុក។",
  "None of the token audiences match the expected audience.":
    "គ្មានអ្នកទទួលណាមួយក្នុង token ត្រូវនឹងអ្នកទទួលរំពឹងទុកទេ។",
  "A subject is expected but 'sub' is missing.": "រំពឹងថាមានប្រធាន ប៉ុន្តែ 'sub' បាត់។",
  "No subject.": "គ្មានប្រធាន។",
  "Does not match the expected subject.": "មិនត្រូវនឹងប្រធានរំពឹងទុកទេ។",
  "Matches the expected subject.": "ត្រូវនឹងប្រធានរំពឹងទុក។",
  "Present and a string.": "មាន ហើយជា string។",
  "No JWT ID. Replay detection by id is not possible.":
    "គ្មានលេខសម្គាល់ JWT។ មិនអាចរកឃើញការប្រើឡើងវិញតាមលេខសម្គាល់បានទេ។",
  "Present. Replay protection requires the server to track used ids.":
    "មាន។ ការការពារការប្រើឡើងវិញតម្រូវឱ្យម៉ាស៊ីនមេតាមដានលេខសម្គាល់ដែលបានប្រើ។",
  "Signature segments are byte-identical. This still says nothing about validity – verify the signature with the issuer's key.":
    "Segment ហត្ថលេខាដូចគ្នាទាំងស្រុងគ្រប់បៃ។ នេះនៅតែមិនបញ្ជាក់អ្វីអំពីសុពលភាពទេ – សូមផ្ទៀងផ្ទាត់ហត្ថលេខាដោយសោរបស់អ្នកចេញ។",
  "Same signature bytes but different content: at most one of these tokens can carry a valid signature for this signature value. Verify both.":
    "បៃហត្ថលេខាដូចគ្នា ប៉ុន្តែមាតិកាខុសគ្នា៖ យ៉ាងច្រើនបំផុតមាន token តែមួយក្នុងចំណោមទាំងពីរដែលអាចមានហត្ថលេខាត្រឹមត្រូវសម្រាប់តម្លៃហត្ថលេខានេះ។ សូមផ្ទៀងផ្ទាត់ទាំងពីរ។",
  "Same header and payload but different signatures. This happens with different keys, or with randomized algorithms (ECDSA, RSA-PSS). Matching content does NOT mean the signatures are equivalent.":
    "Header និង payload ដូចគ្នា ប៉ុន្តែហត្ថលេខាខុសគ្នា។ វាកើតឡើងជាមួយសោខុសគ្នា ឬក្បួនដោះស្រាយដែលប្រើភាពចៃដន្យ (ECDSA, RSA-PSS)។ មាតិកាដូចគ្នាមិនមានន័យថាហត្ថលេខាសមមូលគ្នាទេ។",
  "Different signatures. Comparing decoded content never proves either token is authentic – verify each one.":
    "ហត្ថលេខាខុសគ្នា។ ការប្រៀបធៀបមាតិកាដែលបានឌិកូដមិនដែលបញ្ជាក់ថា token ណាមួយពិតប្រាកដទេ – សូមផ្ទៀងផ្ទាត់នីមួយៗ។",
  "alg 'none' is not allowed. JWT Studio only creates signed tokens.":
    "មិនអនុញ្ញាត alg 'none' ទេ។ JWT Studio បង្កើតតែ token ដែលមានហត្ថលេខាប៉ុណ្ណោះ។",
  "The header 'alg' ({headerAlg}) does not match the selected algorithm {alg}.":
    "'alg' ក្នុង header ({headerAlg}) មិនត្រូវនឹងក្បួនដោះស្រាយដែលបានជ្រើស {alg} ទេ។",
  "No 'exp' claim: this token never expires.": "គ្មាន claim 'exp'៖ token នេះមិនដែលផុតកំណត់ទេ។",
  "Signing with {alg} failed. Check that the key matches the algorithm and that this browser supports {alg}.":
    "ការចុះហត្ថលេខាដោយ {alg} បានបរាជ័យ។ សូមពិនិត្យថាសោត្រូវនឹងក្បួនដោះស្រាយ ហើយកម្មវិធីរុករកនេះគាំទ្រ {alg}។",
  "Signature verification failed.": "ការផ្ទៀងផ្ទាត់ហត្ថលេខាបានបរាជ័យ។",
  "The token is not a valid compact JWS.": "Token មិនមែនជា compact JWS ត្រឹមត្រូវទេ។",
  "The token's algorithm is not in the allowed list.": "ក្បួនដោះស្រាយរបស់ token មិនមានក្នុងបញ្ជីអនុញ្ញាតទេ។",
  "This algorithm or key type is not supported by this browser/runtime.":
    "កម្មវិធីរុករក/runtime នេះមិនគាំទ្រក្បួនដោះស្រាយ ឬប្រភេទសោនេះទេ។",
  "No key in the JWKS matches the token's kid/alg.":
    "គ្មានសោក្នុង JWKS ដែលត្រូវនឹង kid/alg របស់ token ទេ។",
  "Several keys in the JWKS match this token. Add a 'kid' to the token header or the JWKS.":
    "សោច្រើនក្នុង JWKS ត្រូវនឹង token នេះ។ សូមបន្ថែម 'kid' ទៅ header របស់ token ឬ JWKS។",
  "The JWKS is not valid.": "JWKS មិនត្រឹមត្រូវទេ។",
  "The JWK is not valid.": "JWK មិនត្រឹមត្រូវទេ។",
  "Token Type": "ប្រភេទ token",
  "Key ID": "លេខសម្គាល់សោ",
  "Content Type": "ប្រភេទមាតិកា",
  "The key looks like JSON but could not be parsed.": "សោមើលទៅដូច JSON ប៉ុន្តែមិនអាចញែកបានទេ។",
  "Enter an HMAC secret.": "សូមបញ្ចូល HMAC secret។",
  "This looks like an RSA/EC/OKP key, not an HMAC secret. JWT Studio refuses to use asymmetric key material as an HMAC secret (that is the classic algorithm-confusion attack).":
    "នេះមើលទៅដូចជាសោ RSA/EC/OKP មិនមែន HMAC secret ទេ។ JWT Studio បដិសេធមិនប្រើសោអស៊ីមេទ្រីជា HMAC secret (នោះគឺជាការវាយប្រហារ algorithm confusion ដ៏ល្បី)។",
  "The secret is not valid hexadecimal.": "Secret មិនមែនជាលេខគោលដប់ប្រាំមួយ (hex) ត្រឹមត្រូវទេ។",
  "The secret is not valid {encoding}.": "Secret មិនមែនជា {encoding} ត្រឹមត្រូវទេ។",
  "The secret is {actual} bytes; RFC 7518 requires at least {min} bytes for {alg}. Short secrets can be brute-forced.":
    "Secret មាន {actual} បៃ ខណៈ RFC 7518 តម្រូវឱ្យមានយ៉ាងតិច {min} បៃសម្រាប់ {alg}។ Secret ខ្លីអាចត្រូវបានទាយបំបែក (brute-force)។",
  "'{label}' (PKCS#1/SEC1) PEM is not supported. Convert it to PKCS#8 (private) or SPKI (public).":
    "មិនគាំទ្រ PEM '{label}' (PKCS#1/SEC1) ទេ។ សូមបម្លែងវាទៅជា PKCS#8 (ឯកជន) ឬ SPKI (សាធារណៈ)។",
  "Encrypted private keys are not supported. Use an unencrypted PKCS#8 test key.":
    "មិនគាំទ្រសោឯកជនដែលបានអ៊ិនគ្រីបទេ។ សូមប្រើសោសាកល្បង PKCS#8 ដែលមិនបានអ៊ិនគ្រីប។",
  "The private key could not be used with {alg}. {alg} requires a {keyType} key – check that the key type and algorithm match.":
    "មិនអាចប្រើសោឯកជនជាមួយ {alg} បានទេ។ {alg} ត្រូវការសោ {keyType} – សូមពិនិត្យថាប្រភេទសោ និងក្បួនដោះស្រាយត្រូវគ្នា។",
  "The public key could not be used with {alg}. {alg} requires a {keyType} key – check that the key type and algorithm match.":
    "មិនអាចប្រើសោសាធារណៈជាមួយ {alg} បានទេ។ {alg} ត្រូវការសោ {keyType} – សូមពិនិត្យថាប្រភេទសោ និងក្បួនដោះស្រាយត្រូវគ្នា។",
  "Enter a private key for {alg}.": "សូមបញ្ចូលសោឯកជនសម្រាប់ {alg}។",
  "A symmetric (oct) JWK cannot be used with {alg}.": "មិនអាចប្រើ JWK ស៊ីមេទ្រី (oct) ជាមួយ {alg} បានទេ។",
  "This JWK has no private part ('d'). Signing needs a private key.":
    "JWK នេះគ្មានផ្នែកឯកជន ('d') ទេ។ ការចុះហត្ថលេខាត្រូវការសោឯកជន។",
  "Expected a PKCS#8 PEM private key ('-----BEGIN PRIVATE KEY-----') or a private JWK.":
    "រំពឹងថាជាសោឯកជន PKCS#8 PEM ('-----BEGIN PRIVATE KEY-----') ឬ JWK ឯកជន។",
  "Signing needs a private key, but a '{label}' was provided.":
    "ការចុះហត្ថលេខាត្រូវការសោឯកជន ប៉ុន្តែបានផ្ដល់ '{label}'។",
  "Enter a public key for {alg}.": "សូមបញ្ចូលសោសាធារណៈសម្រាប់ {alg}។",
  "The JWKS contains symmetric (oct) keys, which cannot verify asymmetric tokens.":
    "JWKS មានសោស៊ីមេទ្រី (oct) ដែលមិនអាចផ្ទៀងផ្ទាត់ token អស៊ីមេទ្រីបានទេ។",
  "The JWKS contains private key material. Provide public keys only.":
    "JWKS មានទិន្នន័យសោឯកជន។ សូមផ្ដល់តែសោសាធារណៈប៉ុណ្ណោះ។",
  "A symmetric (oct) JWK cannot verify {alg}.": "JWK ស៊ីមេទ្រី (oct) មិនអាចផ្ទៀងផ្ទាត់ {alg} បានទេ។",
  "This JWK contains a private key ('d'). Verification only needs the public key – remove the private members.":
    "JWK នេះមានសោឯកជន ('d')។ ការផ្ទៀងផ្ទាត់ត្រូវការតែសោសាធារណៈប៉ុណ្ណោះ – សូមដកផ្នែកឯកជនចេញ។",
  "Expected an SPKI PEM public key ('-----BEGIN PUBLIC KEY-----'), an X.509 certificate, a public JWK or a JWKS.":
    "រំពឹងថាជាសោសាធារណៈ SPKI PEM ('-----BEGIN PUBLIC KEY-----'), វិញ្ញាបនបត្រ X.509, JWK សាធារណៈ ឬ JWKS។",
  "This is a private key. Verification only needs the public key – never share private keys to verify tokens.":
    "នេះជាសោឯកជន។ ការផ្ទៀងផ្ទាត់ត្រូវការតែសោសាធារណៈប៉ុណ្ណោះ – កុំចែករំលែកសោឯកជនដើម្បីផ្ទៀងផ្ទាត់ token ជាដាច់ខាត។",
  "'{label}' PEM blocks are not supported.": "មិនគាំទ្រប្លុក PEM '{label}' ទេ។",
  "{section} segment: {reason}": "Segment {section}៖ {reason}",
  "{section} segment does not contain valid JSON.": "Segment {section} មិនមាន JSON ត្រឹមត្រូវទេ។",
  "{section} must be a JSON object, not {type}.": "{section} ត្រូវតែជា JSON object មិនមែន {type} ទេ។",
  "Enter a JWT to decode.": "សូមបញ្ចូល JWT ដើម្បីឌិកូដ។",
  "Input is larger than {max} characters.": "ទិន្នន័យបញ្ចូលធំជាង {max} តួអក្សរ។",
  "The token contains spaces or line breaks. A compact JWT is a single line.":
    "Token មានដកឃ្លា ឬការចុះបន្ទាត់។ Compact JWT មានតែមួយបន្ទាត់ប៉ុណ្ណោះ។",
  "This looks like an encrypted JWT (JWE, 5 segments). JWT Studio decodes signed JWTs (JWS) only; a JWE payload cannot be read without the decryption key.":
    "នេះមើលទៅដូចជា JWT ដែលបានអ៊ិនគ្រីប (JWE, 5 segment)។ JWT Studio ឌិកូដតែ JWT ដែលបានចុះហត្ថលេខា (JWS) ប៉ុណ្ណោះ ហើយ payload របស់ JWE មិនអាចអានបានទេបើគ្មានសោឌិគ្រីប។",
  "A JWT must have 3 segments separated by dots (header.payload.signature); found {count}.":
    "JWT ត្រូវតែមាន 3 segment បំបែកដោយសញ្ញាចុច (header.payload.signature) ប៉ុន្តែរកឃើញ {count}។",
  "The header segment is empty.": "Segment header ទទេ។",
  "The payload segment is empty.": "Segment payload ទទេ។",
  "The token could not be decoded.": "មិនអាចឌិកូដ token បានទេ។",
  "Removed the 'Bearer ' prefix before decoding.": "បានដកបុព្វបទ 'Bearer ' ចេញមុនពេលឌិកូដ។",
  "Three Base64URL segments": "Segment Base64URL ចំនួនបី",
  "header.payload.signature decoded successfully.": "បានឌិកូដ header.payload.signature ដោយជោគជ័យ។",
  "Header and payload are JSON objects": "Header និង payload ជា JSON object",
  "Both sections parsed as JSON objects.": "ផ្នែកទាំងពីរត្រូវបានញែកជា JSON object។",
  "Algorithm (alg) header": "Header ក្បួនដោះស្រាយ (alg)",
  "The required 'alg' header parameter is missing or not a string.":
    "ប៉ារ៉ាម៉ែត្រ 'alg' ដែលត្រូវការក្នុង header បាត់ ឬមិនមែនជា string។",
  "alg is 'none' (unsecured JWT). Such tokens must never be accepted.":
    "alg គឺ 'none' (JWT គ្មានសុវត្ថិភាព)។ Token បែបនេះមិនត្រូវទទួលយកជាដាច់ខាត។",
  "alg '{alg}' is not supported by JWT Studio for signing or verification.":
    "JWT Studio មិនគាំទ្រ alg '{alg}' សម្រាប់ការចុះហត្ថលេខា ឬការផ្ទៀងផ្ទាត់ទេ។",
  "{alg} – {description}.": "{alg} – {description}។",
  "Type (typ) header": "Header ប្រភេទ (typ)",
  "No 'typ' header. It is optional, but 'JWT' is commonly used.":
    "គ្មាន header 'typ' ទេ។ វាជាជម្រើស ប៉ុន្តែ 'JWT' ត្រូវបានប្រើជាទូទៅ។",
  "typ is '{typ}'.": "typ គឺ '{typ}'។",
  "'typ' should be a string.": "'typ' គួរតែជា string។",
  "Signature present": "មានហត្ថលេខា",
  "The signature segment is empty, so the token is unsigned.":
    "Segment ហត្ថលេខាទទេ ដូច្នេះ token គ្មានហត្ថលេខាទេ។",
  "Signature length": "ប្រវែងហត្ថលេខា",
  "{bytes} bytes, as expected for {alg}.": "{bytes} បៃ ដូចការរំពឹងទុកសម្រាប់ {alg}។",
  "{bytes} bytes, but {alg} signatures are {expected} bytes.":
    "{bytes} បៃ ប៉ុន្តែហត្ថលេខា {alg} មាន {expected} បៃ។",
  "{bytes} bytes (not verified).": "{bytes} បៃ (មិនបានផ្ទៀងផ្ទាត់)។",
  "Critical (crit) header": "Header សំខាន់បំផុត (crit)",
  "The token declares critical header extensions that verifiers must understand.":
    "Token ប្រកាសផ្នែកបន្ថែម header សំខាន់ (critical) ដែលអ្នកផ្ទៀងផ្ទាត់ត្រូវតែយល់។",
  "Remote key URL ({param})": "URL សោពីចម្ងាយ ({param})",
  "The header points to a remote key URL. JWT Studio never fetches it; verifiers must not trust key URLs taken from the token itself.":
    "Header ចង្អុលទៅ URL សោពីចម្ងាយ។ JWT Studio មិនដែលទាញយកវាទេ ហើយអ្នកផ្ទៀងផ្ទាត់មិនត្រូវជឿទុកចិត្តលើ URL សោដែលយកចេញពី token ខ្លួនវាឡើយ។",
  "Embedded key (jwk)": "សោបង្កប់ (jwk)",
  "The header embeds its own key. Never verify a token with a key supplied by the token.":
    "Header បង្កប់សោផ្ទាល់របស់វា។ កុំផ្ទៀងផ្ទាត់ token ដោយសោដែលផ្ដល់ដោយ token នោះជាដាច់ខាត។",
  "{section} JSON is empty.": "JSON នៃ {section} ទទេ។",
  "{section} is not valid JSON: {reason}": "{section} មិនមែនជា JSON ត្រឹមត្រូវទេ៖ {reason}",
  "{section} is not valid JSON.": "{section} មិនមែនជា JSON ត្រឹមត្រូវទេ។",
  "{section} must be a JSON object.": "{section} ត្រូវតែជា JSON object។",
  "{subject} '{path}' {problem}.": "{subject} '{path}' {problem}។",
  "The token is a well-formed compact JWS.": "Token គឺជា compact JWS ដែលមានទម្រង់ត្រឹមត្រូវ។",
  "The token header has no 'alg'.": "Header របស់ token គ្មាន 'alg' ទេ។",
  "The token uses alg 'none' (unsecured). Unsigned tokens are always rejected.":
    "Token ប្រើ alg 'none' (គ្មានសុវត្ថិភាព)។ Token ដែលគ្មានហត្ថលេខាត្រូវបានបដិសេធជានិច្ច។",
  "The token's algorithm '{alg}' is not supported or not safe to verify here.":
    "ក្បួនដោះស្រាយ '{alg}' របស់ token មិនត្រូវបានគាំទ្រ ឬមិនមានសុវត្ថិភាពក្នុងការផ្ទៀងផ្ទាត់នៅទីនេះទេ។",
  "Algorithm/key mismatch: the token uses {alg} (HMAC) but a public key was supplied. A public key must never be used as an HMAC secret – that is the classic algorithm-confusion attack.":
    "ក្បួនដោះស្រាយ និងសោមិនត្រូវគ្នា៖ token ប្រើ {alg} (HMAC) ប៉ុន្តែបានផ្ដល់សោសាធារណៈ។ សោសាធារណៈមិនត្រូវប្រើជា HMAC secret ជាដាច់ខាត – នោះគឺជាការវាយប្រហារ algorithm confusion ដ៏ល្បី។",
  "Algorithm/key mismatch: the token uses {alg} (asymmetric) but an HMAC secret was supplied. Provide the issuer's public key instead.":
    "ក្បួនដោះស្រាយ និងសោមិនត្រូវគ្នា៖ token ប្រើ {alg} (អស៊ីមេទ្រី) ប៉ុន្តែបានផ្ដល់ HMAC secret។ សូមផ្ដល់សោសាធារណៈរបស់អ្នកចេញជំនួសវិញ។",
  "Select at least one allowed algorithm. The token's own 'alg' is never trusted by itself.":
    "សូមជ្រើសក្បួនដោះស្រាយដែលអនុញ្ញាតយ៉ាងហោចណាស់មួយ។ 'alg' របស់ token ផ្ទាល់ មិនដែលត្រូវបានជឿទុកចិត្តដោយខ្លួនវាឡើយ។",
  "The token uses {alg}, which is not in your allowed algorithms ({allowed}).":
    "Token ប្រើ {alg} ដែលមិនមានក្នុងក្បួនដោះស្រាយដែលអ្នកអនុញ្ញាត ({allowed}) ទេ។",
  "Skipped because the token could not be decoded.": "បានរំលង ព្រោះមិនអាចឌិកូដ token បាន។",
  "Invalid signature: the token was not signed with this secret, or it was modified after signing.":
    "ហត្ថលេខាមិនត្រឹមត្រូវ៖ token មិនត្រូវបានចុះហត្ថលេខាដោយ secret នេះទេ ឬវាត្រូវបានកែប្រែក្រោយពេលចុះហត្ថលេខា។",
  "Invalid signature: the token was not signed with this key, or it was modified after signing.":
    "ហត្ថលេខាមិនត្រឹមត្រូវ៖ token មិនត្រូវបានចុះហត្ថលេខាដោយសោនេះទេ ឬវាត្រូវបានកែប្រែក្រោយពេលចុះហត្ថលេខា។",
  "Verification could not be completed with this key.": "មិនអាចបញ្ចប់ការផ្ទៀងផ្ទាត់ដោយសោនេះបានទេ។",
  "Signature verified with {alg}.": "ហត្ថលេខាត្រូវបានផ្ទៀងផ្ទាត់ដោយ {alg}។",

  "JWT Studio – Professional JWT Developer Toolkit": "JWT Studio – ឧបករណ៍ JWT វិជ្ជាជីវៈសម្រាប់អ្នកអភិវឌ្ឍ",
  Notifications: "ការជូនដំណឹង",
  "Close notification": "បិទការជូនដំណឹង",

  /* ------------------------ Navigation, tables and labels ---------------------- */
  "JWT Studio processes tokens locally in your browser. Do not paste production credentials or sensitive tokens into untrusted environments.":
    "JWT Studio ដំណើរការ token ក្នុងកម្មវិធីរុករករបស់អ្នកផ្ទាល់។ កុំបិទភ្ជាប់ព័ត៌មានសម្ងាត់ពីប្រព័ន្ធផលិតកម្ម ឬ token រសើប ទៅក្នុងបរិស្ថានដែលមិនគួរឱ្យទុកចិត្ត។",
  "Decoding is not verification. Anyone can create a token with any claims.":
    "ការឌិកូដមិនមែនជាការផ្ទៀងផ្ទាត់ទេ។ នរណាក៏អាចបង្កើត token ដែលមាន claim ណាក៏បាន។",
  "Always verify with an explicit algorithm allow-list. Never accept alg: none.":
    "ផ្ទៀងផ្ទាត់ជានិច្ចដោយប្រើបញ្ជីក្បួនដោះស្រាយដែលអនុញ្ញាតយ៉ាងច្បាស់លាស់។ កុំទទួលយក alg: none ជាដាច់ខាត។",
  "A valid signature is not authorization: check aud, iss, exp and scopes too.":
    "ហត្ថលេខាត្រឹមត្រូវមិនមែនជាការផ្ដល់សិទ្ធិទេ៖ សូមពិនិត្យ aud, iss, exp និង scope ផងដែរ។",
  "Algorithm and token type": "ក្បួនដោះស្រាយ និងប្រភេទ token",
  "Claims – readable by anyone": "Claim – នរណាក៏អាចអានបាន",
  "Proof of integrity – needs a key to check": "ភស្តុតាងនៃបូរណភាព – ត្រូវការសោដើម្បីពិនិត្យ",
  "Local by design": "ដំណើរការក្នុងឧបករណ៍របស់អ្នក",
  "Tokens, secrets and keys never leave your browser. A strict Content-Security-Policy blocks network requests to other origins.":
    "Token, secret និងសោមិនដែលចេញពីកម្មវិធីរុករករបស់អ្នកឡើយ។ Content-Security-Policy ដ៏តឹងរ៉ឹងទប់ស្កាត់សំណើបណ្ដាញទៅកាន់ origin ផ្សេង។",
  "Safe verification": "ការផ្ទៀងផ្ទាត់ដោយសុវត្ថិភាព",
  "Explicit algorithm allow-lists, alg:none always rejected, and a public key can never be used as an HMAC secret.":
    "បញ្ជីក្បួនដោះស្រាយដែលអនុញ្ញាតយ៉ាងច្បាស់លាស់ alg:none ត្រូវបានបដិសេធជានិច្ច ហើយសោសាធារណៈមិនអាចប្រើជា HMAC secret បានឡើយ។",
  "Honest results": "លទ្ធផលស្មោះត្រង់",
  "Decoding, claim validation and signature verification are shown as separate steps – never conflated.":
    "ការឌិកូដ ការពិនិត្យសុពលភាព claim និងការផ្ទៀងផ្ទាត់ហត្ថលេខា ត្រូវបានបង្ហាញជាជំហានដាច់ពីគ្នា – មិនដែលលាយឡំគ្នាឡើយ។",
  Valid: "ត្រឹមត្រូវ",
  "Not checked": "មិនបានពិនិត្យ",
  Warning: "ការព្រមាន",
  Pass: "ជាប់",
  Fail: "បរាជ័យ",
  Info: "ព័ត៌មាន",
  "Validate claims": "ពិនិត្យសុពលភាព claim",
  "{count} characters · {segments} segment": "{count} តួអក្សរ · {segments} segment",
  "{count} characters · {segments} segments": "{count} តួអក្សរ · {segments} segment",
  Added: "បានបន្ថែម",
  Removed: "បានដកចេញ",
  Changed: "បានផ្លាស់ប្ដូរ",
  "B expires {duration} later than A.": "B ផុតកំណត់យឺតជាង A {duration}។",
  "B expires {duration} earlier than A.": "B ផុតកំណត់មុន A {duration}។",
  "Access token": "Access token",
  "Refresh token": "Refresh token",
  "ID token (OIDC-style)": "ID token (បែប OIDC)",
  "Service-to-service": "ពីសេវាកម្មទៅសេវាកម្ម",
  Custom: "ផ្ទាល់ខ្លួន",
  "Within its time validity window": "ស្ថិតក្នុងរយៈពេលមានសុពលភាព",
  Expired: "បានផុតកំណត់",
  "Not yet valid": "មិនទាន់មានសុពលភាព",
  "No expiration (exp) – never expires on its own": "គ្មានការផុតកំណត់ (exp) – មិនដែលផុតកំណត់ដោយខ្លួនឯង",
  "Time claims are malformed": "Claim ពេលវេលាមានទម្រង់មិនត្រឹមត្រូវ",
  symmetric: "ស៊ីមេទ្រី",
  asymmetric: "អស៊ីមេទ្រី",
  "What is a JWT?": "តើ JWT ជាអ្វី?",
  "JWT structure": "រចនាសម្ព័ន្ធ JWT",
  "Base64URL encoding": "ការអ៊ិនកូដ Base64URL",
  "Signing vs encryption": "ការចុះហត្ថលេខា ធៀបនឹងការអ៊ិនគ្រីប",
  "Access vs refresh tokens": "Access token ធៀបនឹង refresh token",
  "Symmetric vs asymmetric": "ស៊ីមេទ្រី ធៀបនឹងអស៊ីមេទ្រី",
  "Common security mistakes": "កំហុសសុវត្ថិភាពទូទៅ",
  Issuer: "អ្នកចេញ",
  Subject: "ប្រធាន",
  Audience: "អ្នកទទួល",
  "Not Before": "មានសុពលភាពចាប់ពី",
  "Issued At": "ពេលចេញ",
  "JWT ID": "លេខសម្គាល់ JWT",
  "Expiration Time": "ពេលផុតកំណត់",
  "Who created and signed the token.": "អ្នកដែលបានបង្កើត និងចុះហត្ថលេខាលើ token។",
  "Who the token is about (usually a user id).": "Token និយាយអំពីនរណា (ជាធម្មតាជាលេខសម្គាល់អ្នកប្រើ)។",
  "Who the token is meant for. An API must reject tokens for other audiences.":
    "Token សម្រាប់នរណា។ API ត្រូវតែបដិសេធ token សម្រាប់អ្នកទទួលផ្សេង។",
  "NumericDate after which the token must be rejected.":
    "NumericDate ដែលក្រោយពេលនោះ token ត្រូវតែបដិសេធ។",
  "NumericDate before which the token must be rejected.":
    "NumericDate ដែលមុនពេលនោះ token ត្រូវតែបដិសេធ។",
  "When the token was issued.": "ពេលដែល token ត្រូវបានចេញ។",
  "Unique id; lets servers detect replays or revoke single tokens.":
    "លេខសម្គាល់មិនស្ទួន ដែលអាចឱ្យម៉ាស៊ីនមេរកឃើញការប្រើឡើងវិញ ឬដកហូត token នីមួយៗ។",
  Light: "ភ្លឺ",
  Dark: "ងងឹត",
  System: "តាមប្រព័ន្ធ",
  "HMAC (symmetric)": "HMAC (ស៊ីមេទ្រី)",
  "RSA PKCS#1 v1.5": "RSA PKCS#1 v1.5",
  "RSA-PSS": "RSA-PSS",
  ECDSA: "ECDSA",
  EdDSA: "EdDSA",
  "HMAC using SHA-256": "HMAC ដោយប្រើ SHA-256",
  "HMAC using SHA-384": "HMAC ដោយប្រើ SHA-384",
  "HMAC using SHA-512": "HMAC ដោយប្រើ SHA-512",
  "RSASSA-PKCS1-v1_5 using SHA-256": "RSASSA-PKCS1-v1_5 ដោយប្រើ SHA-256",
  "RSASSA-PKCS1-v1_5 using SHA-384": "RSASSA-PKCS1-v1_5 ដោយប្រើ SHA-384",
  "RSASSA-PKCS1-v1_5 using SHA-512": "RSASSA-PKCS1-v1_5 ដោយប្រើ SHA-512",
  "RSASSA-PSS using SHA-256": "RSASSA-PSS ដោយប្រើ SHA-256",
  "RSASSA-PSS using SHA-384": "RSASSA-PSS ដោយប្រើ SHA-384",
  "RSASSA-PSS using SHA-512": "RSASSA-PSS ដោយប្រើ SHA-512",
  "ECDSA using P-256 and SHA-256": "ECDSA ដោយប្រើ P-256 និង SHA-256",
  "ECDSA using P-384 and SHA-384": "ECDSA ដោយប្រើ P-384 និង SHA-384",
  "ECDSA using P-521 and SHA-512": "ECDSA ដោយប្រើ P-521 និង SHA-512",
  "Edwards-curve signature (Ed25519)": "ហត្ថលេខា Edwards-curve (Ed25519)",
  Overview: "ទិដ្ឋភាពទូទៅ",
  Dashboard: "ផ្ទាំងគ្រប់គ្រង",
  "All tools at a glance.": "មើលឧបករណ៍ទាំងអស់ក្នុងពេលតែមួយ។",
  Read: "អាន",
  Decoder: "ឧបករណ៍ឌិកូដ",
  "Decode header, payload and signature.": "ឌិកូដ header, payload និងហត្ថលេខា។",
  Inspector: "ឧបករណ៍ពិនិត្យលម្អិត",
  "Algorithm, registered claims and time window.":
    "ក្បួនដោះស្រាយ claim ដែលបានចុះបញ្ជី និងរយៈពេលមានសុពលភាព។",
  Compare: "ប្រៀបធៀប",
  "Diff two tokens side by side.": "ប្រៀបធៀប token ពីរទន្ទឹមគ្នា។",
  Validate: "ពិនិត្យសុពលភាព",
  "Cryptographic verification with an allow-list.": "ការផ្ទៀងផ្ទាត់តាមគ្រីបតូ ដោយប្រើបញ្ជីអនុញ្ញាត។",
  "exp, nbf, iat, iss, aud, sub, jti.": "exp, nbf, iat, iss, aud, sub, jti។",
  Create: "បង្កើត",
  Encoder: "ឧបករណ៍អ៊ិនកូដ",
  "Edit header & payload JSON and sign.": "កែ JSON នៃ header និង payload រួចចុះហត្ថលេខា។",
  Generator: "ឧបករណ៍បង្កើត",
  "Form-based test token generator.": "បង្កើត token សាកល្បងតាមទម្រង់បែបបទ។",
  More: "ច្រើនទៀត",
  History: "ប្រវត្តិ",
  "Optional local token history (off by default).": "ប្រវត្តិ token ក្នុងឧបករណ៍ ជាជម្រើស (បិទតាមលំនាំដើម)។",
  "Learning Center": "មជ្ឈមណ្ឌលសិក្សា",
  "How JWTs work and common mistakes.": "របៀបដែល JWT ដំណើរការ និងកំហុសទូទៅ។",
  "Theme, clock tolerance, defaults.": "រូបរាង កម្រិតលម្អៀងនាឡិកា និងតម្លៃលំនាំដើម។",
  "Privacy model and limitations.": "គំរូឯកជនភាព និងដែនកំណត់។",

  /* ------ Values looked up at runtime (samples, themes, schema problems) ------- */
  light: "ភ្លឺ",
  dark: "ងងឹត",
  system: "តាមប្រព័ន្ធ",
  "Out of range": "ក្រៅដែនកំណត់",
  decoder: "ឌិកូដ",
  inspector: "ពិនិត្យលម្អិត",
  generator: "បង្កើត",
  encoder: "អ៊ិនកូដ",
  verify: "ផ្ទៀងផ្ទាត់",
  compare: "ប្រៀបធៀប",
  claims: "claim",
  "Valid test JWT": "JWT សាកល្បងត្រឹមត្រូវ",
  "Expired test JWT": "JWT សាកល្បងដែលផុតកំណត់",
  "JWT with custom claims": "JWT ដែលមាន claim ផ្ទាល់ខ្លួន",
  "JWT with invalid signature": "JWT ដែលមានហត្ថលេខាមិនត្រឹមត្រូវ",
  "JWT with missing optional claims": "JWT ដែលខ្វះ claim ជាជម្រើស",
  "Unsecured JWT (alg: none)": "JWT គ្មានសុវត្ថិភាព (alg: none)",
  "an array": "array",
  "a string": "string",
  "a number": "លេខ",
  "a boolean": "boolean",
  "must be a number (seconds since epoch)": "ត្រូវតែជាលេខ (វិនាទីគិតពី epoch)",
  "must not be negative": "មិនត្រូវជាលេខអវិជ្ជមាន",
  "must be a string": "ត្រូវតែជា string",
  "must be a string or array of strings": "ត្រូវតែជា string ឬ array នៃ string",
  "must be a supported signing algorithm": "ត្រូវតែជាក្បួនដោះស្រាយចុះហត្ថលេខាដែលគាំទ្រ",
  "is not supported (unencoded payloads are not JWTs)":
    "មិនត្រូវបានគាំទ្រ (payload ដែលមិនបានអ៊ិនកូដមិនមែនជា JWT)",
  "is not supported by JWT Studio's encoder": "មិនត្រូវបានគាំទ្រដោយឧបករណ៍អ៊ិនកូដរបស់ JWT Studio",
  "should not be set on test tokens (remote key URL)": "មិនគួរកំណត់លើ token សាកល្បង (URL សោពីចម្ងាយ)",
} as const satisfies Record<string, string>;

export type MessageId = keyof typeof km;
