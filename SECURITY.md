# Security and privacy

The JEE Revision Tracker is a static website with no backend, account system,
analytics, advertising or third-party scripts, fonts or images.

## Data storage

Study progress is stored only in the browser's local storage for this website.
It is not sent to GitHub or any other server by the app. Browser local storage
is separated by website origin, but it is **not encrypted at rest**. Anyone who
can use the unlocked browser profile or device may be able to inspect it.

The optional PIN is a casual-access lock. Only a salted PBKDF2-SHA256 hash of
the PIN is stored; the PIN itself is not stored. It does not encrypt local
storage and should not be treated as protection against a determined attacker
with device access.

## Backups

- Standard backups include a SHA-256 checksum. The checksum detects accidental
  corruption or modification; it does not hide the contents.
- Encrypted backups use AES-GCM-256 with a key derived through
  PBKDF2-SHA256 (210,000 iterations) and a random salt and IV.
- Keep the backup password separate from the encrypted file. There is no
  password recovery.

## Browser protections

The page sets a restrictive Content Security Policy and `no-referrer` policy.
Imported JSON is limited to 2 MB, parsed as data only, validated field by
field, and rendered with text nodes rather than executable HTML. A local safety
snapshot is saved before an import or reset.

GitHub Pages serves the public website over HTTPS. The repository code is
public, but a visitor's tracker data remains in that visitor's own browser.
