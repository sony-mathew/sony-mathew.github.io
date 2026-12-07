---
title: 'What Changes When We Move to Post-Quantum Cryptography?'
description: 'What quantum computers change about RSA and elliptic curves, how post-quantum algorithms work, and where the new standards fit in an ordinary HTTPS connection.'
date: '2026-12-07'
author: Sony Mathew
readingTime: 7
categories: ['Technology']
tags: ['Cryptography', 'Post-Quantum Cryptography', 'TLS', 'Security']
toc: true
---

When I read the NSA’s December 2 advisory urging U.S. National Security Systems to move immediately to post-quantum cryptography, I had a simple question. If my browser already encrypts everything it sends to a website, what exactly needs to change? [NSA announcement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/)

Take a website that handles medical records. The browser and server first establish the keys they’ll use to talk privately. The browser also checks that the server is the one it intended to reach. Once the handshake is done, a symmetric cipher such as AES-GCM protects the actual records in transit. Those are three jobs, and a quantum computer affects them differently.

## What a quantum computer changes

Consider RSA. Multiplying two large primes is easy. Given only the product, finding those primes is believed to be hard for a classical computer when the numbers are large enough. RSA relies on this gap. Elliptic-curve cryptography gets a similar gap from a different problem called the discrete logarithm. You can compute a public point from a private number efficiently, but recovering that number from the public point is hard with known classical methods. X25519 uses that property for key exchange. ECDSA and EdDSA use it for signatures.

In the 1990s, Peter Shor showed how a quantum computer could solve both types of problem efficiently. The factoring algorithm uses quantum interference to expose a repeating pattern that helps recover the factors. It changes how the work grows as the numbers get bigger. That’s why making RSA keys longer wouldn’t provide a durable fix. Running Shor’s algorithm against real cryptographic keys would require a sufficiently large, reliable quantum computer that could sustain the computation. The NSA advisory gives no evidence that such a machine is operational.

AES faces a different problem. Grover’s algorithm offers a square-root speedup for idealized brute-force search. For AES-256, that puts the idealized query count on the order of 2^128, with substantial work required per query. That’s a model of search cost, and actual hardware costs are a separate question. A larger symmetric key provides a margin against this kind of speedup. The urgent change is to the public-key mechanisms used to establish keys and prove identities.

## How the replacement works

Post-quantum cryptography, or PQC, gives regular computers public-key algorithms designed to withstand known attacks from both classical and quantum computers. They work in software and on conventional hardware. The idea is to build the same services on different mathematical problems.

ML-KEM, the main NIST standard for establishing a shared secret, relies on a problem called Module Learning with Errors. A rough way to picture it is a large set of equations with the same hidden values. If the equations were exact, ordinary linear algebra could recover those values. Add a small, independently chosen error to each equation and the observations no longer fit neatly. In ML-KEM these are structured equations over polynomials with arithmetic that wraps around at a fixed modulus. Recovering the secret from those noisy public values at the standardized sizes is believed to be hard. The errors are part of the algorithm, chosen so that the holder of the private key can still decode what was sent.

The KEM part of a TLS handshake works like this.

```text
Browser sends its public encapsulation key
                 |
Server creates a shared secret and a ciphertext
                 |
Server sends the ciphertext back
                 |
Browser uses its private key to get the same secret
```

The ciphertext in that exchange carries what the browser needs to recover the shared secret. The parties can then derive symmetric keys to protect the actual data. A KEM by itself gives the browser no proof of the server’s identity. TLS handles that job separately.

So why should we trust the replacement? Shor’s algorithm targets the mathematical structure of factoring and discrete logarithms. Nobody has shown a comparably efficient way to break ML-KEM at its standardized parameters. There are quantum algorithms that help with parts of lattice cryptanalysis, so researchers estimate the resources the best known attacks would require. That’s an assessment based on the evidence today. A better mathematical attack or a buggy implementation can change the result. It’s one reason NIST also standardized a signature scheme based on hash functions, giving it a different set of assumptions.

A signature has a different job. In ML-DSA, the signer uses a private key to produce a response to a challenge derived partly from the message. A verifier checks the response against the public key and the message. Producing one that passes those checks for a message you weren’t authorized to sign is believed to require solving hard lattice problems. SLH-DSA uses hash functions and trees of signing keys instead. The verifier works its way back to a public root. A shortcut against one kind of math would leave researchers with a different problem to examine in the other scheme.

## Which standards are available?

NIST finalized its three main PQC standards in August 2024. They cover two different jobs.

- **FIPS 203, ML-KEM** is derived from Kyber. It establishes a shared secret for applications like TLS. The standard defines ML-KEM-512, ML-KEM-768, and ML-KEM-1024.
- **FIPS 204, ML-DSA** is derived from Dilithium. It uses module lattices to sign and verify things like a certificate or a software release.
- **FIPS 205, SLH-DSA** is derived from SPHINCS+. It builds signatures from hash functions. It gives implementers a non-lattice option, with larger signatures than ML-DSA. It’s stateless, so the signer can use its key without maintaining an index of previously used one-time signing keys.

NIST also profiles the older stateful hash-based signature schemes LMS and XMSS in **SP 800-208**. They are suited to controlled signing environments such as firmware release pipelines, where the signer can reliably track which one-time signing keys it has used. As of December 7, 2026, NIST is still developing **FN-DSA** (Falcon, planned as FIPS 206) for signatures and **HQC**, a code-based alternative to ML-KEM. ISO/IEC has published a separate amendment that covers the FrodoKEM and Classic McEliece KEMs.

An algorithm standard tells you how the cryptographic operation works. A protocol standard tells two implementations how to use it together. **RFC 10024** defines hybrid key agreement groups for TLS 1.3. **RFC 9881** specifies how ML-DSA is represented and used in X.509 certificates and revocation lists. The NSA’s **CNSA 2.0** is a deployment profile for U.S. National Security Systems. It selects specific algorithms and parameter sets, including ML-KEM-1024, ML-DSA-87 and AES-256. These documents answer different questions about the same migration.

## What changes in an HTTPS connection?

With the `X25519MLKEM768` group from RFC 10024, the browser and server establish two secrets during the handshake, one from X25519 and one from ML-KEM-768. TLS feeds them both into its key schedule. If someone records the connection and one component is broken later, the design is meant to keep the traffic keys secret as long as the other component holds. There’s a cost on the wire. The client’s key share is 1,216 bytes instead of X25519’s 32 bytes, before the rest of the handshake.

The same server could still authenticate with an ECDSA certificate. Hybrid key agreement can protect the captured session from later decryption even if the server’s classical signing key is eventually recovered. A future attacker who can forge that signature, however, could impersonate the server in a new connection. That’s why migrating the key exchange and migrating the signatures in the authentication chain are separate jobs.

## Why start now?

Suppose someone records a TLS session today and the medical records it carries will still be sensitive a decade from now. If the connection used only classical elliptic-curve key exchange, a sufficiently capable quantum computer could work from the recorded public key shares to recover the session keys later. Upgrading the server protects future connections that negotiate PQC. It can’t recall the recording. That’s what people mean by *harvest now, decrypt later*. Firmware runs on a different clock. A device shipping today could still be verifying updates a decade from now with an algorithm built into its boot ROM.

There’s one more detail in the December news. OpenAI and Anthropic say the NSA was referring to privately disclosed weaknesses in some existing cryptography. They say those findings leave NIST’s PQC standards unaffected. A separate set of public papers from Anthropic studied lattice problems relevant to PQC. The UK’s NCSC assessed the work as a theoretical advance with resource requirements far beyond a practical attack on ML-KEM or ML-DSA. NIST also said it remains confident in its PQC standards. The details of the privately reported weaknesses remain undisclosed, so there’s no public basis for saying exactly which algorithms they affect or how a particular replacement avoids them.

NIST’s October 2026 transition report sets out a schedule to deprecate quantum-vulnerable public-key algorithms after 2030 and disallow them under NIST standards and guidelines after 2035. Some high-priority U.S. federal systems have earlier deadlines, and on December 3 NIST said it would issue a faster deprecation schedule. These dates govern migration. A team deciding what to upgrade first still has to look at how long its data stays sensitive and how long the upgrade will take.

For an engineering team, I’d start by tracing one sensitive request. Where does TLS terminate? Which key exchange did the client actually negotiate? What signs the server’s certificate? Then follow the same questions into VPNs, SSH, backup-key wrapping and software signing. This tells you which changes you control, which depend on a vendor, and which equipment has to be replaced on a longer schedule. A TLS handshake can change in a software release. A boot ROM may be in service for years. Both decisions affect how long the data and devices you deploy today can be trusted.
