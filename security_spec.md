# Security Specification - Pro Gamers Cafe

## 1. Data Invariants

1.  **Lounge Configuration (`config/settings`)**:
    *   Read: Accessible by everyone (public) so price information and slots are available to prospective customers.
    *   Write: Restriced exclusively to authorized administrators (`admin@progamerscafe.com`).

2.  **Games Library (`games`)**:
    *   Read: Publicly readable so visitors can view the gaming library.
    *   Write: Restriced exclusively to authorized administrators.

3.  **Arena Gallery (`gallery`)**:
    *   Read: Publicly readable.
    *   Write: Restriced exclusively to authorized administrators.

4.  **Customer Bookings (`bookings`)**:
    *   Read: Publicly readable so customers can retrieve their reservation status via mobile number lookup and check slot availability for any date/platform.
    *   Create: Open to everyone. Status must start as `pending`.
    *   Update: 
        *   Administrators can update any fields (approve, cancel, change details).
        *   Standard customers can only update the `status` field to `cancelled`. No other fields can be mutated.
    *   Delete: Only authorized administrators can delete booking records.

---

## 2. The "Dirty Dozen" Payloads (Exploit Scenarios)

1.  **Sloppy Admin Update**: Non-admin updates the hourly prices in `config/settings`.
2.  **Injecting Spaced/Malicious ID**: Attempting to poison a document ID with junk characters.
3.  **Self-Approved Booking**: A standard customer creates a booking with `"status": "approved"`.
4.  **Impersonating Booking Owner**: Standard user attempts to modify another customer's mobile number.
5.  **Status Override**: Changing a terminal status `cancelled` booking back to `approved` without admin rights.
6.  **Admin Spoofing**: Attempting to access as admin with a random email or unauthorized account.
7.  **Unbounded Fields**: Adding a custom property `"isVip": true` or large string fields to a booking to trigger Denial-of-Wallet.
8.  **Orphaned Booking**: Creating a booking for an invalid date/time-slot format.
9.  **Library Deletion**: Standard user attempts to clear the games list.
10. **Gallery Defacement**: Adding random images to the gallery list without credentials.
11. **Negative Booking Bills**: Creating a booking with `totalAmount: -500` or players negative.
12. **Config Hijacking**: Trying to overwrite or delete the settings document completely.
