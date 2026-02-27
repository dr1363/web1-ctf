# Operation Broken Vault — Solutions Writeup

## Challenge: JWT Algorithm Confusion & KID Path Traversal

### 1. Reconnaissance
- Inspect `robots.txt` to find `/api/v1/certs`.
- Fetch the public key from `http://localhost:3001/api/v1/certs`.
- Notice the `kid` header in the JWT points to `./keys/public.pem`.

### 2. The Vulnerability
The server trusts the `alg` header. If changed to `HS256`, it uses the file at `kid` as the HMAC secret.

### 3. Exploitation (Burp Suite)
1. Capture a request to `/api/v1/dashboard`.
2. Send to Repeater.
3. In the JWT tab:
    - Change `alg` to `HS256`.
    - Set `kid` to `./keys/public.pem`.
    - Change `role` to `admin`.
4. Sign the token using the **full content of public.pem** (including headers and newlines) as the symmetric key.
5. Send the request to `/api/v1/vault` to retrieve the flag.

## Flag
`HackCTF{RS256_to_HS256_alg_confusion_pwned_GST_2025}`
